import cors from 'cors';
import express, { Request, Response } from 'express';
import { env } from './config/env';
import { prisma } from './config/prisma';

export const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());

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
