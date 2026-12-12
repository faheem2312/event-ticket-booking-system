import { Router } from 'express';
import { cancelBooking, getMyBookings } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';

export const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.get('/me', getMyBookings);
bookingRouter.post('/:id/cancel', cancelBooking);
