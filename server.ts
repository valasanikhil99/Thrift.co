import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import backend routes
import productRoutes from "./backend/routes/productRoutes";
import categoryRoutes from "./backend/routes/categoryRoutes";
import authRoutes from "./backend/routes/authRoutes";
import orderRoutes from "./backend/routes/orderRoutes";
import paymentRoutes from "./backend/routes/paymentRoutes";

// Import Models
import User from './backend/models/User';
import Order from './backend/models/Order';
import { protect, admin } from './backend/middleware/authMiddleware';

// Admin Seeding Logic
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
      const isPasswordMatch = await user.matchPassword(adminPassword);
      const isRoleMatch = user.role === 'ADMIN';

      if (!isPasswordMatch || !isRoleMatch) {
        console.log(`🔄 Syncing Admin Credentials for ${adminEmail}...`);
        user.role = 'ADMIN';
        if (!isPasswordMatch) {
          user.password = adminPassword;
        }
        await user.save();
        console.log(`✅ Admin account repaired.`);
      }
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'ADMIN'
      });
      console.log(`✅ Admin account created: ${adminEmail}`);
    }
  } catch (error) {
    console.error('❌ Admin Seeding Failed:', error);
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security & Middleware
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  }));
  
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    process.env.FRONTEND_URL
  ].filter(Boolean) as string[];

  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app') || origin.endsWith('.run.app')) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  }));
  
  app.use(express.json({ limit: '10mb' }));

  // Database Connection
  const mongoUri = process.env.MONGO_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      console.log("MongoDB Connected Successfully");
      await seedAdmin();
    } catch (err) {
      console.error("MongoDB Connection Error:", err);
    }
  } else {
    console.warn("MONGO_URI not found. Running in mock mode.");
  }

  // API Routes
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/users", authRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/payment", paymentRoutes);

  // Admin orders route
  app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
    try {
      const orders = await Order.find({}).sort({ createdAt: -1 });
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Error fetching orders" });
    }
  });

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", environment: process.env.NODE_ENV });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
