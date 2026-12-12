import { Booking, BookingStatus, Event } from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';
import { EventDto, toEventDto } from './eventService';

export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
  event?: EventDto;
}

type BookingWithOptionalEvent = Booking & { event?: Event };

function toBookingDto(booking: BookingWithOptionalEvent): BookingDto {
  return {
    id: booking.id,
    userId: booking.userId,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPrice: Number(booking.totalPrice),
    bookedAt: booking.bookedAt,
    status: booking.status,
    ...(booking.event ? { event: toEventDto(booking.event) } : {}),
  };
}

export class BookingService {
  /**
   * Books tickets for an upcoming event inside an atomic transaction that prevents overselling.
   */
  async bookTickets(userId: string, eventId: string, tickets: number): Promise<BookingDto> {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError('Event not found');
      }

      const now = new Date();
      if (event.eventDate <= now) {
        throw new BadRequestError('Cannot book tickets for a past or already started event');
      }

      const decremented = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          eventDate: { gt: now },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (decremented.count === 0) {
        throw new ConflictError('Not enough seats available for this event');
      }

      const totalPrice = event.ticketPrice.mul(tickets);
      const booking = await tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });

      return toBookingDto(booking);
    });
  }

  /**
   * Returns all bookings belonging to the authenticated user, newest first.
   */
  async getUserBookings(userId: string): Promise<BookingDto[]> {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });

    return bookings.map(toBookingDto);
  }

  /**
   * Cancels a confirmed booking if requested by its owner before the event starts,
   * restoring the booked tickets back to event availability.
   */
  async cancelBooking(userId: string, bookingId: string): Promise<BookingDto> {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new ConflictError('Booking is already cancelled');
      }

      if (booking.event.eventDate <= new Date()) {
        throw new BadRequestError('Cannot cancel a booking after the event has started');
      }

      const cancelled = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: BookingStatus.CONFIRMED,
        },
        data: { status: BookingStatus.CANCELLED },
      });

      if (cancelled.count === 0) {
        throw new ConflictError('Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      const updated = await tx.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: { event: true },
      });

      return toBookingDto(updated);
    });
  }
}

export const bookingService = new BookingService();
