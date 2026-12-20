export const categories = ['cinema', 'restaurant', 'spa'] as const;

export type Category = (typeof categories)[number];
export type CategoryFilter = Category | 'all';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Location extends Coordinates {
  id: string;
  name: string;
  address: string;
  metroId: string;
}

export interface CustomLocation extends Coordinates {
  label: string;
  accuracy?: number;
}

export interface ParticipantInput {
  name: string;
  locationId: string;
  customLocation?: CustomLocation;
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
  metroId?: string;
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
  metroId?: string;
  city?: string;
  participants: Participant[];
  preferences: Preferences;
  votes: Vote[];
}

export interface NormalizedSession extends Session {
  metroId: string;
  city: string;
}

export interface MetroArea {
  id: string;
  name: string;
  shortName: string;
  center: Coordinates;
  influenceRadiusKm: number;
}

export interface Activity extends Coordinates {
  id: string;
  metroId: string;
  name: string;
  category: Category;
  description: string;
  address: string;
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
  session: NormalizedSession;
  results: ActivityResult[];
  metro: MetroArea;
}
