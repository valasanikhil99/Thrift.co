import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  items: [
    {
      productId: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true, 
        ref: 'Product' 
      },
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
      size: { type: String, required: true },
      image: { type: String, required: true }
    }
  ],
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  paymentDetails: {
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    paymentMethod: { type: String },
    status: { type: String },
    paidAt: { type: Date }
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0.0
  },
  paymentStatus: {
    type: String,
    required: true,
    default: 'PENDING'
  },
  orderStatus: {
    type: String,
    required: true,
    default: 'PLACED'
  },
  trackingId: {
    type: String
  },
  // Audit flags for email notifications
  adminEmailSent: { type: Boolean, default: false },
  customerEmailSent: { type: Boolean, default: false }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
export default Order;