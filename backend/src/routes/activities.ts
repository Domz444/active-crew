import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { Activity, SPORTS, DIFFICULTIES, VISIBILITIES, Difficulty, Visibility } from '../models/Activity';
import { requireAuth, optionalAuth, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

function timeOfDayOf(date: Date): 'morning' | 'afternoon' | 'evening' {
  const hour = date.getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

router.get('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  const { sport, city, from, date, difficulty, timeOfDay, spacesAvailable, freePaid, visibility } = req.query as {
    sport?: string;
    city?: string;
    from?: string;
    date?: string;
    difficulty?: string;
    timeOfDay?: string;
    spacesAvailable?: string;
    freePaid?: string;
    visibility?: string;
  };

  const filter: Record<string, unknown> = {
    dateTime: { $gte: from ? new Date(from) : new Date() },
  };
  if (date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    filter.dateTime = { $gte: dayStart, $lt: dayEnd };
  }
  if (sport && (SPORTS as readonly string[]).includes(sport)) {
    filter.sport = sport;
  }
  if (city) {
    filter.city = new RegExp(city.trim(), 'i');
  }

  let activities = await Activity.find(filter)
    .sort({ dateTime: 1 })
    .populate('creator', 'name')
    .lean();

  let mapped = activities.map(a => ({
    ...a,
    participantCount: a.participants.length,
    spotsLeft: a.maxParticipants ? a.maxParticipants - a.participants.length : null,
    waitlistCount: a.waitlist.length,
    joined: !!req.userId && a.participants.some(p => p.user.toString() === req.userId),
    waitlisted: !!req.userId && a.waitlist.some(p => p.user.toString() === req.userId),
    participants: undefined,
    waitlist: undefined,
  }));

  if (difficulty && (DIFFICULTIES as readonly string[]).includes(difficulty)) {
    mapped = mapped.filter(a => a.difficulty === (difficulty as Difficulty));
  }
  if (timeOfDay && ['morning', 'afternoon', 'evening'].includes(timeOfDay)) {
    mapped = mapped.filter(a => timeOfDayOf(new Date(a.dateTime)) === timeOfDay);
  }
  if (spacesAvailable === 'true') {
    mapped = mapped.filter(a => a.spotsLeft === null || a.spotsLeft > 0);
  }
  if (freePaid === 'free') {
    mapped = mapped.filter(a => !a.price);
  } else if (freePaid === 'paid') {
    mapped = mapped.filter(a => !!a.price);
  }
  if (visibility && (VISIBILITIES as readonly string[]).includes(visibility)) {
    mapped = mapped.filter(a => a.visibility === (visibility as Visibility));
  }

  res.json(mapped);
});

router.get('/:id', async (req, res: Response) => {
  const activity = await Activity.findById(req.params.id)
    .populate('creator', 'name bio homeCity')
    .populate('participants.user', 'name')
    .populate('waitlist.user', 'name');

  if (!activity) {
    res.status(404).json({ message: 'Activity not found' });
    return;
  }

  res.json(activity);
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const {
      sport, title, description, dateTime, location, city, paceEffort, maxParticipants,
      distanceKm, durationMinutes, difficulty, equipment, price, visibility, lat, lng,
    } = req.body;

    if (!sport || !title || !dateTime || !location || !city) {
      res.status(400).json({ message: 'sport, title, dateTime, location, and city are required' });
      return;
    }
    if (!(SPORTS as readonly string[]).includes(sport)) {
      res.status(400).json({ message: 'Invalid sport' });
      return;
    }
    if (difficulty && !(DIFFICULTIES as readonly string[]).includes(difficulty)) {
      res.status(400).json({ message: 'Invalid difficulty' });
      return;
    }
    if (visibility && !(VISIBILITIES as readonly string[]).includes(visibility)) {
      res.status(400).json({ message: 'Invalid visibility' });
      return;
    }

    const activity = await Activity.create({
      sport,
      title,
      description: description || '',
      dateTime: new Date(dateTime),
      location,
      city,
      paceEffort: paceEffort || '',
      maxParticipants: maxParticipants || undefined,
      distanceKm: distanceKm || undefined,
      durationMinutes: durationMinutes || undefined,
      difficulty: difficulty || undefined,
      equipment: equipment || '',
      price: price || undefined,
      visibility: visibility || 'open',
      lat: lat ?? undefined,
      lng: lng ?? undefined,
      creator: req.userId,
      participants: [],
      waitlist: [],
    });

    res.status(201).json(activity);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create activity' });
  }
});

router.post('/:id/join', requireAuth, async (req: AuthRequest, res: Response) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    res.status(404).json({ message: 'Activity not found' });
    return;
  }

  if (activity.creator.toString() === req.userId) {
    res.status(400).json({ message: "You created this activity" });
    return;
  }

  if (activity.participants.some(p => p.user.toString() === req.userId)) {
    res.status(409).json({ message: 'Already joined' });
    return;
  }
  if (activity.waitlist.some(p => p.user.toString() === req.userId)) {
    res.status(409).json({ message: 'Already on the waitlist' });
    return;
  }

  const isFull = !!activity.maxParticipants && activity.participants.length >= activity.maxParticipants;
  const entry = { user: new Types.ObjectId(req.userId), joinedAt: new Date() };
  if (isFull) {
    activity.waitlist.push(entry);
  } else {
    activity.participants.push(entry);
  }
  await activity.save();

  res.json({
    participantCount: activity.participants.length,
    waitlistCount: activity.waitlist.length,
    waitlisted: isFull,
  });
});

router.post('/:id/leave', requireAuth, async (req: AuthRequest, res: Response) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    res.status(404).json({ message: 'Activity not found' });
    return;
  }

  activity.participants = activity.participants.filter(p => p.user.toString() !== req.userId);
  activity.waitlist = activity.waitlist.filter(p => p.user.toString() !== req.userId);
  await activity.save();

  res.json({ participantCount: activity.participants.length, waitlistCount: activity.waitlist.length });
});

export default router;
