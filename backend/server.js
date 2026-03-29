/**
 * Boundless Moments Photography Portfolio
 * Backend API Server
 * 
 * @author Web Technology Services Pvt. Ltd.
 * @version 1.0.0
 */

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const portfolioRoutes = require('./routes/portfolio');
const galleryRoutes = require('./routes/gallery');
const messagesRoutes = require('./routes/messages');
const settingsRoutes = require('./routes/settings');
const servicesRoutes = require('./routes/services');
const testimonialsRoutes = require('./routes/testimonials');
const experienceRoutes = require('./routes/experience');
// Import database
const { pool } = require('./config/database');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// =============================================
// Middleware Configuration
// =============================================

// CORS configuration
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500', 'http://127.0.0.1:5500', 'http://127.0.0.1:5501'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// app.use(cors())

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

pool.connect().then(() => {
    console.log(' Connected to PostgreSQL database');
}).catch((err) => {
    console.error('Failed to connect to PostgreSQL database:', err);
}
);

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'boundless-moments-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Serve static files from parent directory
app.use(express.static(path.join(__dirname, '..')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// =============================================
// API Routes
// =============================================

app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/experience', experienceRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/testimonials', testimonialsRoutes);

// Health check endpoint
// app.get('/api/health', async (req, res) => {
//     try {
//         await pool.query('SELECT 1');
//         res.json({
//             status: 'healthy',
//             timestamp: new Date().toISOString(),
//             database: 'connected'
//         });
//     } catch (error) {
//         res.status(500).json({
//             status: 'unhealthy',
//             timestamp: new Date().toISOString(),
//             database: 'disconnected',
//             error: error.message
//         });
//     }
// });

// Serve main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'Photography.html'));
});

// =============================================
// Error Handling
// =============================================

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// =============================================
// Start Server
// =============================================

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🎨 Boundless Moments Photography Portfolio              ║
║   📡 Server running on http://localhost:${PORT}              ║
║   🗄️  Database: PostgreSQL                                ║
║                                                           ║
║   Developed by: Web Technology Services Pvt. Ltd.         ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    await pool.end();
    process.exit(0);
});

module.exports = app;
