import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthUserPayload } from '../types/express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

/**
 * Verifies the Bearer JWT in the Authorization header and attaches `req.user`.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or invalid Authorization header'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next(new UnauthorizedError('Missing authentication token'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthUserPayload;
    if (!decoded.userId || !decoded.email || !decoded.role) {
      next(new UnauthorizedError('Invalid token payload'));
      return;
    }
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired authentication token'));
  }
}

/**
 * Restricts route access to users with the ADMIN role. Must run after `authenticate`.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new UnauthorizedError());
    return;
  }
  if (req.user.role !== Role.ADMIN) {
    next(new ForbiddenError('Admin access required'));
    return;
  }
  next();
}
