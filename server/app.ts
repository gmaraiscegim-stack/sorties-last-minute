import express, { type ErrorRequestHandler } from 'express';
import { z } from 'zod';
import { distanceInKm, roundCoordinate } from '../shared/geo';
import { locations } from '../shared/locations';
import { getMetroArea, metroAreas, normalizeMetroId } from '../shared/metros';
import { getSessionDetails } from './search';
import { SessionStore } from './store';

const customLocationSchema = z.object({
  label: z.string().trim().min(1).max(80),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(100000).optional(),
});

const sessionInputSchema = z.object({
  metroId: z.string().min(1).optional(),
  participants: z.array(z.object({
    name: z.string().trim().min(1).max(40),
    locationId: z.string().min(1),
    customLocation: customLocationSchema.optional(),
  })).min(2).max(6),
  preferences: z.object({
    category: z.enum(['all', 'cinema', 'restaurant', 'spa']),
    maxMinutes: z.number().int().min(5).max(120),
    budget: z.number().min(5).max(1000),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  }),
}).superRefine((input, context) => {
  const metroId = normalizeMetroId(input.metroId);
  const metro = getMetroArea(metroId);
  if (!metro) {
    context.addIssue({ code: 'custom', message: 'Zone métropolitaine inconnue', path: ['metroId'] });
  }
  input.participants.forEach((participant, index) => {
    if (participant.customLocation) {
      if (participant.locationId !== 'gps') {
        context.addIssue({
          code: 'custom',
          message: 'Une position GPS doit utiliser le lieu de départ gps',
          path: ['participants', index, 'locationId'],
        });
      }
      const roundedLocation = {
        latitude: roundCoordinate(participant.customLocation.latitude),
        longitude: roundCoordinate(participant.customLocation.longitude),
      };
      if (metro && distanceInKm(roundedLocation, metro.center) > metro.influenceRadiusKm) {
        context.addIssue({
          code: 'custom',
          message: 'La position GPS doit se trouver dans la zone métropolitaine choisie',
          path: ['participants', index, 'customLocation'],
        });
      }
      return;
    }
    const location = locations.find((item) => item.id === participant.locationId);
    if (!location || location.metroId !== metroId) {
      context.addIssue({
        code: 'custom',
        message: 'Le lieu de départ doit appartenir à la zone métropolitaine',
        path: ['participants', index, 'locationId'],
      });
    }
  });
});

const voteSchema = z.object({
  participantId: z.string().min(1),
  activityId: z.string().min(1),
});

export function createApp(store: SessionStore) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/metros', (_request, response) => {
    response.json(metroAreas);
  });

  app.get('/api/locations', (request, response) => {
    const requestedMetro = typeof request.query.metroId === 'string' ? request.query.metroId : normalizeMetroId();
    if (requestedMetro === 'all') {
      response.json(locations);
      return;
    }
    if (!getMetroArea(requestedMetro)) {
      response.status(400).json({ error: 'Zone métropolitaine inconnue.' });
      return;
    }
    response.json(locations.filter((location) => location.metroId === requestedMetro));
  });

  app.post('/api/sessions', (request, response) => {
    const parsed = sessionInputSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Vérifiez la zone, les participants, les lieux et vos préférences.' });
      return;
    }
    const session = store.create(parsed.data);
    response.status(201).json(getSessionDetails(session));
  });

  app.get('/api/sessions/:id', (request, response) => {
    const session = store.get(request.params.id);
    if (!session) {
      response.status(404).json({ error: 'Cette session est introuvable ou a expiré.' });
      return;
    }
    response.json(getSessionDetails(session));
  });

  app.put('/api/sessions/:id/votes', (request, response) => {
    const session = store.get(request.params.id);
    if (!session) {
      response.status(404).json({ error: 'Cette session est introuvable ou a expiré.' });
      return;
    }
    const parsed = voteSchema.safeParse(request.body);
    if (!parsed.success || !session.participants.some((participant) => participant.id === parsed.data.participantId)) {
      response.status(400).json({ error: 'Choisissez votre prénom dans le groupe.' });
      return;
    }
    const details = getSessionDetails(session);
    if (!details.results.some((result) => result.activity.id === parsed.data.activityId)) {
      response.status(400).json({ error: 'Cette activité ne fait pas partie de la shortlist.' });
      return;
    }
    const updated = store.setVote(session.id, parsed.data.participantId, parsed.data.activityId);
    response.json(getSessionDetails(updated ?? session));
  });

  app.delete('/api/sessions/:id/votes/:participantId', (request, response) => {
    const session = store.get(request.params.id);
    if (!session) {
      response.status(404).json({ error: 'Cette session est introuvable ou a expiré.' });
      return;
    }
    if (!session.participants.some((participant) => participant.id === request.params.participantId)) {
      response.status(400).json({ error: 'Participant inconnu.' });
      return;
    }
    const updated = store.removeVote(session.id, request.params.participantId);
    response.json(getSessionDetails(updated ?? session));
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'Route API introuvable.' });
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof SyntaxError) {
      response.status(400).json({ error: 'Requête JSON invalide.' });
      return;
    }
    response.status(500).json({ error: 'Une erreur inattendue est survenue.' });
  };
  app.use(errorHandler);
  return app;
}
