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

// --- CORS Configuration (Refactored) ---
app.use(cors({
  origin: (origin, callback) => {
    // 1. Allow requests with no origin (Postman, Mobile Apps, Server-to-Server)
    if (!origin) return callback(null, true);

    // 2. Define strict allowed origins (Localhost & Production Domain)
    const allowedOrigins = [
      'http://localhost:5173',
      process.env.FRONTEND_URL // Defined in Render Environment Variables
    ].filter(Boolean); // Filter out undefined if env var is missing

    // 3. Check exact matches
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 4. Allow Dynamic Vercel Preview Deployments (*.vercel.app)
    // This allows https://project-git-branch-user.vercel.app to connect
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }

    // 5. Block all other origins
    console.warn(`🚫 Blocked by CORS: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

// --- Robust Admin Seeding ---
const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  // Soft check: Log warning but don't crash if env vars are missing
  if (!adminEmail || !adminPassword) {
    console.warn('⚠️ Admin Seeding Skipped: ADMIN_EMAIL or ADMIN_PASSWORD not set in environment.');
    return;
  }

  try {
    const user = await User.findOne({ email: adminEmail });

    if (user) {
      // Idempotent: Only update if not already Admin
      if (user.role !== 'ADMIN') {
        user.role = 'ADMIN';
        await user.save();
        console.log(`✅ Existing user ${adminEmail} promoted to ADMIN.`);
      } else {
        console.log('✅ Admin check passed: Account exists and has privileges.');
      }
    } else {
      // Create new Admin (hashing handled by User model pre-save hook)
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'ADMIN'
      });
      console.log(`✅ Admin account created securely: ${adminEmail}`);
    }
  } catch (error) {
    console.error('❌ Admin Seeding Failed:', error);
    // We catch the error so the server doesn't crash on startup
  }
};

// --- Routes ---
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);

// Legacy Admin Route (Can be removed if Admin.tsx uses api/orders/admin exclusively)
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
    
    // Execute Seeder after successful DB connection
    await seedAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    (process as any).exit(1);
  });