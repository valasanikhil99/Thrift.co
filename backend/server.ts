import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';

// Import Routes
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import paymentRoutes from './routes/paymentRoutes';
import orderRoutes from './routes/orderRoutes';

// Import Models
import Order from './models/Order'; 
import User from './models/User';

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

// --- Admin Seeder ---
const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  if (!adminEmail || !adminPassword) {
    console.warn('⚠️ Admin seeding skipped: ADMIN_EMAIL or ADMIN_PASSWORD missing in .env');
    return;
  }

  try {
    const userExists = await User.findOne({ email: adminEmail });
    if (userExists) {
      if (userExists.role !== 'ADMIN') {
        userExists.role = 'ADMIN';
        await userExists.save();
        console.log('✅ Existing user promoted to ADMIN.');
      }
    } else {
      // Password hashing is handled by User model pre-save hook
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'ADMIN'
      });
      console.log('✅ Admin account created securely.');
    }
  } catch (error) {
    console.error('❌ Admin seeding failed:', error);
  }
};

// --- Routes ---
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);

// Admin Stats Route (Legacy support, though Admin.tsx uses granular routes now)
app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
});

app.get('/', (req, res) => {
  res.send('API is running secure.');
});

// --- DB Connect & Start ---
mongoose.connect(process.env.MONGO_URI as string)
  .then(async () => {
    console.log('MongoDB Connected');
    
    // Run Seeder
    await seedAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    (process as any).exit(1);
  });