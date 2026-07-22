export type Sport = 'trail-run' | 'road-run' | 'cycling' | 'swim' | 'hike' | 'workout';

export const SPORTS: { value: Sport; label: string; icon: string }[] = [
  { value: 'trail-run', label: 'Trail run', icon: '🏃' },
  { value: 'road-run', label: 'Road run', icon: '🏃' },
  { value: 'cycling', label: 'Cycling', icon: '🚴' },
  { value: 'swim', label: 'Swim', icon: '🏊' },
  { value: 'hike', label: 'Hike', icon: '🥾' },
  { value: 'workout', label: 'Workout', icon: '🏋️' },
];

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export type Visibility = 'open' | 'women-only' | 'private';

export const VISIBILITIES: { value: Visibility; label: string }[] = [
  { value: 'open', label: 'Open to all' },
  { value: 'women-only', label: 'Women-only' },
  { value: 'private', label: 'Private' },
];

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ActivityCreator {
  _id: string;
  name: string;
  bio?: string;
  homeCity?: string;
}

export interface ActivitySummary {
  _id: string;
  sport: Sport;
  title: string;
  description: string;
  dateTime: string;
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
  creator: ActivityCreator;
  participantCount: number;
  spotsLeft: number | null;
  waitlistCount: number;
  joined: boolean;
  waitlisted: boolean;
}

export interface Participant {
  user: { _id: string; name: string };
  joinedAt: string;
}

export interface ActivityDetail
  extends Omit<ActivitySummary, 'participantCount' | 'spotsLeft' | 'waitlistCount' | 'joined' | 'waitlisted'> {
  participants: Participant[];
  waitlist: Participant[];
}

export interface ActivityFilters {
  sport?: Sport;
  city?: string;
  date?: string;
  difficulty?: Difficulty;
  timeOfDay?: 'morning' | 'afternoon' | 'evening';
  spacesAvailable?: boolean;
  freePaid?: 'free' | 'paid';
  visibility?: Visibility;
}

export interface CreateActivityPayload {
  sport: Sport;
  title: string;
  description?: string;
  dateTime: string;
  location: string;
  city: string;
  paceEffort?: string;
  maxParticipants?: number;
  distanceKm?: number;
  durationMinutes?: number;
  difficulty?: Difficulty;
  equipment?: string;
  price?: number;
  visibility?: Visibility;
  lat?: number;
  lng?: number;
}

export interface Comment {
  _id: string;
  text: string;
  author: { _id: string; name: string };
  createdAt: string;
}

export interface CreateCommentPayload {
  text: string;
}
