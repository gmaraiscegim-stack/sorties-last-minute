import { locations } from '../shared/locations';
import type { Activity, ActivityResult, Session, TravelEstimate } from '../shared/types';
import { activities } from './data';

interface Coordinates {
  latitude: number;
  longitude: number;
}

export function distanceInKm(from: Coordinates, to: Coordinates): number {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(haversine));
}

export function estimateTransitMinutes(distanceKm: number): number {
  return Math.max(3, Math.round(4 + distanceKm * 3.2));
}

function nextSlot(activity: Activity, requestedTime: string): string | undefined {
  return activity.slots.find((slot) => slot >= requestedTime);
}

function scoreResult(result: Omit<ActivityResult, 'matchScore' | 'voteCount'>, budget: number, rating: number): number {
  const averageMinutes = result.travels.reduce((total, travel) => total + travel.minutes, 0) / result.travels.length;
  const budgetRatio = result.activity.price / budget;
  return Math.max(0, Math.min(100, Math.round(
    100 - averageMinutes * 1.4 - result.maxTravelMinutes * 0.35 - budgetRatio * 12 + rating,
  )));
}

export function getSessionDetails(session: Session): { session: Session; results: ActivityResult[] } {
  const results: ActivityResult[] = [];

  for (const activity of activities) {
    if (session.preferences.category !== 'all' && activity.category !== session.preferences.category) {
      continue;
    }
    if (activity.price > session.preferences.budget) {
      continue;
    }
    const slot = nextSlot(activity, session.preferences.time);
    if (!slot) {
      continue;
    }

    const travels: TravelEstimate[] = session.participants.map((participant) => {
      const location = locations.find((item) => item.id === participant.locationId);
      if (!location) {
        throw new Error(`Lieu inconnu : ${participant.locationId}`);
      }
      const distanceKm = distanceInKm(location, activity);
      return {
        participantId: participant.id,
        participantName: participant.name,
        minutes: estimateTransitMinutes(distanceKm),
        distanceKm: Math.round(distanceKm * 10) / 10,
      };
    });
    const maxTravelMinutes = Math.max(...travels.map((travel) => travel.minutes));
    if (maxTravelMinutes > session.preferences.maxMinutes) {
      continue;
    }

    const baseResult = {
      activity,
      travels,
      maxTravelMinutes,
      totalPrice: activity.price * session.participants.length,
      nextSlot: slot,
    };
    results.push({
      ...baseResult,
      matchScore: scoreResult(baseResult, session.preferences.budget, activity.rating),
      voteCount: session.votes.filter((vote) => vote.activityId === activity.id).length,
    });
  }

  results.sort((left, right) => right.voteCount - left.voteCount
    || right.matchScore - left.matchScore
    || left.maxTravelMinutes - right.maxTravelMinutes);
  return { session, results };
}
