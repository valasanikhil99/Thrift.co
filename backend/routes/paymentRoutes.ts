import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Product from '../models/Product';
import Order from '../models/Order'; 
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

// Initialize Razorpay with credentials checked in server.ts
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string
});

// @desc    Initialize Payment (Server-side calculation)
// @route   POST /api/payment/create-order
// @access  Private
router.post('/create-order', protect, async (req: any, res: any) => {
  try {
    const { items } = req.body; // Expecting [{ productId, quantity }]

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    // SECURITY: Calculate Total Price on Server
    let totalAmount = 0;
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      
      // Optional: Check Stock
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      totalAmount += product.price * item.quantity;
    }

    const amountInPaise = Math.round(totalAmount * 100);

    const options = {
      amount: amountInPaise, 
      currency: 'INR',
      receipt: `receipt_${Date.now()}_${req.user._id.toString().slice(-4)}`
    };

    const order = await razorpay.orders.create(options);

    // Return the Key ID to the frontend to ensure matching credentials
    res.json({
      id: order.id,
      currency: order.currency,
      amount: order.amount,
      verifiedAmount: totalAmount,
      keyId: process.env.RAZORPAY_KEY_ID 
    });

  } catch (error: any) {
    // Detailed logging for Razorpay errors
    console.error('Razorpay API Error:', JSON.stringify(error, null, 2));
    
    res.status(500).json({ 
        message: 'Payment initialization failed', 
        error: error.error?.description || error.message 
    });
  }
});

// @desc    Verify Payment & Create Order
// @route   POST /api/payment/verify-and-create
// @access  Private
router.post('/verify-and-create', protect, async (req: any, res: any) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      orderData 
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ success: false, message: 'Missing payment details' });
    }

    // 1. HMAC Signature Verification
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      console.error(`Signature Mismatch: Expected ${expectedSignature}, Got ${razorpay_signature}`);
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // 2. Create Order in Database
    const newOrder = new Order({
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      items: orderData.items, 
      shippingAddress: orderData.shippingAddress,
      totalAmount: orderData.totalAmount, 
      paymentDetails: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        paymentMethod: 'Razorpay',
        status: 'SUCCESS',
        paidAt: new Date()
      },
      paymentStatus: 'PAID',
      orderStatus: 'PLACED'
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({ success: true, order: savedOrder });

  } catch (error: any) {
    console.error('Payment Verification Error:', error);
    res.status(500).json({ success: false, message: 'Server error during order creation', error: error.message });
  }
});

// @desc    Razorpay Webhook (Payment Confirmation)
// @route   POST /api/payment/webhook
// @access  Public (Secret verification required)
router.post('/webhook', async (req: any, res: any) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  
  if (!secret) {
    console.error('RAZORPAY_WEBHOOK_SECRET not set');
    return res.status(500).json({ message: 'Webhook secret not configured' });
  }

  const signature = req.headers['x-razorpay-signature'];
  const body = JSON.stringify(req.body);

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');

  if (signature !== expectedSignature) {
    console.error('Invalid Webhook Signature');
    return res.status(400).json({ message: 'Invalid signature' });
  }

  const event = req.body.event;
  const payload = req.body.payload.payment.entity;

  console.log(`Razorpay Webhook Event: ${event}`, payload.id);

  if (event === 'payment.captured') {
    try {
      // Find order by razorpay_order_id
      const order = await Order.findOne({ 'paymentDetails.razorpayOrderId': payload.order_id });
      
      if (order && order.paymentStatus !== 'PAID') {
        order.paymentStatus = 'PAID';
        order.paymentDetails.status = 'SUCCESS';
        order.paymentDetails.razorpayPaymentId = payload.id;
        order.paymentDetails.paidAt = new Date();
        await order.save();
        console.log(`Order ${order._id} marked as PAID via Webhook`);
      }
    } catch (error) {
      console.error('Webhook processing error:', error);
    }
  }

  res.json({ status: 'ok' });
});

export default router;
