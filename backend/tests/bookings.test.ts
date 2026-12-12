import { Role } from '@prisma/client';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { createTestUserWithToken, resetDatabase } from './helpers/testAuth';

describe('Bookings API (/api/events/:id/* and /api/bookings/*)', () => {
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let userId: string;

  const futureDate = (daysFromNow: number): Date =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

  const pastDate = (daysAgo: number): Date =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  beforeEach(async () => {
    await resetDatabase();
    ({ token: adminToken } = await createTestUserWithToken({
      email: 'admin@example.com',
      role: Role.ADMIN,
    }));
    const primaryUser = await createTestUserWithToken({
      email: 'alice@example.com',
      role: Role.USER,
    });
    userToken = primaryUser.token;
    userId = primaryUser.user.id;

    ({ token: otherUserToken } = await createTestUserWithToken({
      email: 'bob@example.com',
      role: Role.USER,
    }));
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, decrements seatsAvailable, and snapshots totalPrice', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'BOOK-01',
          name: 'Symphony Gala',
          venue: 'Grand Hall',
          category: 'concert',
          eventDate: futureDate(10),
          ticketPrice: 75.5,
          seatsAvailable: 10,
        },
      });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(response.status).toBe(201);
      expect(response.body.booking).toMatchObject({
        id: expect.any(String),
        userId,
        eventId: event.id,
        tickets: 3,
        totalPrice: 226.5,
        status: 'CONFIRMED',
      });
      expect(response.body.booking.bookedAt).toBeDefined();

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(7);

      // Updating event ticketPrice later must not mutate historical booking totalPrice
      await prisma.event.update({
        where: { id: event.id },
        data: { ticketPrice: 120 },
      });
      const storedBooking = await prisma.booking.findUnique({
        where: { id: response.body.booking.id },
      });
      expect(Number(storedBooking?.totalPrice)).toBe(226.5);
    });

    it('rejects non-integer, zero, or negative ticket counts without changing seatsAvailable', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'BOOK-VAL-01',
          name: 'Tech Meetup',
          venue: 'Room 101',
          category: 'conference',
          eventDate: futureDate(5),
          ticketPrice: 25,
          seatsAvailable: 10,
        },
      });

      for (const invalidTickets of [0, -2, 1.5, 'two', null]) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: invalidTickets });

        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
      }

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(10);
    });

    it('rejects booking more tickets than seatsAvailable without changing seats', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'BOOK-CAP-01',
          name: 'Intimate Play',
          venue: 'Studio Theatre',
          category: 'theatre',
          eventDate: futureDate(8),
          ticketPrice: 40,
          seatsAvailable: 2,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/seat/i);

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(2);
    });

    it('prevents overselling when concurrent bookings compete for last seats', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'BOOK-RACE-01',
          name: 'Limited Show',
          venue: 'Club Stage',
          category: 'concert',
          eventDate: futureDate(4),
          ticketPrice: 60,
          seatsAvailable: 3,
        },
      });

      const [resA, resB] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${otherUserToken}`)
          .send({ tickets: 2 }),
      ]);

      const statuses = [resA.status, resB.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);

      const after = await prisma.event.findUnique({ where: { id: event.id } });
      expect(after?.seatsAvailable).toBe(1);
    });

    it('rejects booking a past event (400)', async () => {
      const pastEvent = await prisma.event.create({
        data: {
          eventCode: 'PAST-BOOK-01',
          name: 'Yesterday Concert',
          venue: 'Arena',
          category: 'concert',
          eventDate: pastDate(1),
          ticketPrice: 50,
          seatsAvailable: 20,
        },
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past|started/i);

      const unchanged = await prisma.event.findUnique({ where: { id: pastEvent.id } });
      expect(unchanged?.seatsAvailable).toBe(20);
    });

    it('returns 404 for unknown event and 401 when unauthenticated', async () => {
      const unauth = await request(app)
        .post('/api/events/00000000-0000-0000-0000-000000000000/book')
        .send({ tickets: 1 });
      expect(unauth.status).toBe(401);

      const missing = await request(app)
        .post('/api/events/00000000-0000-0000-0000-000000000000/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(missing.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and rejects non-admin, invalid counts, and missing events', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'SEATS-01',
          name: 'Stadium Cup',
          venue: 'Big Arena',
          category: 'sports',
          eventDate: futureDate(12),
          ticketPrice: 90,
          seatsAvailable: 10,
        },
      });

      const forbidden = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(forbidden.status).toBe(403);

      const badInput = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badInput.status).toBe(400);

      const added = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(added.status).toBe(200);
      expect(added.body.event.seatsAvailable).toBe(60);

      const missing = await request(app)
        .post('/api/events/00000000-0000-0000-0000-000000000000/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });
      expect(missing.status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the logged-in user bookings with event details', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'ME-01',
          name: 'Jazz Evening',
          venue: 'Club Blue',
          category: 'concert',
          eventDate: futureDate(9),
          ticketPrice: 45,
          seatsAvailable: 20,
        },
      });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0]).toMatchObject({
        userId,
        eventId: event.id,
        tickets: 2,
        totalPrice: 90,
        status: 'CONFIRMED',
        event: {
          eventCode: 'ME-01',
          name: 'Jazz Evening',
          venue: 'Club Blue',
        },
      });
    });

    it('returns 401 when unauthenticated', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('allows booking owner to cancel before event starts, returns seats, and blocks double cancel', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CAN-01',
          name: 'Comedy Special',
          venue: 'Laugh Factory',
          category: 'theatre',
          eventDate: futureDate(6),
          ticketPrice: 35,
          seatsAvailable: 10,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.booking.id as string;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking).toMatchObject({
        id: bookingId,
        status: 'CANCELLED',
      });

      const eventAfterCancel = await prisma.event.findUnique({ where: { id: event.id } });
      expect(eventAfterCancel?.seatsAvailable).toBe(10);

      // Cannot cancel twice and seats must not increase again
      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(secondCancel.status).toBe(409);
      expect(secondCancel.body.error).toMatch(/already cancelled/i);

      const eventAfterSecondCancel = await prisma.event.findUnique({ where: { id: event.id } });
      expect(eventAfterSecondCancel?.seatsAvailable).toBe(10);
    });

    it('forbids another user (including admin) from cancelling someone else booking (403)', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CAN-OWN-01',
          name: 'Private Show',
          venue: 'Hall B',
          category: 'concert',
          eventDate: futureDate(6),
          ticketPrice: 50,
          seatsAvailable: 10,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.booking.id as string;

      const byOtherUser = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(byOtherUser.status).toBe(403);

      const byAdmin = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(byAdmin.status).toBe(403);
    });

    it('rejects cancelling a booking after the event has started (400)', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CAN-PAST-01',
          name: 'Started Event',
          venue: 'Hall C',
          category: 'sports',
          eventDate: pastDate(1),
          ticketPrice: 50,
          seatsAvailable: 5,
        },
      });

      const booking = await prisma.booking.create({
        data: {
          userId,
          eventId: event.id,
          tickets: 2,
          totalPrice: 100,
          status: 'CONFIRMED',
        },
      });

      const res = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/started|past/i);

      const stillConfirmed = await prisma.booking.findUnique({ where: { id: booking.id } });
      expect(stillConfirmed?.status).toBe('CONFIRMED');
    });

    it('returns 404 when booking does not exist', async () => {
      const res = await request(app)
        .post('/api/bookings/00000000-0000-0000-0000-000000000000/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });
  });
});
