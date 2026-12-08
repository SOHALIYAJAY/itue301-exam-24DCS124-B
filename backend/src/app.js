const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger.middleware');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const hubRoutes = require('./routes/hub.routes');
const parcelRoutes = require('./routes/parcel.routes');
const errorHandler = require('./middleware/error.middleware');

const app = express();

// Middleware order: requestLogger -> (cors) -> express.json -> routers -> 404 -> error handler
app.use(requestLogger);
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 unknown route handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler (registered last)
app.use(errorHandler);

module.exports = app;
