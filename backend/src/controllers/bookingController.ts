import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { bookingService } from '../services/bookingService';
import { UnauthorizedError } from '../utils/errors';

const bookTicketsSchema = z.object({
  tickets: z
    .number({ invalid_type_error: 'Ticket count must be a whole number' })
    .int('Ticket count must be a whole number')
    .min(1, 'At least 1 ticket must be booked'),
});

export async function bookEventTickets(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const { tickets } = bookTicketsSchema.parse(req.body);
    const booking = await bookingService.bookTickets(req.user.userId, String(req.params.id), tickets);
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const bookings = await bookingService.getUserBookings(req.user.userId);
    res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const booking = await bookingService.cancelBooking(req.user.userId, String(req.params.id));
    res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
}
