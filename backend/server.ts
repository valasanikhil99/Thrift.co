import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
app.use(express.json());
// Fix for type mismatch between cors and express types
app.use(cors() as express.RequestHandler);
app.get("/", (req, res) => {
  res.status(200).send("Backend API is running");
});

// --- Database Connection ---
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/thriftco';
mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// --- Models ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
}, { timestamps: true });
const User = mongoose.model('User', userSchema);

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
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_RrnzCN7VQt53gP',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'XLXvwv58zcSP40xXPzOwmNsT'
});

// --- Middleware ---
const protect = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token failed' });
  }
};

const admin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Admin only' });
  }
};

// --- Routes ---

// 1. Auth
app.post('/api/users/register', async (req: any, res: any) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ name, email, password: hashedPassword });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: '30d' });
    res.json({ _id: user._id, name, email, role: user.role, token });
  } catch (err) {
    res.status(400).json({ message: 'User already exists' });
  }
});

app.post('/api/users/login', async (req: any, res: any) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await bcrypt.compare(password, user.password))) {
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: '30d' });
    res.json({ _id: user._id, name, email, role: user.role, token });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// 2. Products
app.get('/api/products', async (req: any, res: any) => {
  const products = await Product.find({});
  res.json(products);
});

app.get('/api/products/:id', async (req: any, res: any) => {
  const product = await Product.findById(req.params.id);
  if (product) res.json(product);
  else res.status(404).json({ message: 'Product not found' });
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

// 3. Payment (Razorpay)
app.post('/api/payment/create-order', protect, async (req: any, res: any) => {
  const { amount } = req.body; // Amount in INR
  const options = {
    amount: amount * 100, // Amount in paise
    currency: 'INR',
    receipt: `receipt_${Date.now()}`
  };
  try {
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

app.post('/api/payment/verify', protect, async (req: any, res: any) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const body = razorpay_order_id + "|" + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'XLXvwv58zcSP40xXPzOwmNsT')
    .update(body.toString())
    .digest('hex');

  if (expectedSignature === razorpay_signature) {
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false });
  }
});

// 4. Orders
app.post('/api/orders', protect, async (req: any, res: any) => {
  try {
    const order = new Order({
      ...req.body,
      paymentStatus: 'PAID', // Assuming verify passed
      orderStatus: 'PLACED'
    });
    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (err) {
    res.status(400).json({ message: 'Order creation failed' });
  }
});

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