export const categories = ['cinema', 'restaurant', 'spa'] as const;

export type Category = (typeof categories)[number];
export type CategoryFilter = Category | 'all';

export interface Location {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface ParticipantInput {
  name: string;
  locationId: string;
}

export interface Participant extends ParticipantInput {
  id: string;
}

export interface Preferences {
  category: CategoryFilter;
  maxMinutes: number;
  budget: number;
  date: string;
  time: string;
}

export interface SessionInput {
  participants: ParticipantInput[];
  preferences: Preferences;
}

export interface Vote {
  participantId: string;
  activityId: string;
}

export interface Session {
  id: string;
  createdAt: string;
  city: 'Paris';
  participants: Participant[];
  preferences: Preferences;
  votes: Vote[];
}

export interface Activity {
  id: string;
  name: string;
  category: Category;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  price: number;
  durationMinutes: number;
  rating: number;
  tags: string[];
  slots: string[];
  reservationUrl: string;
  color: string;
}

export interface TravelEstimate {
  participantId: string;
  participantName: string;
  minutes: number;
  distanceKm: number;
}

export interface ActivityResult {
  activity: Activity;
  travels: TravelEstimate[];
  maxTravelMinutes: number;
  totalPrice: number;
  nextSlot: string;
  matchScore: number;
  voteCount: number;
}

export interface SessionDetails {
  session: Session;
  results: ActivityResult[];
}
