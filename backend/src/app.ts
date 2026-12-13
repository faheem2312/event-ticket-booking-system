import cors from 'cors';
import express, { Request, Response } from 'express';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/authRoutes';
import { bookingRouter } from './routes/bookingRoutes';
import { eventRouter } from './routes/eventRoutes';

export const app = express();

app.use(
  cors({
    origin: env.clientOrigins.length <= 1 ? env.clientOrigins[0] : env.clientOrigins,
  }),
);
app.use(express.json());

/**
 * Root metadata endpoint so uptime monitors probing / (GET or HEAD) receive 200.
 */
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    service: 'Vita Event Ticket Booking API',
    status: 'ok',
    health: '/api/health',
  });
});

/**
 * Health check endpoint verifying API availability and PostgreSQL connectivity.
 */
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);
app.use('/api/bookings', bookingRouter);

app.use(errorHandler);
