import { describe, expect, it } from 'vitest';
import { detectMetroArea, getMetroArea, metroAreas } from '../shared/metros';
import { getLocationsForMetro } from '../shared/locations';
import { activities } from '../server/data';
import { getSessionDetails } from '../server/search';
import type { Session } from '../shared/types';

describe('zones métropolitaines', () => {
  it('expose des zones avec un centre et un rayon configurables', () => {
    expect(metroAreas).toHaveLength(8);
    for (const metro of metroAreas) {
      expect(metro.influenceRadiusKm).toBeGreaterThan(0);
      expect(getLocationsForMetro(metro.id).length).toBeGreaterThan(0);
      expect(activities.some((activity) => activity.metroId === metro.id)).toBe(true);
    }
  });

  it('détecte Paris depuis des coordonnées parisiennes', () => {
    const detection = detectMetroArea({ latitude: 48.8675, longitude: 2.3639 });
    expect(detection?.metro.id).toBe('paris');
    expect(detection?.distanceKm).toBeLessThan(5);
  });

  it('détecte Lyon depuis la Part-Dieu', () => {
    const detection = detectMetroArea({ latitude: 45.7606, longitude: 4.8593 });
    expect(detection?.metro.id).toBe('lyon');
  });

  it('détecte Rouen depuis le centre-ville', () => {
    const detection = detectMetroArea({ latitude: 49.4431, longitude: 1.0993 });
    expect(detection?.metro.id).toBe('rouen');
    expect(detection?.distanceKm).toBeLessThan(0.1);
  });

  it('retourne null hors des zones configurées', () => {
    expect(detectMetroArea({ latitude: 40.7128, longitude: -74.006 })).toBeNull();
  });

  it('respecte le rayon d’influence configuré', () => {
    const metro = getMetroArea('lyon')!;
    const outside = {
      latitude: metro.center.latitude + metro.influenceRadiusKm / 111 + 0.1,
      longitude: metro.center.longitude,
    };
    expect(detectMetroArea(outside)?.metro.id).not.toBe('lyon');
  });
});

describe('recherche multicité et GPS', () => {
  const lyonSession: Session = {
    id: 'lyon-session',
    createdAt: '2026-01-01T12:00:00.000Z',
    metroId: 'lyon',
    participants: [
      { id: 'alice', name: 'Alice', locationId: 'lyon-part-dieu' },
      {
        id: 'bob',
        name: 'Bob',
        locationId: 'gps',
        customLocation: { label: 'Ma position', latitude: 45.757, longitude: 4.8322, accuracy: 20 },
      },
    ],
    preferences: { category: 'all', maxMinutes: 60, budget: 100, date: '2026-01-02', time: '18:00' },
    votes: [],
  };

  it('ne retourne que les activités de la métropole de la session', () => {
    const details = getSessionDetails(lyonSession);
    expect(details.metro.id).toBe('lyon');
    expect(details.results.length).toBeGreaterThan(0);
    expect(details.results.every((result) => result.activity.metroId === 'lyon')).toBe(true);
  });

  it('utilise les coordonnées GPS pour le calcul des trajets', () => {
    const details = getSessionDetails(lyonSession);
    const bobTravel = details.results[0]?.travels.find((travel) => travel.participantId === 'bob');
    expect(bobTravel).toBeDefined();
    expect(bobTravel?.distanceKm).toBeGreaterThanOrEqual(0);
    expect(bobTravel?.minutes).toBeGreaterThan(0);
  });
});
