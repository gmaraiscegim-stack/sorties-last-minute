import type { Activity } from '../shared/types';

const cinemaSlots = ['17:30', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];
const restaurantSlots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
const spaSlots = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:00'];

const metroSeeds = [
  { id: 'lyon', city: 'Lyon', latitude: 45.764, longitude: 4.8357 },
  { id: 'marseille', city: 'Marseille', latitude: 43.2965, longitude: 5.3698 },
  { id: 'toulouse', city: 'Toulouse', latitude: 43.6047, longitude: 1.4442 },
  { id: 'bordeaux', city: 'Bordeaux', latitude: 44.8378, longitude: -0.5792 },
  { id: 'lille', city: 'Lille', latitude: 50.6292, longitude: 3.0573 },
  { id: 'nantes', city: 'Nantes', latitude: 47.2184, longitude: -1.5536 },
  { id: 'rouen', city: 'Rouen', latitude: 49.4431, longitude: 1.0993 },
];

function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const additionalActivities: Activity[] = metroSeeds.flatMap((metro): Activity[] => [
  {
    id: `${metro.id}-cinema-demo`,
    metroId: metro.id,
    name: `Cinéma démo · ${metro.city}`,
    category: 'cinema',
    description: `Établissement fictif pour illustrer une séance de cinéma à ${metro.city}.`,
    address: `Adresse fictive · ${metro.city}`,
    latitude: metro.latitude + 0.003,
    longitude: metro.longitude + 0.003,
    price: 12,
    durationMinutes: 120,
    rating: 4.4,
    tags: ['Fiche fictive', 'Multi-salles'],
    slots: cinemaSlots,
    reservationUrl: mapsUrl(`cinéma ${metro.city}`),
    color: '#dcecff',
  },
  {
    id: `${metro.id}-restaurant-demo`,
    metroId: metro.id,
    name: `Table démo · ${metro.city}`,
    category: 'restaurant',
    description: `Établissement fictif pour illustrer un repas entre amis à ${metro.city}.`,
    address: `Adresse fictive · ${metro.city}`,
    latitude: metro.latitude - 0.002,
    longitude: metro.longitude + 0.001,
    price: 35,
    durationMinutes: 90,
    rating: 4.5,
    tags: ['Fiche fictive', 'Conviviale'],
    slots: restaurantSlots,
    reservationUrl: mapsUrl(`restaurant ${metro.city} centre`),
    color: '#ffe7d9',
  },
  {
    id: `${metro.id}-spa-demo`,
    metroId: metro.id,
    name: `Spa démo · ${metro.city}`,
    category: 'spa',
    description: `Établissement fictif pour illustrer une parenthèse bien-être à ${metro.city}.`,
    address: `Adresse fictive · ${metro.city}`,
    latitude: metro.latitude + 0.001,
    longitude: metro.longitude - 0.003,
    price: 75,
    durationMinutes: 120,
    rating: 4.6,
    tags: ['Fiche fictive', 'Bien-être'],
    slots: spaSlots,
    reservationUrl: mapsUrl(`spa ${metro.city} centre`),
    color: '#dff3ef',
  },
]);
