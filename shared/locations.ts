import type { Location } from './types';

export const locations: Location[] = [
  { id: 'republique', metroId: 'paris', name: 'République', address: 'Place de la République', latitude: 48.8675, longitude: 2.3639 },
  { id: 'chatelet', metroId: 'paris', name: 'Châtelet', address: 'Place du Châtelet', latitude: 48.8625, longitude: 2.347 },
  { id: 'montparnasse', metroId: 'paris', name: 'Montparnasse', address: 'Gare Montparnasse', latitude: 48.8421, longitude: 2.3219 },
  { id: 'bastille', metroId: 'paris', name: 'Bastille', address: 'Place de la Bastille', latitude: 48.8532, longitude: 2.3692 },
  { id: 'nation', metroId: 'paris', name: 'Nation', address: 'Place de la Nation', latitude: 48.8484, longitude: 2.3959 },
  { id: 'gare-du-nord', metroId: 'paris', name: 'Gare du Nord', address: '18 Rue de Dunkerque', latitude: 48.8809, longitude: 2.3553 },
  { id: 'trocadero', metroId: 'paris', name: 'Trocadéro', address: 'Parvis des Droits de l’Homme', latitude: 48.8629, longitude: 2.2874 },
  { id: 'belleville', metroId: 'paris', name: 'Belleville', address: 'Rue de Belleville', latitude: 48.872, longitude: 2.3845 },
  { id: 'lyon-part-dieu', metroId: 'lyon', name: 'Part-Dieu', address: 'Gare de Lyon Part-Dieu', latitude: 45.7606, longitude: 4.8593 },
  { id: 'lyon-bellecour', metroId: 'lyon', name: 'Bellecour', address: 'Place Bellecour', latitude: 45.757, longitude: 4.8322 },
  { id: 'lyon-vieux', metroId: 'lyon', name: 'Vieux Lyon', address: 'Place Saint-Jean', latitude: 45.7624, longitude: 4.827 },
  { id: 'lyon-villeurbanne', metroId: 'lyon', name: 'Villeurbanne', address: 'Gratte-ciel', latitude: 45.7719, longitude: 4.8902 },
  { id: 'marseille-vieux-port', metroId: 'marseille', name: 'Vieux-Port', address: 'Quai du Port', latitude: 43.2951, longitude: 5.37 },
  { id: 'marseille-saint-charles', metroId: 'marseille', name: 'Saint-Charles', address: 'Gare de Marseille-Saint-Charles', latitude: 43.3025, longitude: 5.3806 },
  { id: 'marseille-castellane', metroId: 'marseille', name: 'Castellane', address: 'Place Castellane', latitude: 43.2945, longitude: 5.3777 },
  { id: 'marseille-prado', metroId: 'marseille', name: 'Prado', address: 'Rond-point du Prado', latitude: 43.2866, longitude: 5.3654 },
  { id: 'toulouse-capitole', metroId: 'toulouse', name: 'Capitole', address: 'Place du Capitole', latitude: 43.6044, longitude: 1.4442 },
  { id: 'toulouse-matabiau', metroId: 'toulouse', name: 'Matabiau', address: 'Gare de Toulouse-Matabiau', latitude: 43.6112, longitude: 1.4547 },
  { id: 'toulouse-saint-cyprien', metroId: 'toulouse', name: 'Saint-Cyprien', address: 'Place de la Garibaldi', latitude: 43.5945, longitude: 1.4355 },
  { id: 'toulouse-compans', metroId: 'toulouse', name: 'Compans-Caffarelli', address: 'Jardin du Grand Rond', latitude: 43.6085, longitude: 1.4705 },
  { id: 'bordeaux-saint-jean', metroId: 'bordeaux', name: 'Saint-Jean', address: 'Gare de Bordeaux-Saint-Jean', latitude: 44.8256, longitude: -0.5556 },
  { id: 'bordeaux-gambetta', metroId: 'bordeaux', name: 'Gambetta', address: 'Place Gambetta', latitude: 44.8378, longitude: -0.5761 },
  { id: 'bordeaux-quinconces', metroId: 'bordeaux', name: 'Quinconces', address: 'Place des Quinconces', latitude: 44.8455, longitude: -0.5705 },
  { id: 'bordeaux-chartrons', metroId: 'bordeaux', name: 'Chartrons', address: 'Place du Marché des Chartrons', latitude: 44.8495, longitude: -0.569 },
  { id: 'lille-flandres', metroId: 'lille', name: 'Lille-Flandres', address: 'Gare de Lille-Flandres', latitude: 50.6392, longitude: 3.0705 },
  { id: 'lille-europe', metroId: 'lille', name: 'Lille-Europe', address: 'Gare de Lille-Europe', latitude: 50.6393, longitude: 3.0758 },
  { id: 'lille-rihour', metroId: 'lille', name: 'Rihour', address: 'Place Rihour', latitude: 50.6365, longitude: 3.0635 },
  { id: 'lille-vieux', metroId: 'lille', name: 'Vieux-Lille', address: 'Place aux Bleuets', latitude: 50.6395, longitude: 3.0625 },
  { id: 'nantes-gare', metroId: 'nantes', name: 'Gare de Nantes', address: 'Gare de Nantes', latitude: 47.2173, longitude: -1.542 },
  { id: 'nantes-commerce', metroId: 'nantes', name: 'Commerce', address: 'Place du Commerce', latitude: 47.2184, longitude: -1.5536 },
  { id: 'nantes-ile', metroId: 'nantes', name: 'Île de Nantes', address: 'Quai des Antilles', latitude: 47.2075, longitude: -1.5609 },
  { id: 'nantes-talensac', metroId: 'nantes', name: 'Talensac', address: 'Place de Talensac', latitude: 47.2125, longitude: -1.555 },
  { id: 'rouen-centre', metroId: 'rouen', name: 'Rouen Centre', address: 'Place de l’Hôtel de Ville', latitude: 49.4431, longitude: 1.0993 },
  { id: 'rouen-rive-droite', metroId: 'rouen', name: 'Rive-Droite', address: 'Gare de Rouen-Rive-Droite', latitude: 49.4453, longitude: 1.0994 },
  { id: 'rouen-saint-sever', metroId: 'rouen', name: 'Saint-Sever', address: 'Quais de Seine — Saint-Sever', latitude: 49.4372, longitude: 1.0945 },
  { id: 'rouen-mont-saint-aignan', metroId: 'rouen', name: 'Mont-Saint-Aignan', address: 'Centre-ville de Mont-Saint-Aignan', latitude: 49.4653, longitude: 1.0794 },
];

export function getLocationsForMetro(metroId: string): Location[] {
  return locations.filter((location) => location.metroId === metroId);
}
