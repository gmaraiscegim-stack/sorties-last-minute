import { distanceInKm } from '../shared/geo';
import { locations } from '../shared/locations';
import { getMetroArea, normalizeMetroId } from '../shared/metros';
import type { Activity, ActivityResult, NormalizedSession, Session, SessionDetails, TravelEstimate } from '../shared/types';
import { activities } from './data';

export { distanceInKm } from '../shared/geo';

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

export function getSessionDetails(session: Session): SessionDetails {
  const metroId = normalizeMetroId(session.metroId);
  const metro = getMetroArea(metroId);
  if (!metro) {
    throw new Error(`Zone métropolitaine inconnue : ${metroId}`);
  }
  const normalizedSession: NormalizedSession = {
    ...session,
    metroId,
    city: session.city ?? metro.shortName,
  };
  const results: ActivityResult[] = [];

  for (const activity of activities) {
    if (activity.metroId !== metroId) {
      continue;
    }
    if (normalizedSession.preferences.category !== 'all' && activity.category !== normalizedSession.preferences.category) {
      continue;
    }
    if (activity.price > normalizedSession.preferences.budget) {
      continue;
    }
    const slot = nextSlot(activity, normalizedSession.preferences.time);
    if (!slot) {
      continue;
    }

    const travels: TravelEstimate[] = normalizedSession.participants.map((participant) => {
      const location = participant.customLocation ?? locations.find((item) => item.id === participant.locationId);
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
    if (maxTravelMinutes > normalizedSession.preferences.maxMinutes) {
      continue;
    }

    const baseResult = {
      activity,
      travels,
      maxTravelMinutes,
      totalPrice: activity.price * normalizedSession.participants.length,
      nextSlot: slot,
    };
    results.push({
      ...baseResult,
      matchScore: scoreResult(baseResult, normalizedSession.preferences.budget, activity.rating),
      voteCount: normalizedSession.votes.filter((vote) => vote.activityId === activity.id).length,
    });
  }

  results.sort((left, right) => right.voteCount - left.voteCount
    || right.matchScore - left.matchScore
    || left.maxTravelMinutes - right.maxTravelMinutes);
  return { session: normalizedSession, results, metro };
}
