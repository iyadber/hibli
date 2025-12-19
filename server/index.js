/**
 * Tawsil Oran - Express API Server
 * Main entry point for the backend
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import driverRoutes from './routes/drivers.js';

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// =========================================
// Middleware
// =========================================

// Enable CORS for frontend
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));

// Parse JSON bodies
app.use(express.json());

// Request logging (development)
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
    next();
});

// =========================================
// API Routes
// =========================================

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'توصيل وهران - API يعمل',
        timestamp: new Date().toISOString()
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Order routes
app.use('/api/orders', orderRoutes);

// Driver routes
app.use('/api/drivers', driverRoutes);

// =========================================
// Error Handling
// =========================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'المسار غير موجود',
        path: req.path
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'خطأ في الخادم',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// =========================================
// Start Server
// =========================================

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   🛵 توصيل وهران - Tawsil Oran API        ║
╠════════════════════════════════════════════╣
║   Server running on port ${PORT}              ║
║   http://localhost:${PORT}/api/health         ║
╚════════════════════════════════════════════╝
  `);
});

export default app;
