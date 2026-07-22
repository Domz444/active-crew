import { Schema, model, Document, Types } from 'mongoose';

export const SPORTS = ['trail-run', 'road-run', 'cycling', 'swim', 'hike', 'workout'] as const;
export type Sport = (typeof SPORTS)[number];

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const VISIBILITIES = ['open', 'women-only', 'private'] as const;
export type Visibility = (typeof VISIBILITIES)[number];

export interface IParticipant {
  user: Types.ObjectId;
  joinedAt: Date;
}

export interface IActivity extends Document {
  sport: Sport;
  title: string;
  description: string;
  dateTime: Date;
  location: string;
  city: string;
  paceEffort: string;
  maxParticipants?: number;
  distanceKm?: number;
  durationMinutes?: number;
  difficulty?: Difficulty;
  equipment?: string;
  price?: number;
  visibility: Visibility;
  lat?: number;
  lng?: number;
  creator: Types.ObjectId;
  participants: IParticipant[];
  waitlist: IParticipant[];
}

const ParticipantSchema = new Schema<IParticipant>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ActivitySchema = new Schema<IActivity>(
  {
    sport: { type: String, enum: SPORTS, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dateTime: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    paceEffort: { type: String, default: '' },
    maxParticipants: { type: Number },
    distanceKm: { type: Number },
    durationMinutes: { type: Number },
    difficulty: { type: String, enum: DIFFICULTIES },
    equipment: { type: String, default: '' },
    price: { type: Number },
    visibility: { type: String, enum: VISIBILITIES, required: true, default: 'open' },
    lat: { type: Number },
    lng: { type: Number },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: { type: [ParticipantSchema], default: [] },
    waitlist: { type: [ParticipantSchema], default: [] },
  },
  { timestamps: true }
);

ActivitySchema.index({ sport: 1, city: 1, dateTime: 1 });

export const Activity = model<IActivity>('Activity', ActivitySchema);
