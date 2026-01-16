import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import helmet from 'helmet';

// Import Modular Files
import authRoutes from './routes/authRoutes';
import { protect, admin } from './middleware/authMiddleware';
import User from './models/User';

dotenv.config();

// --- 1. Environment Variable Validation ---
const requiredEnvVars = [
  'MONGO_URI', 
  'JWT_SECRET', 
  'RAZORPAY_KEY_ID', 
  'RAZORPAY_KEY_SECRET',
  'FRONTEND_URL'
];

const missingEnv = requiredEnvVars.filter(key => !process.env[key]);
if (missingEnv.length > 0) {
  console.error(`CRITICAL ERROR: Missing environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const app = express();

// --- 2. Security Middleware ---
app.use(express.json() as any);

// Secure CORS
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}) as any);

app.get("/", (req, res) => {
  res.status(200).send("Backend API is secure and running");
});

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI as string)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// --- Models ---
// (User model is now imported from ./models/User.ts)

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  sizes: [String],
  images: [String],
  stock: Number,
  description: String,
  status: { type: String, default: 'ACTIVE' },
  isNewArrival: Boolean,
  isBestSeller: Boolean
});
const Product = mongoose.model('Product', productSchema);

const orderSchema = new mongoose.Schema({
  userId: String,
  userName: String,
  userEmail: String,
  items: Array,
  shippingAddress: Object,
  totalAmount: Number,
  paymentDetails: {
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paymentMethod: String,
    status: String,
    paidAt: Date
  },
  trackingId: String,
  paymentStatus: { type: String, enum: ['PENDING', 'PAID', 'FAILED'], default: 'PENDING' },
  orderStatus: { type: String, enum: ['PLACED', 'SHIPPED', 'DELIVERED'], default: 'PLACED' },
}, { timestamps: true });
const Order = mongoose.model('Order', orderSchema);

// --- Razorpay Instance ---
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string
});

// --- Routes ---

// 1. Auth Routes (Modularized)
app.use('/api/users', authRoutes);

// Google Auth Placeholder (Keep or move to authRoutes later)
app.post('/api/auth/google', async (req: any, res: any) => {
    const { token } = req.body; 
    const decoded: any = jwt.decode(token); 
    if (!decoded || !decoded.email) return res.status(400).json({message: 'Invalid Google Token'});

    let user = await User.findOne({ email: decoded.email });
    if (!user) {
        // Create user with random password since they logged in via Google
        const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
        user = await User.create({ 
            name: decoded.name, 
            email: decoded.email, 
            password: randomPassword 
        });
    }
    const jwtToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: '30d' });
    res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role }, token: jwtToken });
});

// 2. Products
app.get('/api/products', async (req: any, res: any) => {
  const products = await Product.find({});
  res.json(products);
});

app.get('/api/products/:id', async (req: any, res: any) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) res.json(product);
    else res.status(404).json({ message: 'Product not found' });
  } catch (e) {
    res.status(404).json({ message: 'Product not found' });
  }
});

app.post('/api/admin/products', protect, admin, async (req: any, res: any) => {
    try {
        const product = new Product(req.body);
        const savedProduct = await product.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ message: 'Error creating product' });
    }
});

app.put('/api/admin/products/:id', protect, admin, async (req: any, res: any) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(product);
});

app.delete('/api/admin/products/:id', protect, admin, async (req: any, res: any) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
});

// 3. Payment & Orders (SECURE FLOW)

// Step A: Create Order (Calculates price on server to prevent tampering)
app.post('/api/payment/create-order', protect, async (req: any, res: any) => {
  const { items } = req.body; 
  
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'No items in order' });
  }

  try {
    let totalAmount = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (product) {
        totalAmount += product.price * item.quantity;
      }
    }

    if (totalAmount === 0) return res.status(400).json({ message: 'Invalid total amount' });

    const options = {
      amount: totalAmount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}_${req.user.id.slice(-4)}`
    };

    const order = await razorpay.orders.create(options);
    res.json({ ...order, calculatedAmount: totalAmount });
  } catch (error) {
    console.error("Razorpay Error:", error);
    res.status(500).json({ message: 'Payment initialization failed' });
  }
});

// Step B: Verify & Create
app.post('/api/payment/verify-and-create', protect, async (req: any, res: any) => {
  const { 
    razorpay_order_id, 
    razorpay_payment_id, 
    razorpay_signature,
    orderData 
  } = req.body;

  try {
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const newOrder = new Order({
      userId: req.user.id,
      userName: req.user.name || orderData.userName,
      userEmail: orderData.userEmail,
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

  } catch (err) {
    console.error("Order Creation Error:", err);
    res.status(500).json({ success: false, message: 'Payment verified but order creation failed' });
  }
});

// 4. Order Management
app.get('/api/orders/myorders', protect, async (req: any, res: any) => {
  const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

// 5. Admin Routes
app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
  const orders = await Order.find({}).sort({ createdAt: -1 });
  res.json(orders);
});

app.put('/api/admin/orders/:id/status', protect, admin, async (req: any, res: any) => {
  const { status, trackingId } = req.body;
  const order = await Order.findById(req.params.id);
  if (order) {
    order.orderStatus = status;
    if (trackingId) order.trackingId = trackingId;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));