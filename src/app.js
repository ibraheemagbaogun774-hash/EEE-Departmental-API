
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.routes.js';
import resourceRoutes from './routes/resource.routes.js';
import announcementRoutes from './routes/announcement.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

// Security headers
app.use(helmet());

// Cross-Origin Resource Sharing
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
}));

// Limit incoming JSON payload size
app.use(express.json({ limit: '10kb' }));

// General API rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.',
  },
});

// Stricter limiter for authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.',
  },
});

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'EEE Departmental API is running!',
  });
});

// Apply general rate limiting
app.use('/api/v1', generalLimiter);

// API routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/resources', resourceRoutes);
app.use('/api/v1/announcements', announcementRoutes);

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(notFound);
app.use(errorHandler);


export default app;
