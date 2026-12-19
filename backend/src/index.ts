import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import scannerRoutes from './routes/scanner.routes';
import customerRoutes from './routes/customer.routes';
import adminRoutes from './routes/admin.routes';
import walletRoutes from './routes/wallet.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  credentials: true
}));

app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'API running',
    timestamp: new Date(),
    environment: process.env.NODE_ENV
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Scanner routes
app.use('/api/scanner', scannerRoutes);

// Customer routes
app.use('/api/customers', customerRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

// Wallet routes (iOS & Android)
app.use('/api', walletRoutes);  // Todas las rutas de wallet routes se montan en /api

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Check health: http://localhost:${PORT}/api/health`);
  console.log(`\n🔐 Auth endpoints:`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   POST /api/auth/refresh`);
  console.log(`\n📱 Scanner endpoints:`);
  console.log(`   POST /api/scanner/authenticate`);
  console.log(`   POST /api/scanner/scan (requires auth)`);
  console.log(`   POST /api/scanner/undo (requires auth)`);
  console.log(`   GET  /api/scanner/session (requires auth)`);
  console.log(`\n💳 Customer endpoints:`);
  console.log(`   GET  /api/customers/me (requires auth)`);
  console.log(`   GET  /api/customers/me/wallet (requires auth)`);
  console.log(`   GET  /api/customers/me/transactions (requires auth)`);
  console.log(`   POST /api/customers/me/coupons/:couponId/redeem (requires auth)`);
  console.log(`\n📊 Admin endpoints:`);
  console.log(`   GET  /api/admin/dashboard (requires auth)`);
  console.log(`   GET  /api/admin/customers (requires auth)`);
  console.log(`   GET  /api/admin/customers/:customerId (requires auth)`);
  console.log(`   GET  /api/admin/loyalty-cards (requires auth)`);
  console.log(`   POST /api/admin/coupons (requires auth)`);
  console.log(`   GET  /api/admin/coupons (requires auth)`);
});
