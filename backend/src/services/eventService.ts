import { Event, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors';

export interface EventDto {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface SearchEventsFilter {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

/**
 * Maps a Prisma Event entity (with Decimal ticketPrice) into a JSON-friendly DTO.
 */
export function toEventDto(event: Event): EventDto {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: event.eventDate,
    ticketPrice: Number(event.ticketPrice),
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export class EventService {
  private async ensureUniqueEventCode(eventCode: string, excludeId?: string): Promise<void> {
    const existing = await prisma.event.findFirst({
      where: {
        eventCode,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    if (existing) {
      throw new ConflictError(`An event with event code "${eventCode}" already exists`);
    }
  }

  /**
   * Creates a new event after verifying event code uniqueness.
   */
  async createEvent(input: CreateEventInput): Promise<EventDto> {
    const normalizedCode = input.eventCode.trim();
    await this.ensureUniqueEventCode(normalizedCode);

    const created = await prisma.event.create({
      data: {
        eventCode: normalizedCode,
        name: input.name.trim(),
        venue: input.venue.trim(),
        category: input.category.trim(),
        eventDate: input.eventDate,
        ticketPrice: new Prisma.Decimal(input.ticketPrice),
        seatsAvailable: input.seatsAvailable,
      },
    });

    return toEventDto(created);
  }

  /**
   * Lists upcoming events (or all events when includePast is true), ordered chronologically.
   */
  async listEvents(options?: { includePast?: boolean }): Promise<EventDto[]> {
    const where: Prisma.EventWhereInput = options?.includePast
      ? {}
      : { eventDate: { gte: new Date() } };

    const events = await prisma.event.findMany({
      where,
      orderBy: { eventDate: 'asc' },
    });

    return events.map(toEventDto);
  }

  /**
   * Searches events by name, venue, category, date range, and/or price range.
   */
  async searchEvents(filter: SearchEventsFilter): Promise<EventDto[]> {
    if (
      filter.minPrice !== undefined &&
      filter.maxPrice !== undefined &&
      filter.minPrice > filter.maxPrice
    ) {
      throw new BadRequestError('minPrice cannot exceed maxPrice');
    }

    if (
      filter.startDate !== undefined &&
      filter.endDate !== undefined &&
      filter.startDate > filter.endDate
    ) {
      throw new BadRequestError('startDate cannot be after endDate');
    }

    const where: Prisma.EventWhereInput = {};

    if (filter.name) {
      where.name = { contains: filter.name.trim(), mode: 'insensitive' };
    }
    if (filter.venue) {
      where.venue = { contains: filter.venue.trim(), mode: 'insensitive' };
    }
    if (filter.category) {
      where.category = { contains: filter.category.trim(), mode: 'insensitive' };
    }
    if (filter.startDate || filter.endDate) {
      where.eventDate = {
        ...(filter.startDate ? { gte: filter.startDate } : {}),
        ...(filter.endDate ? { lte: filter.endDate } : {}),
      };
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(filter.minPrice !== undefined ? { gte: new Prisma.Decimal(filter.minPrice) } : {}),
        ...(filter.maxPrice !== undefined ? { lte: new Prisma.Decimal(filter.maxPrice) } : {}),
      };
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { eventDate: 'asc' },
    });

    return events.map(toEventDto);
  }

  /**
   * Updates an existing event's details while preserving unique event code constraints.
   */
  async updateEvent(id: string, input: UpdateEventInput): Promise<EventDto> {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const nextCode = input.eventCode?.trim();
    if (nextCode) {
      await this.ensureUniqueEventCode(nextCode, id);
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(nextCode !== undefined ? { eventCode: nextCode } : {}),
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.venue !== undefined ? { venue: input.venue.trim() } : {}),
        ...(input.category !== undefined ? { category: input.category.trim() } : {}),
        ...(input.eventDate !== undefined ? { eventDate: input.eventDate } : {}),
        ...(input.ticketPrice !== undefined
          ? { ticketPrice: new Prisma.Decimal(input.ticketPrice) }
          : {}),
        ...(input.seatsAvailable !== undefined ? { seatsAvailable: input.seatsAvailable } : {}),
      },
    });

    return toEventDto(updated);
  }

  /**
   * Deletes an event by ID.
   */
  async deleteEvent(id: string): Promise<void> {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    await prisma.event.delete({ where: { id } });
  }

  /**
   * Adds seats to an existing event's available inventory.
   */
  async addSeats(id: string, seats: number): Promise<EventDto> {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const updated = await prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });

    return toEventDto(updated);
  }
}

export const eventService = new EventService();
