// backend/src/server.js

/* eslint-disable no-console */
const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const debug = require('debug')('harsh:server');
require('dotenv').config();

const APP_NAME = 'harsh-cloud-spend-backend';
const PORT = Number(process.env.PORT || 4123);
const NODE_ENV = process.env.NODE_ENV || 'production';

const app = express();

// Middlewares
app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// Request logging (morgan)
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Simple healthcheck
app.get('/healthz', (req, res) => {
  return res.status(200).json({ status: 'ok', app: APP_NAME, env: NODE_ENV });
});

// Mount CSV export route
const exportRoutePath = path.join(__dirname, 'routes', 'export.js');
if (fs.existsSync(exportRoutePath)) {
  const exportRouter = require(exportRoutePath);
  app.use('/api/spend/export', exportRouter);
  debug('Mounted /api/spend/export route');
}

// Mount API routes if present
const spendRoutePath = path.join(__dirname, 'routes', 'spend.js');
if (fs.existsSync(spendRoutePath)) {
  // eslint-disable-next-line global-require, import/no-dynamic-require
  const spendRouter = require(spendRoutePath);
  app.use('/api/spend', spendRouter);
  debug('Mounted /api/spend route');
} else {
  // Temporary informative route while the real router is added
  app.get('/api/spend', (req, res) => {
    res.status(200).json({
      message:
        'spend route not yet implemented. Add routes/spend.js to enable API.',
    });
  });
}

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  const status = err && err.status ? err.status : 500;
  res.status(status).json({
    error: err && err.message ? err.message : 'Internal Server Error',
    requestId: req.headers['x-request-id'] || null,
  });
});

// Create server and listen
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`${APP_NAME} listening on port ${PORT} (env: ${NODE_ENV})`);
  debug(`${APP_NAME} started`);
});

// Graceful shutdown
function shutdown(signal) {
  console.log(`Received ${signal} - shutting down ${APP_NAME}...`);
  server.close(() => {
    console.log('HTTP server closed. Exiting process.');
    process.exit(0);
  });

  // Force close after 5s
  setTimeout(() => {
    console.error('Forcing shutdown.');
    process.exit(1);
  }, 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Export for testing if needed
module.exports = { app, server };
