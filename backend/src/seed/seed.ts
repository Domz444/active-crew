import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Activity } from '../models/Activity';
import { Comment } from '../models/Comment';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/trail-meet';
const DAY = 24 * 60 * 60 * 1000;

function at(offsetMs: number, hours: number, minutes: number): Date {
  const d = new Date(Date.now() + offsetMs);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany({}), Activity.deleteMany({}), Comment.deleteMany({})]);
  console.log('Cleared existing data');

  const passwordHash = await bcrypt.hash('password123', 10);

  const [ansu, kate, leo, priya, sam] = await User.insertMany([
    { email: 'ansu@example.com', passwordHash, name: 'Ansu' },
    { email: 'kate@example.com', passwordHash, name: 'Kate' },
    { email: 'leo@example.com', passwordHash, name: 'Leo' },
    { email: 'priya@example.com', passwordHash, name: 'Priya' },
    { email: 'sam@example.com', passwordHash, name: 'Sam' },
  ]);

  console.log('Users seeded (all passwords: password123)');

  const [, , , , , , , , bootcamp] = await Activity.insertMany([
    {
      sport: 'trail-run',
      title: 'Table Mountain sunrise loop',
      description: 'Constantia Nek up to the contour path and back before work.',
      dateTime: at(DAY, 5, 0),
      location: 'Constantia Nek parking lot',
      city: 'Cape Town',
      paceEffort: 'Easy, conversational pace',
      maxParticipants: 8,
      distanceKm: 12,
      durationMinutes: 90,
      difficulty: 'intermediate',
      equipment: 'Trail shoes, headlamp',
      visibility: 'open',
      lat: -33.9863,
      lng: 18.3794,
      creator: ansu._id,
      participants: [
        { user: kate._id, joinedAt: new Date() },
        { user: sam._id, joinedAt: new Date() },
      ],
    },
    {
      sport: 'trail-run',
      title: 'Jonkershoek climb',
      description: 'Long climb up to the waterfall, moderate technical terrain.',
      dateTime: at(3 * DAY, 6, 30),
      location: 'Jonkershoek Nature Reserve gate',
      city: 'Stellenbosch',
      paceEffort: 'Moderate, some hiking on the steep sections',
      distanceKm: 18,
      durationMinutes: 150,
      difficulty: 'advanced',
      equipment: 'Trail shoes, hydration vest',
      visibility: 'open',
      lat: -33.9836,
      lng: 18.9159,
      creator: sam._id,
      participants: [],
    },
    {
      sport: 'road-run',
      title: 'Sea Point prom tempo session',
      description: 'Intervals along the promenade, meet at the amphitheatre.',
      dateTime: at(2 * DAY, 18, 0),
      location: 'Sea Point Promenade amphitheatre',
      city: 'Cape Town',
      paceEffort: 'Tempo, ~4:30/km',
      maxParticipants: 15,
      distanceKm: 8,
      durationMinutes: 45,
      difficulty: 'intermediate',
      visibility: 'open',
      lat: -33.9186,
      lng: 18.3849,
      creator: priya._id,
      participants: [{ user: ansu._id, joinedAt: new Date() }],
    },
    {
      sport: 'cycling',
      title: "Chapman's Peak social ride",
      description: 'Easy coastal loop, regroup at the viewpoints.',
      dateTime: at(4 * DAY, 6, 0),
      location: 'Hout Bay harbour',
      city: 'Cape Town',
      paceEffort: 'Social pace, no one gets dropped',
      distanceKm: 35,
      durationMinutes: 120,
      difficulty: 'beginner',
      equipment: 'Road bike, helmet',
      visibility: 'open',
      lat: -34.0491,
      lng: 18.3474,
      creator: kate._id,
      participants: [{ user: leo._id, joinedAt: new Date() }],
    },
    {
      sport: 'swim',
      title: 'Newlands pool squad swim',
      description: 'Structured set, lane swimming, all levels welcome.',
      dateTime: at(5 * DAY, 17, 30),
      location: 'Newlands Swimming Pool',
      city: 'Cape Town',
      paceEffort: 'Easy technique-focused set',
      maxParticipants: 6,
      distanceKm: 2,
      durationMinutes: 60,
      difficulty: 'intermediate',
      equipment: 'Swim cap, goggles',
      price: 50,
      visibility: 'women-only',
      lat: -33.9736,
      lng: 18.4572,
      creator: leo._id,
      participants: [
        { user: ansu._id, joinedAt: new Date() },
        { user: kate._id, joinedAt: new Date() },
        { user: priya._id, joinedAt: new Date() },
        { user: sam._id, joinedAt: new Date() },
      ],
    },
    {
      sport: 'cycling',
      title: 'Franschhoek Pass hill reps',
      description: 'Race-pace climb repeats up the pass.',
      dateTime: at(6 * DAY, 7, 0),
      location: 'Franschhoek Pass base',
      city: 'Paarl',
      paceEffort: 'Hard, race pace',
      distanceKm: 24,
      durationMinutes: 90,
      difficulty: 'advanced',
      equipment: 'Road bike, helmet, spare tube',
      visibility: 'open',
      lat: -33.8894,
      lng: 19.1244,
      creator: sam._id,
      participants: [],
    },
    {
      sport: 'workout',
      title: 'Brick session: ride + run',
      description: '40km ride straight into a 10km run, triathlon-prep specific.',
      dateTime: at(7 * DAY, 6, 0),
      location: 'Coetzenburg athletics track',
      city: 'Stellenbosch',
      paceEffort: 'Race simulation effort',
      durationMinutes: 100,
      difficulty: 'advanced',
      equipment: 'Bike + running shoes',
      visibility: 'private',
      lat: -33.9391,
      lng: 18.8672,
      creator: priya._id,
      participants: [{ user: leo._id, joinedAt: new Date() }],
    },
    {
      sport: 'hike',
      title: "Lion's Head full moon hike",
      description: 'Easy hike up for sunset and moonrise, headlamps for the way down.',
      dateTime: at(8 * DAY, 18, 0),
      location: "Lion's Head parking area",
      city: 'Cape Town',
      paceEffort: 'Easy, social pace',
      maxParticipants: 12,
      distanceKm: 5,
      durationMinutes: 120,
      difficulty: 'beginner',
      equipment: 'Headlamp, warm layer',
      visibility: 'open',
      lat: -33.9352,
      lng: 18.3893,
      creator: kate._id,
      participants: [],
    },
    {
      sport: 'workout',
      title: 'Beach bootcamp circuit',
      description: 'Sand sprints, bodyweight circuits, and a cool-down swim.',
      dateTime: at(4 * DAY, 13, 0),
      location: 'Camps Bay beach',
      city: 'Cape Town',
      paceEffort: 'High intensity, scalable',
      maxParticipants: 3,
      durationMinutes: 45,
      difficulty: 'beginner',
      equipment: 'Mat, water bottle',
      price: 30,
      visibility: 'open',
      lat: -33.95,
      lng: 18.3775,
      creator: sam._id,
      participants: [
        { user: ansu._id, joinedAt: new Date() },
        { user: kate._id, joinedAt: new Date() },
        { user: leo._id, joinedAt: new Date() },
      ],
    },
  ]);

  console.log('Activities seeded');

  await Comment.insertMany([
    { activity: bootcamp._id, author: kate._id, text: 'Count me in for this one!' },
  ]);

  console.log('Comments seeded');
  console.log('\nSeed complete!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
