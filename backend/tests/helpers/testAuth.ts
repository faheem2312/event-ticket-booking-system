import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/config/prisma';

export async function resetDatabase(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function createTestUserWithToken(options?: {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
}) {
  const role = options?.role ?? Role.USER;
  const email = (options?.email ?? `${role.toLowerCase()}-${Date.now()}@example.com`).toLowerCase();
  const password = options?.password ?? 'password123';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: options?.name ?? (role === Role.ADMIN ? 'Admin User' : 'Regular User'),
      email,
      passwordHash,
      role,
    },
  });

  const secret = process.env.JWT_SECRET ?? 'test-jwt-secret-for-jest';
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn: '1d' },
  );

  return { user, token };
}
