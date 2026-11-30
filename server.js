require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, getIsMongoConnected } = require('./config/db');
const customerRoutes = require('./routes/customerRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const ledgerRoutes = require('./routes/ledgerRoutes');
const voiceRoutes = require('./routes/voiceRoutes');
const memoryStore = require('./services/memoryStore');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB (with graceful fallback to in-memory store)
connectDB();

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for seamless hackathon testing & deployment
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'BoliKhata Voice Ledger API',
    database: getIsMongoConnected() ? 'MongoDB' : 'In-Memory Store (Resilient Fallback)',
    timestamp: new Date().toISOString()
  });
});

// Demo Data Reset Endpoint (Ideal for presentations)
app.post('/api/seed', (req, res) => {
  const result = memoryStore.resetAndSeed();
  res.json({
    success: true,
    message: 'Demo dataset re-seeded successfully',
    data: result
  });
});

// Mount Routes
app.use('/api/customers', customerRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/voice', voiceRoutes);

// Root route
app.get('/', (req, res) => {
  res.send({
    message: '🚀 BoliKhata API is running',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server
if (require.main === module || process.env.AUTO_START === 'true') {
  app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🎙️  BoliKhata Backend Server running on port ${PORT}`);
    console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📡  Health check: http://localhost:${PORT}/api/health`);
    console.log(`=================================================`);
  });
}

module.exports = app;
