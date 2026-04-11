
import express, { Express, Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';

// Import Routes
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import paymentRoutes from './routes/paymentRoutes';
import orderRoutes from './routes/orderRoutes';
import categoryRoutes from './routes/categoryRoutes';

// Import Models
import Order from './models/Order'; 
import User from './models/User';

import { protect, admin } from './middleware/authMiddleware';

dotenv.config();

// --- 1. Environment Validation ---
if (!process.env.MONGO_URI || !process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_KEY_ID || !process.env.JWT_SECRET) {
  console.error("FATAL: Missing critical environment variables (MONGO_URI, RAZORPAY_KEY_SECRET, RAZORPAY_KEY_ID, or JWT_SECRET).");
  (process as any).exit(1);
}

const app: Express = express();

// --- 2. Security & Middleware Configuration ---

// A. Security Headers (Helmet)
// Sets various HTTP headers to secure the app (XSS filter, HSTS, etc.)
app.use(helmet());

// B. Body Parsing
// Parse incoming JSON requests with a reasonable size limit to prevent DoS
app.use(express.json({ limit: '10mb' }));

// C. Centralized CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',               // Local Development
  'https://thriftco.co.in',              // Production Custom Domain
  'https://www.thriftco.co.in',          // WWW Subdomain
  process.env.FRONTEND_URL               // Render Env Variable (Fallback)
].filter(Boolean) as string[];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // 1. Allow requests with no origin (e.g., Postman, Mobile Apps, Server-to-Server calls)
    if (!origin) {
      return callback(null, true);
    }

    // 2. Check strict whitelist
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 3. Allow Dynamic Vercel Preview Deployments (e.g., project-name-git-branch.vercel.app)
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }

    // 4. Block all other origins
    console.warn(`🚫 Blocked by CORS: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true, // Allow cookies and authorization headers
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Apply CORS globally
app.use(cors(corsOptions));

// Enable Preflight (OPTIONS) for all routes
// This fixes "Method Not Allowed" or "CORS error" on complex requests (PUT/DELETE/Auth headers)
app.options('*', cors(corsOptions));


// --- 3. Admin Seeding (Auto-Repair) ---
const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.toLowerCase().trim() : null;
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
        console.log(`✅ Admin account repaired. Login with the password in your Environment Variables.`);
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

// --- 4. Routes ---
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);

// Legacy Admin Route (Consider moving to orderRoutes in future refactor)
app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
});

// Health Check
app.get('/', (req, res) => {
  res.send('API is running secure.');
});

// --- 5. DB Connect & Server Start ---
mongoose.connect(process.env.MONGO_URI as string)
  .then(async () => {
    console.log('MongoDB Connected');
    
    // Execute Admin Seeder
    await seedAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    (process as any).exit(1);
  });
