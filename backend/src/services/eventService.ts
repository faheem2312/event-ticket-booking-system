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
  imageUrl: string | null;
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
  imageUrl?: string | null;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface SearchEventsFilter {
  name?: string;
  city?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventSuggestionsResult {
  cities: string[];
  venues: string[];
  events: string[];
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
    imageUrl: event.imageUrl ?? null,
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
        imageUrl: input.imageUrl?.trim() || null,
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

    const venueConditions: Prisma.EventWhereInput[] = [];
    if (filter.city) {
      venueConditions.push({ venue: { contains: filter.city.trim(), mode: 'insensitive' } });
    }
    if (filter.venue) {
      venueConditions.push({ venue: { contains: filter.venue.trim(), mode: 'insensitive' } });
    }
    if (venueConditions.length > 0) {
      where.AND = venueConditions;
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
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl?.trim() || null } : {}),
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

  /**
   * Returns prefix, substring, and pg_trgm similarity-ranked city and venue suggestions.
   */
  async getSuggestions(params: { q?: string; city?: string }): Promise<EventSuggestionsResult> {
    const query = params.q?.trim() ?? '';
    const cityFilter = params.city?.trim() ?? '';
    const likePattern = `%${query}%`;
    const cityPattern = `%${cityFilter}%`;

    const allVenueRows = await prisma.$queryRaw<Array<{ venue: string }>>`
      SELECT DISTINCT venue
      FROM events
      ORDER BY venue ASC
    `;

    const distinctCities = Array.from(
      new Set(
        allVenueRows
          .map((row) => {
            const parts = row.venue.split(',');
            return parts.length > 1 ? parts[parts.length - 1].trim() : '';
          })
          .filter(Boolean),
      ),
    ).sort((a, b) => a.localeCompare(b));

    const rankByQuery = (items: string[], q: string): string[] => {
      if (!q) return items.slice(0, 20);
      const lower = q.toLowerCase();
      return items
        .slice()
        .sort((a, b) => {
          const aLower = a.toLowerCase();
          const bLower = b.toLowerCase();
          const aScore = aLower.startsWith(lower) ? 0 : aLower.includes(lower) ? 1 : 2;
          const bScore = bLower.startsWith(lower) ? 0 : bLower.includes(lower) ? 1 : 2;
          if (aScore !== bScore) return aScore - bScore;
          return a.localeCompare(b);
        })
        .slice(0, 20);
    };

    const matchingCities = query
      ? rankByQuery(
          distinctCities.filter((c) => c.toLowerCase().includes(query.toLowerCase())),
          query,
        )
      : distinctCities.slice(0, 20);

    // Fallback fuzzy city match using pg_trgm similarity when no exact substring matches
    let cities = matchingCities;
    if (cities.length === 0 && query.length >= 3) {
      const fuzzyCityRows = await prisma.$queryRaw<Array<{ city: string }>>`
        SELECT DISTINCT trim(split_part(venue, ',', array_length(string_to_array(venue, ','), 1))) AS city
        FROM events
        WHERE position(',' in venue) > 0
          AND similarity(trim(split_part(venue, ',', array_length(string_to_array(venue, ','), 1))), ${query}) > 0.25
        ORDER BY city ASC
        LIMIT 10
      `;
      cities = fuzzyCityRows.map((r) => r.city).filter(Boolean);
    }

    const [rawVenues, rawEvents] = await Promise.all([
      !query && !cityFilter
        ? Promise.resolve(allVenueRows.slice(0, 20).map((r) => r.venue))
        : this.querySuggestionField('venue', query, cityFilter),
      this.querySuggestionField('name', query, cityFilter),
    ]);

    return {
      cities,
      venues: rankByQuery(rawVenues, query),
      events: rankByQuery(rawEvents, query),
    };
  }

  /**
   * Queries distinct matching event or venue strings scoped optionally by city and pg_trgm similarity.
   */
  private async querySuggestionField(
    column: 'venue' | 'name',
    query: string,
    cityFilter: string,
  ): Promise<string[]> {
    const col = Prisma.raw(column);
    const likePattern = `%${query}%`;
    const cityPattern = `%${cityFilter}%`;

    const whereClause =
      cityFilter && query
        ? Prisma.sql`WHERE venue ILIKE ${cityPattern} AND (${col} ILIKE ${likePattern} OR (${query.length >= 3} AND similarity(${col}, ${query}) > 0.2))`
        : cityFilter
          ? Prisma.sql`WHERE venue ILIKE ${cityPattern}`
          : query
            ? Prisma.sql`WHERE ${col} ILIKE ${likePattern} OR (${query.length >= 3} AND similarity(${col}, ${query}) > 0.2)`
            : Prisma.empty;

    const rows = await prisma.$queryRaw<Array<{ value: string }>>(
      Prisma.sql`SELECT DISTINCT ${col} AS value FROM events ${whereClause} ORDER BY value ASC LIMIT 20`,
    );
    return rows.map((r) => r.value);
  }
}

export const eventService = new EventService();
