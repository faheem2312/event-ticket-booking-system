import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

export const authRouter = Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/me', authenticate, getMe);
