import { Role } from '@prisma/client';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { createTestUserWithToken, resetDatabase } from './helpers/testAuth';

describe('Events API (/api/events)', () => {
  let adminToken: string;
  let userToken: string;

  const futureDate = (daysFromNow: number): string =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo: number): string =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    await resetDatabase();
    ({ token: adminToken } = await createTestUserWithToken({
      email: 'admin@example.com',
      role: Role.ADMIN,
    }));
    ({ token: userToken } = await createTestUserWithToken({
      email: 'user@example.com',
      role: Role.USER,
    }));
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/events', () => {
    it('allows an admin to create a new event and returns 201', async () => {
      const payload = {
        eventCode: 'CONF-2027-01',
        name: 'Craftsmanship Summit',
        venue: 'Pune Convention Center',
        category: 'conference',
        eventDate: futureDate(15),
        ticketPrice: 149.5,
        seatsAvailable: 200,
        imageUrl: '/images/events/conference-craft.jpg',
      };

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.event).toMatchObject({
        id: expect.any(String),
        eventCode: 'CONF-2027-01',
        name: 'Craftsmanship Summit',
        venue: 'Pune Convention Center',
        category: 'conference',
        ticketPrice: 149.5,
        seatsAvailable: 200,
        imageUrl: '/images/events/conference-craft.jpg',
      });
    });

    it('rejects invalid imageUrl values with 400', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-IMG-01',
          name: 'Bad Image Event',
          venue: 'Main Hall, Pune',
          category: 'concert',
          eventDate: futureDate(10),
          ticketPrice: 50,
          seatsAvailable: 20,
          imageUrl: 'not-a-valid-url',
        });

      expect(response.status).toBe(400);
    });

    it('rejects duplicate event codes with 409', async () => {
      const baseEvent = {
        eventCode: 'ROCK-001',
        name: 'Rock Night',
        venue: 'Main Arena',
        category: 'concert',
        eventDate: futureDate(10),
        ticketPrice: 75,
        seatsAvailable: 100,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(baseEvent);

      const duplicate = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...baseEvent, name: 'Different Name' });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error).toMatch(/event code/i);
    });

    it('forbids non-admin users from creating events (403)', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'USER-TRY-1',
          name: 'Unauthorized Event',
          venue: 'Nowhere',
          category: 'concert',
          eventDate: futureDate(5),
          ticketPrice: 20,
          seatsAvailable: 10,
        });

      expect(response.status).toBe(403);
    });

    it('returns 401 when unauthenticated', async () => {
      const response = await request(app).post('/api/events').send({});
      expect(response.status).toBe(401);
    });

    it('rejects invalid event fields with 400', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: '',
          name: 'Bad Event',
          venue: 'Hall A',
          category: 'sports',
          eventDate: 'not-a-date',
          ticketPrice: -10,
          seatsAvailable: -5,
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events ordered chronologically for authenticated users', async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'PAST-01',
            name: 'Past Show',
            venue: 'Old Hall',
            category: 'theatre',
            eventDate: new Date(pastDate(3)),
            ticketPrice: 30,
            seatsAvailable: 50,
          },
          {
            eventCode: 'UP-02',
            name: 'Later Concert',
            venue: 'Stadium',
            category: 'concert',
            eventDate: new Date(futureDate(20)),
            ticketPrice: 80,
            seatsAvailable: 120,
          },
          {
            eventCode: 'UP-01',
            name: 'Sooner Match',
            venue: 'Arena',
            category: 'sports',
            eventDate: new Date(futureDate(5)),
            ticketPrice: 45,
            seatsAvailable: 60,
          },
        ],
      });

      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(2);
      expect(response.body.events[0].eventCode).toBe('UP-01');
      expect(response.body.events[1].eventCode).toBe('UP-02');
    });

    it('returns 401 without token', async () => {
      const response = await request(app).get('/api/events');
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SRCH-1',
            name: 'Indie Jazz Night',
            venue: 'Blue Note Club',
            category: 'concert',
            eventDate: new Date(futureDate(5)),
            ticketPrice: 50,
            seatsAvailable: 40,
          },
          {
            eventCode: 'SRCH-2',
            name: 'TypeScript Conf',
            venue: 'Tech Park Auditorium',
            category: 'conference',
            eventDate: new Date(futureDate(15)),
            ticketPrice: 200,
            seatsAvailable: 150,
          },
          {
            eventCode: 'SRCH-3',
            name: 'City Derby Finals',
            venue: 'National Stadium',
            category: 'sports',
            eventDate: new Date(futureDate(30)),
            ticketPrice: 100,
            seatsAvailable: 500,
          },
        ],
      });
    });

    it('filters by name, venue, and category case-insensitively', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=auditorium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('SRCH-2');

      const byCategory = await request(app)
        .get('/api/events/search?category=SPORTS')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('SRCH-3');
    });

    it('filters by price range and date range', async () => {
      const byPrice = await request(app)
        .get('/api/events/search?minPrice=60&maxPrice=150')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe('SRCH-3');

      const start = futureDate(10);
      const end = futureDate(20);
      const byDate = await request(app)
        .get(`/api/events/search?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].eventCode).toBe('SRCH-2');
    });

    it('rejects invalid price or date ranges with 400', async () => {
      const badPrice = await request(app)
        .get('/api/events/search?minPrice=200&maxPrice=50')
        .set('Authorization', `Bearer ${userToken}`);
      expect(badPrice.status).toBe(400);

      const badDate = await request(app)
        .get('/api/events/search?startDate=invalid-date')
        .set('Authorization', `Bearer ${userToken}`);
      expect(badDate.status).toBe(400);
    });

    it('supports filtering by city and venue together', async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'CITY-1',
            name: 'Opera Gala',
            venue: 'Royal Opera House, Mumbai',
            category: 'theatre',
            eventDate: new Date(futureDate(6)),
            ticketPrice: 90,
            seatsAvailable: 40,
          },
          {
            eventCode: 'CITY-2',
            name: 'Garden Gig',
            venue: 'Jio World Garden, Mumbai',
            category: 'concert',
            eventDate: new Date(futureDate(7)),
            ticketPrice: 120,
            seatsAvailable: 80,
          },
        ],
      });

      const res = await request(app)
        .get('/api/events/search?city=Mumbai&venue=Opera')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('CITY-1');

      const mismatch = await request(app)
        .get('/api/events/search?city=Delhi&venue=Opera')
        .set('Authorization', `Bearer ${userToken}`);
      expect(mismatch.status).toBe(200);
      expect(mismatch.body.events).toHaveLength(0);
    });
  });

  describe('GET /api/events/suggestions', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SUG-1',
            name: 'Synth Night',
            venue: 'Phoenix Arena, Pune',
            category: 'concert',
            eventDate: new Date(futureDate(5)),
            ticketPrice: 100,
            seatsAvailable: 50,
          },
          {
            eventCode: 'SUG-2',
            name: 'Indie Night',
            venue: 'Phoenix Courtyard, Bengaluru',
            category: 'concert',
            eventDate: new Date(futureDate(7)),
            ticketPrice: 110,
            seatsAvailable: 30,
          },
          {
            eventCode: 'SUG-3',
            name: 'Opera Night',
            venue: 'Royal Opera House, Mumbai',
            category: 'theatre',
            eventDate: new Date(futureDate(9)),
            ticketPrice: 150,
            seatsAvailable: 60,
          },
        ],
      });
    });

    it('requires authentication (401)', async () => {
      const res = await request(app).get('/api/events/suggestions?q=mum');
      expect(res.status).toBe(401);
    });

    it('returns matching city and venue suggestions from typed prefix/substring', async () => {
      const cityMatch = await request(app)
        .get('/api/events/suggestions?q=mu')
        .set('Authorization', `Bearer ${userToken}`);

      expect(cityMatch.status).toBe(200);
      expect(cityMatch.body.cities).toEqual(['Mumbai']);
      expect(cityMatch.body.venues).toEqual(['Royal Opera House, Mumbai']);

      const venueMatch = await request(app)
        .get('/api/events/suggestions?q=phoe')
        .set('Authorization', `Bearer ${userToken}`);

      expect(venueMatch.status).toBe(200);
      expect(venueMatch.body.venues).toEqual([
        'Phoenix Arena, Pune',
        'Phoenix Courtyard, Bengaluru',
      ]);
    });

    it('scopes venue suggestions to the selected city', async () => {
      const res = await request(app)
        .get('/api/events/suggestions?city=Bengaluru&q=phoe')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.venues).toEqual(['Phoenix Courtyard, Bengaluru']);
    });

    it('returns matching event name suggestions scoped cleanly by query and city', async () => {
      const byQuery = await request(app)
        .get('/api/events/suggestions?q=night')
        .set('Authorization', `Bearer ${userToken}`);

      expect(byQuery.status).toBe(200);
      expect(byQuery.body.events).toEqual(['Indie Night', 'Opera Night', 'Synth Night']);

      const byCity = await request(app)
        .get('/api/events/suggestions?city=Mumbai&q=night')
        .set('Authorization', `Bearer ${userToken}`);

      expect(byCity.status).toBe(200);
      expect(byCity.body.events).toEqual(['Opera Night']);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows admin to update an event and keep its own eventCode', async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'EDIT-01',
          name: 'Original Name',
          venue: 'Hall 1',
          category: 'theatre',
          eventDate: new Date(futureDate(10)),
          ticketPrice: 40,
          seatsAvailable: 80,
        },
      });

      const response = await request(app)
        .put(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EDIT-01',
          name: 'Updated Play Name',
          ticketPrice: 55,
        });

      expect(response.status).toBe(200);
      expect(response.body.event).toMatchObject({
        id: created.id,
        eventCode: 'EDIT-01',
        name: 'Updated Play Name',
        ticketPrice: 55,
      });
    });

    it('rejects updating eventCode to a code already used by another event (409)', async () => {
      await prisma.event.create({
        data: {
          eventCode: 'EXISTING-01',
          name: 'Event One',
          venue: 'Venue A',
          category: 'concert',
          eventDate: new Date(futureDate(10)),
          ticketPrice: 30,
          seatsAvailable: 20,
        },
      });

      const second = await prisma.event.create({
        data: {
          eventCode: 'SECOND-02',
          name: 'Event Two',
          venue: 'Venue B',
          category: 'concert',
          eventDate: new Date(futureDate(12)),
          ticketPrice: 35,
          seatsAvailable: 25,
        },
      });

      const response = await request(app)
        .put(`/api/events/${second.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EXISTING-01' });

      expect(response.status).toBe(409);
      expect(response.body.error).toMatch(/event code/i);
    });

    it('returns 403 for non-admin and 404 for unknown event', async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'GUARD-01',
          name: 'Guarded Event',
          venue: 'Venue',
          category: 'concert',
          eventDate: new Date(futureDate(5)),
          ticketPrice: 25,
          seatsAvailable: 30,
        },
      });

      const forbidden = await request(app)
        .put(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });
      expect(forbidden.status).toBe(403);

      const notFound = await request(app)
        .put('/api/events/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost' });
      expect(notFound.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows admin to delete an event and rejects non-admin/missing events', async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'DEL-01',
          name: 'Disposable Event',
          venue: 'Hall Z',
          category: 'conference',
          eventDate: new Date(futureDate(7)),
          ticketPrice: 15,
          seatsAvailable: 10,
        },
      });

      const forbidden = await request(app)
        .delete(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const deleted = await request(app)
        .delete(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleted.status).toBe(200);

      const missing = await request(app)
        .delete(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(missing.status).toBe(404);
    });
  });
});
