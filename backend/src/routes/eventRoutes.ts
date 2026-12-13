import { Router } from 'express';
import { bookEventTickets } from '../controllers/bookingController';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getEventSuggestions,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController';
import { authenticate, requireAdmin } from '../middleware/auth';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/suggestions', getEventSuggestions);
eventRouter.get('/search', searchEvents);
eventRouter.get('/', listEvents);
eventRouter.post('/', requireAdmin, createEvent);
eventRouter.put('/:id', requireAdmin, updateEvent);
eventRouter.delete('/:id', requireAdmin, deleteEvent);
eventRouter.post('/:id/book', bookEventTickets);
eventRouter.post('/:id/add-seats', requireAdmin, addEventSeats);
