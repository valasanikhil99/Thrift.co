import express from 'express';
import Order from '../models/Order';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req: any, res: any) => {
  try {
    // Find orders where userId matches the logged-in user's ID
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ message: 'Error fetching order history' });
  }
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin
// @access  Private/Admin
router.get('/admin', protect, admin, async (req: any, res: any) => {
  try {
    const orders = await Order.find({}).populate('userId', 'id name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all orders' });
  }
});

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req: any, res: any) => {
  try {
    const { status, trackingId } = req.body;
    const order = await Order.findById(req.params.id);

    if (order) {
      order.orderStatus = status || order.orderStatus;
      if (trackingId) {
        order.trackingId = trackingId;
      }
      
      // Auto-update payment status if delivered
      if (status === 'DELIVERED' && order.paymentStatus === 'PENDING') {
        order.paymentStatus = 'PAID'; 
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating order' });
  }
});

export default router;