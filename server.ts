
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";

// Import Routes from backend directory
import authRoutes from "./backend/routes/authRoutes";
import productRoutes from "./backend/routes/productRoutes";
import paymentRoutes from "./backend/routes/paymentRoutes";
import orderRoutes from "./backend/routes/orderRoutes";
import categoryRoutes from "./backend/routes/categoryRoutes";

// Import Models
import Order from "./backend/models/Order";
import User from "./backend/models/User";

import { protect, admin } from "./backend/middleware/authMiddleware";

dotenv.config();

// --- 1. Environment Validation ---
// Note: In this environment, we might not have all vars yet. 
// We'll log warnings instead of exiting to allow the app to start.
if (!process.env.MONGO_URI) {
  console.warn("WARNING: MONGO_URI is missing. Database connection will fail.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // --- 2. Security & Middleware Configuration ---
  app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for development to allow Vite
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(cors());

  // --- 3. API Routes ---
  app.use('/api/users', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/payment', paymentRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/categories', categoryRoutes);

  // Legacy Admin Route
  app.get('/api/admin/orders', protect, admin, async (req: any, res: any) => {
    try {
      const orders = await Order.find({}).sort({ createdAt: -1 });
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Error fetching orders" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // --- 4. Vite Middleware or Static Serving ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // --- 5. DB Connect & Server Start ---
  if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI)
      .then(async () => {
        console.log('MongoDB Connected');
        
        // --- Admin Seeding (Auto-Repair) ---
        const adminEmail = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.toLowerCase().trim() : null;
        const adminPassword = process.env.ADMIN_PASSWORD;
        const adminName = process.env.ADMIN_NAME || 'System Admin';

        if (adminEmail && adminPassword) {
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
                console.log(`✅ Admin account repaired.`);
              }
            } else {
              // Create new Admin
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
        }
      })
      .catch(err => {
        console.error('MongoDB Connection Error:', err);
      });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
