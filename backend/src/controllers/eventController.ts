import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { eventService } from '../services/eventService';

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || val.startsWith('/') || /^https?:\/\/.+/i.test(val),
    { message: 'imageUrl must be a valid http(s) URL or relative path starting with /' },
  )
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional();

const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required').max(50),
  name: z.string().trim().min(1, 'Event name is required').max(150),
  venue: z.string().trim().min(1, 'Venue is required').max(150),
  category: z.string().trim().min(1, 'Category is required').max(80),
  eventDate: z.coerce.date({ invalid_type_error: 'Valid eventDate is required' }),
  ticketPrice: z.number().finite().min(0, 'Ticket price must be non-negative'),
  seatsAvailable: z.number().int('Seats available must be a whole number').min(0),
  imageUrl: imageUrlSchema,
});

const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update' },
);

const optionalNumberParam = z.preprocess(
  (val) => (val === undefined || val === '' ? undefined : Number(val)),
  z.number().finite().min(0).optional(),
);

const optionalDateParam = z.preprocess(
  (val) => (val === undefined || val === '' ? undefined : val),
  z.coerce.date({ invalid_type_error: 'Invalid date filter' }).optional(),
);

const searchQuerySchema = z.object({
  name: z.string().trim().optional(),
  city: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: optionalDateParam,
  endDate: optionalDateParam,
  minPrice: optionalNumberParam,
  maxPrice: optionalNumberParam,
});

const suggestionsQuerySchema = z.object({
  q: z.string().trim().optional(),
  city: z.string().trim().optional(),
});

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = createEventSchema.parse(req.body);
    const event = await eventService.createEvent(payload);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const includePast = req.query.includePast === 'true';
    const events = await eventService.listEvents({ includePast });
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters = searchQuerySchema.parse(req.query);
    const events = await eventService.searchEvents(filters);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = updateEventSchema.parse(req.body);
    const event = await eventService.updateEvent(String(req.params.id), payload);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

const addSeatsSchema = z.object({
  seats: z
    .number({ invalid_type_error: 'Seats must be a whole number' })
    .int('Seats must be a whole number')
    .min(1, 'At least 1 seat must be added'),
});

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await eventService.deleteEvent(String(req.params.id));
    res.status(200).json({ message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
}

export async function addEventSeats(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { seats } = addSeatsSchema.parse(req.body);
    const event = await eventService.addSeats(String(req.params.id), seats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function getEventSuggestions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = suggestionsQuerySchema.parse(req.query);
    const suggestions = await eventService.getSuggestions(query);
    res.status(200).json(suggestions);
  } catch (err) {
    next(err);
  }
}
