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
    },
    {
      eventCode: 'CONF-2027-02',
      name: 'Software Craftsmanship Summit',
      venue: 'Convention Center, Ahmedabad',
      category: 'conference',
      eventDate: daysFromNow(14, 10),
      ticketPrice: 2499,
      seatsAvailable: 85,
    },
    {
      eventCode: 'SPRT-2027-03',
      name: 'Premier City Derby Final',
      venue: 'National Turf Stadium',
      category: 'sports',
      eventDate: daysFromNow(21, 18),
      ticketPrice: 850,
      seatsAvailable: 8,
    },
    {
      eventCode: 'THTR-2027-04',
      name: 'The Glass Stage Ensemble',
      venue: 'Royal Opera Playhouse',
      category: 'theatre',
      eventDate: daysFromNow(10, 19),
      ticketPrice: 650,
      seatsAvailable: 42,
    },
    {
      eventCode: 'CONC-2027-05',
      name: 'Acoustic Rooftop Sessions',
      venue: 'Skyline Amphitheatre',
      category: 'concert',
      eventDate: daysFromNow(5, 21),
      ticketPrice: 999,
      seatsAvailable: 0,
    },
  ];

  for (const item of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: item.eventCode },
      update: {},
      create: item,
    });
  }

  console.log(`Seeded admin (${admin.email}), demo user (${demoUser.email}), and ${sampleEvents.length} sample events.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
