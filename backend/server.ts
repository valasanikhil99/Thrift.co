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

// --- Security & Body Parsing ---
app.use(helmet() as any); 
app.use(express.json() as any);

// --- CORS Configuration ---
const allowedOrigins = [
  'http://localhost:5173',               // Local Development
  'https://thriftco.co.in',              // Production Custom Domain
  'https://www.thriftco.co.in',          // WWW Subdomain
  process.env.FRONTEND_URL               // Render Env Variable (Fallback)
].filter(Boolean) as string[];

const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // 1. Allow requests with no origin (Postman, Mobile Apps, Server-to-Server)
    if (!origin) return callback(null, true);

    // 2. Check allowed list
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 3. Allow Dynamic Vercel Preview Deployments (*.vercel.app)
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }

    // 4. Block all other origins
    console.warn(`🚫 Blocked by CORS: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true, // Allow cookies/headers
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
};

// Apply CORS middleware globally
app.use(cors(corsOptions));

// Explicitly handle preflight requests (OPTIONS) for all routes
app.options('*', cors(corsOptions) as any);

// --- Robust Admin Seeding (Auto-Repair) ---
const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  if (!adminEmail || !adminPassword) {
    console.warn('⚠️ Admin Seeding Skipped: ADMIN_EMAIL or ADMIN_PASSWORD not set in environment.');
    return;
  }

  try {
    const user: any = await User.findOne({ email: adminEmail });

    if (user) {
      // Check if credentials match the Env Var
      const isPasswordMatch = await user.matchPassword(adminPassword);
      const isRoleMatch = user.role === 'ADMIN';

      if (!isPasswordMatch || !isRoleMatch) {
        console.log(`🔄 Syncing Admin Credentials for ${adminEmail}...`);
        
        user.role = 'ADMIN';
        if (!isPasswordMatch) {
          user.password = adminPassword; // Pre-save hook will hash this
        }
        
        await user.save();
        console.log(`✅ Admin account repaired. You can now login with the password in your Environment Variables.`);
      } else {
        console.log('✅ Admin check passed: Credentials and Role are in sync.');
      }
    } else {
      // Create new Admin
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
  }
};

// --- Routes ---
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);

// Legacy Admin Route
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
    
    // Execute Seeder
    await seedAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    (process as any).exit(1);
  });