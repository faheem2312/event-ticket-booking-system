import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

function daysFromNow(days: number, hour = 19): Date {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function main(): Promise<void> {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? 'admin@eventbooking.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@123456';
  const adminHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Event Admin',
      role: Role.ADMIN,
    },
    create: {
      name: 'Event Admin',
      email: adminEmail,
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const demoEmail = 'demo@eventbooking.local';
  const demoHash = await bcrypt.hash('Demo@123456', 10);
  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { name: 'Demo Attendee', role: Role.USER },
    create: {
      name: 'Demo Attendee',
      email: demoEmail,
      passwordHash: demoHash,
      role: Role.USER,
    },
  });

  const sampleEvents = [
    {
      eventCode: 'CONC-2027-01',
      name: 'Midnight Synthwave Live',
      venue: 'Phoenix Arena, Pune',
      category: 'concert',
      eventDate: daysFromNow(7, 20),
      ticketPrice: 1299,
      seatsAvailable: 140,
      imageUrl: '/images/events/concert-synthwave.jpg',
    },
    {
      eventCode: 'CONF-2027-02',
      name: 'Software Craftsmanship Summit',
      venue: 'Convention Center, Ahmedabad',
      category: 'conference',
      eventDate: daysFromNow(14, 10),
      ticketPrice: 2499,
      seatsAvailable: 85,
      imageUrl: '/images/events/conference-craft.jpg',
    },
    {
      eventCode: 'SPRT-2027-03',
      name: 'Premier City Derby Final',
      venue: 'Nehru Outdoor Stadium, Chennai',
      category: 'sports',
      eventDate: daysFromNow(21, 18),
      ticketPrice: 850,
      seatsAvailable: 8,
      imageUrl: '/images/events/sports-football.jpg',
    },
    {
      eventCode: 'THTR-2027-04',
      name: 'The Glass Stage Ensemble',
      venue: 'Royal Opera House, Mumbai',
      category: 'theatre',
      eventDate: daysFromNow(10, 19),
      ticketPrice: 650,
      seatsAvailable: 42,
      imageUrl: '/images/events/theatre-opera.jpg',
    },
    {
      eventCode: 'CONC-2027-05',
      name: 'Acoustic Rooftop Sessions',
      venue: 'Skyline Amphitheatre, Pune',
      category: 'concert',
      eventDate: daysFromNow(5, 21),
      ticketPrice: 999,
      seatsAvailable: 0,
      imageUrl: '/images/events/concert-acoustic.jpg',
    },
    {
      eventCode: 'CONC-2027-06',
      name: 'Neon Echoes Arena Tour',
      venue: 'Jio World Garden, Mumbai',
      category: 'concert',
      eventDate: daysFromNow(8, 20),
      ticketPrice: 1999,
      seatsAvailable: 180,
      imageUrl: '/images/events/concert-arena-tour.jpg',
    },
    {
      eventCode: 'THTR-2027-07',
      name: 'Mumbai Late Night Comedy Gala',
      venue: 'NCPA Tata Theatre, Mumbai',
      category: 'theatre',
      eventDate: daysFromNow(6, 21),
      ticketPrice: 799,
      seatsAvailable: 12,
      imageUrl: '/images/events/theatre-comedy.jpg',
    },
    {
      eventCode: 'CONC-2027-08',
      name: 'Capital Bass & Electronic Fest',
      venue: 'JLN Stadium Grounds, Delhi',
      category: 'concert',
      eventDate: daysFromNow(11, 19),
      ticketPrice: 1499,
      seatsAvailable: 240,
      imageUrl: '/images/events/concert-capital-bass.jpg',
    },
    {
      eventCode: 'CONF-2027-09',
      name: 'India AI & Cloud Conclave',
      venue: 'Bharat Mandapam, Delhi',
      category: 'conference',
      eventDate: daysFromNow(16, 9),
      ticketPrice: 2999,
      seatsAvailable: 95,
      imageUrl: '/images/events/conference-ai.jpg',
    },
    {
      eventCode: 'CONF-2027-10',
      name: 'Bengaluru Full-Stack Forum',
      venue: 'Palace Grounds, Bengaluru',
      category: 'conference',
      eventDate: daysFromNow(12, 10),
      ticketPrice: 2199,
      seatsAvailable: 110,
      imageUrl: '/images/events/conference-bengaluru.jpg',
    },
    {
      eventCode: 'CONC-2027-11',
      name: 'Indie Rock Under The Stars',
      venue: 'Phoenix Courtyard, Bengaluru',
      category: 'concert',
      eventDate: daysFromNow(9, 20),
      ticketPrice: 1199,
      seatsAvailable: 9,
      imageUrl: '/images/events/concert-indie-rock.jpg',
    },
    {
      eventCode: 'SPRT-2027-12',
      name: 'Deccan Pro Kabaddi Clash',
      venue: 'Gachibowli Indoor Stadium, Hyderabad',
      category: 'sports',
      eventDate: daysFromNow(13, 19),
      ticketPrice: 699,
      seatsAvailable: 65,
      imageUrl: '/images/events/sports-kabaddi.jpg',
    },
    {
      eventCode: 'CONC-2027-13',
      name: 'Marina Carnatic Fusion Night',
      venue: 'The Music Academy, Chennai',
      category: 'concert',
      eventDate: daysFromNow(15, 19),
      ticketPrice: 899,
      seatsAvailable: 75,
      imageUrl: '/images/events/concert-carnatic-fusion.jpg',
    },
    {
      eventCode: 'SPRT-2027-14',
      name: 'Eden T20 Floodlight Showdown',
      venue: 'Eden Gardens, Kolkata',
      category: 'sports',
      eventDate: daysFromNow(18, 19),
      ticketPrice: 1250,
      seatsAvailable: 320,
      imageUrl: '/images/events/sports-cricket.jpg',
    },
    {
      eventCode: 'THTR-2027-15',
      name: 'Pink City Heritage Theatre Gala',
      venue: 'Jawahar Kala Kendra, Jaipur',
      category: 'theatre',
      eventDate: daysFromNow(17, 18),
      ticketPrice: 599,
      seatsAvailable: 48,
      imageUrl: '/images/events/theatre-jaipur-heritage.jpg',
    },
    {
      eventCode: 'CONC-2027-16',
      name: 'Backwater Sunset Acoustic Fest',
      venue: 'Bolgatty Palace Grounds, Kochi',
      category: 'concert',
      eventDate: daysFromNow(19, 18),
      ticketPrice: 950,
      seatsAvailable: 55,
      imageUrl: '/images/events/concert-backwater-kochi.jpg',
    },
  ];

  for (const item of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: item.eventCode },
      update: {
        name: item.name,
        venue: item.venue,
        category: item.category,
        ticketPrice: item.ticketPrice,
        imageUrl: item.imageUrl,
      },
      create: item,
    });
  }

  console.log(
    `Seeded admin (${admin.email}), demo user (${demoUser.email}), and ${sampleEvents.length} sample events with artwork.`,
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
