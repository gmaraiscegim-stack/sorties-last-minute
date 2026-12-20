import { describe, expect, it } from 'vitest';
import type { Session } from '../shared/types';
import { distanceInKm, estimateTransitMinutes, getSessionDetails } from '../server/search';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 'test-session',
    createdAt: '2026-01-01T12:00:00.000Z',
    metroId: 'paris',
    city: 'Paris',
    participants: [
      { id: 'alice-id', name: 'Alice', locationId: 'republique' },
      { id: 'bob-id', name: 'Bob', locationId: 'montparnasse' },
    ],
    preferences: {
      category: 'all',
      maxMinutes: 60,
      budget: 200,
      date: '2026-01-02',
      time: '18:00',
    },
    votes: [],
    ...overrides,
  };
}

describe('distance et temps de trajet', () => {
  it('retourne zéro pour deux coordonnées identiques', () => {
    const point = { latitude: 48.8675, longitude: 2.3639 };
    expect(distanceInKm(point, point)).toBe(0);
    expect(estimateTransitMinutes(0)).toBe(4);
  });

  it('estime une distance parisienne cohérente', () => {
    const distance = distanceInKm(
      { latitude: 48.8675, longitude: 2.3639 },
      { latitude: 48.8421, longitude: 2.3219 },
    );
    expect(distance).toBeGreaterThan(3);
    expect(distance).toBeLessThan(5);
    expect(estimateTransitMinutes(distance)).toBeGreaterThan(10);
  });
});

describe('recherche de session', () => {
  it('calcule un trajet pour chaque participant et respecte les contraintes', () => {
    const session = makeSession();
    const { results } = getSessionDetails(session);
    expect(results.length).toBeGreaterThan(0);
    for (const result of results) {
      expect(result.travels).toHaveLength(2);
      expect(result.maxTravelMinutes).toBeLessThanOrEqual(60);
      expect(result.activity.price).toBeLessThanOrEqual(200);
      expect(result.nextSlot >= '18:00').toBe(true);
      expect(result.totalPrice).toBe(result.activity.price * 2);
    }
  });

  it('filtre par catégorie et par budget', () => {
    const session = makeSession({
      preferences: {
        category: 'restaurant',
        maxMinutes: 60,
        budget: 25,
        date: '2026-01-02',
        time: '18:00',
      },
    });
    const { results } = getSessionDetails(session);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result.activity.category === 'restaurant')).toBe(true);
    expect(results.every((result) => result.activity.price <= 25)).toBe(true);
  });

  it('exclut les activités trop éloignées pour au moins un participant', () => {
    const session = makeSession({
      preferences: {
        category: 'all',
        maxMinutes: 5,
        budget: 200,
        date: '2026-01-02',
        time: '18:00',
      },
    });
    const { results } = getSessionDetails(session);
    expect(results.every((result) => result.maxTravelMinutes <= 5)).toBe(true);
  });

  it('remonte les activités ayant reçu le plus de votes', () => {
    const session = makeSession({
      votes: [
        { participantId: 'alice-id', activityId: 'grand-rex' },
        { participantId: 'bob-id', activityId: 'grand-rex' },
      ],
    });
    const { results } = getSessionDetails(session);
    expect(results[0]?.activity.id).toBe('grand-rex');
    expect(results[0]?.voteCount).toBe(2);
  });
});
