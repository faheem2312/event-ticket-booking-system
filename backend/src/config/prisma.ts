import { PrismaClient } from '@prisma/client';

/**
 * Shared PrismaClient singleton for PostgreSQL access.
 */
export const prisma = new PrismaClient();
