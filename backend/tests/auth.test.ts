import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Authentication API (/api/auth)', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user with hashed password and returns JWT', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'Alice@Example.com',
        password: 'password123',
      });

      expect(response.status).toBe(201);
      expect(response.body.token).toEqual(expect.any(String));
      expect(response.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(response.body.user.passwordHash).toBeUndefined();

      const savedUser = await prisma.user.findUnique({
        where: { email: 'alice@example.com' },
      });
      expect(savedUser).not.toBeNull();
      expect(savedUser?.passwordHash).not.toBe('password123');
    });

    it('always assigns USER role even if client passes role ADMIN', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'password123',
        role: 'ADMIN',
      });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe('USER');
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });

      const duplicate = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'ALICE@example.com',
        password: 'password456',
      });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error).toBeDefined();
    });

    it('rejects invalid input payload with 400', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
      });
    });

    it('logs in valid user and returns JWT token and profile', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'ALICE@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body.token).toEqual(expect.any(String));
      expect(response.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(response.body.user.passwordHash).toBeUndefined();
    });

    it('rejects incorrect password with 401', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'wrong-password',
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toBeDefined();
    });

    it('rejects unknown email with 401', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns authenticated user profile when valid Bearer token is provided', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
      });

      const token = registerRes.body.token as string;
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
    });

    it('returns 401 when Authorization header is missing or invalid', async () => {
      const missing = await request(app).get('/api/auth/me');
      expect(missing.status).toBe(401);

      const invalid = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(invalid.status).toBe(401);
    });
  });
});
