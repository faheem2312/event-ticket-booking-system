import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

describe('GET /api/health', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 200 and reports connected PostgreSQL database', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      database: 'connected',
    });
  });
});
