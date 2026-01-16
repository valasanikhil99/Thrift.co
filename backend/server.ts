import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';

// Import Routes
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import paymentRoutes from './routes/paymentRoutes';

// Import Models for Admin Stats
import Order from './models/Order'; 

import { protect, admin } from './middleware/authMiddleware';

dotenv.config();

// --- Validation ---
if (!process.env.MONGO_URI || !process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_KEY_ID) {
  console.error("FATAL: Missing critical environment variables (MONGO_URI, RAZORPAY_KEY_SECRET, or RAZORPAY_KEY_ID).");
  (process as any).exit(1);
}

const app = express();

app.use(express.json() as any);
app.use(helmet() as any); 

// --- CORS Configuration ---
const allowedOrigins = [
  'http://localhost:5173',
  'https://thrift-co-4e78.vercel.app', // Specific Vercel deployment
  process.env.FRONTEND_URL // Dynamic Vercel URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Normalize origin (remove trailing slash if present)
    const originClean = origin.replace(/\/$/, '');
    
    const isAllowed = allowedOrigins.some(allowed => {
      const allowedClean = (allowed || '').replace(/\/$/, '');
      return originClean === allowedClean;
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('Blocked by CORS:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

// --- Routes ---
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);

// Admin Stats Route 
app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
});

app.get('/api/admin/orders/:id/status', protect, admin, async (req: any, res: any) => {
   res.status(501).json({ message: "Not implemented" });
});

app.get('/', (req, res) => {
  res.send('API is running secure.');
});

// --- DB Connect & Start ---
mongoose.connect(process.env.MONGO_URI as string)
  .then(() => {
    console.log('MongoDB Connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    (process as any).exit(1);
  });