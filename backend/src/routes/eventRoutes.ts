import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController';
import { authenticate, requireAdmin } from '../middleware/auth';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/search', searchEvents);
eventRouter.get('/', listEvents);
eventRouter.post('/', requireAdmin, createEvent);
eventRouter.put('/:id', requireAdmin, updateEvent);
eventRouter.delete('/:id', requireAdmin, deleteEvent);
