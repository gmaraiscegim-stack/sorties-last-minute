import { distanceInKm } from './geo';
import type { Coordinates, MetroArea } from './types';

export const metroAreas: MetroArea[] = [
  { id: 'paris', name: 'Paris & Île-de-France', shortName: 'Paris', center: { latitude: 48.8566, longitude: 2.3522 }, influenceRadiusKm: 45 },
  { id: 'lyon', name: 'Lyon & sa métropole', shortName: 'Lyon', center: { latitude: 45.764, longitude: 4.8357 }, influenceRadiusKm: 35 },
  { id: 'marseille', name: 'Marseille & Aix-Marseille', shortName: 'Marseille', center: { latitude: 43.2965, longitude: 5.3698 }, influenceRadiusKm: 45 },
  { id: 'toulouse', name: 'Toulouse & sa métropole', shortName: 'Toulouse', center: { latitude: 43.6047, longitude: 1.4442 }, influenceRadiusKm: 30 },
  { id: 'bordeaux', name: 'Bordeaux & sa métropole', shortName: 'Bordeaux', center: { latitude: 44.8378, longitude: -0.5792 }, influenceRadiusKm: 35 },
  { id: 'lille', name: 'Lille & métropole européenne', shortName: 'Lille', center: { latitude: 50.6292, longitude: 3.0573 }, influenceRadiusKm: 35 },
  { id: 'nantes', name: 'Nantes & sa métropole', shortName: 'Nantes', center: { latitude: 47.2184, longitude: -1.5536 }, influenceRadiusKm: 30 },
  { id: 'rouen', name: 'Rouen & sa métropole', shortName: 'Rouen', center: { latitude: 49.4431, longitude: 1.0993 }, influenceRadiusKm: 30 },
];

export interface MetroDetection {
  metro: MetroArea;
  distanceKm: number;
}

export function getMetroArea(metroId: string): MetroArea | undefined {
  return metroAreas.find((metro) => metro.id === metroId);
}

export function normalizeMetroId(metroId?: string): string {
  return metroId || 'paris';
}

export function detectMetroArea(coordinates: Coordinates): MetroDetection | null {
  const matches = metroAreas
    .map((metro) => ({ metro, distanceKm: distanceInKm(coordinates, metro.center) }))
    .filter((match) => match.distanceKm <= match.metro.influenceRadiusKm)
    .sort((left, right) => left.distanceKm - right.distanceKm);
  return matches[0] ?? null;
}
