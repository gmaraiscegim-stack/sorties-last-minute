import express, { type ErrorRequestHandler } from 'express';
import { z } from 'zod';
import { locations } from '../shared/locations';
import { getSessionDetails } from './search';
import { SessionStore } from './store';

const sessionInputSchema = z.object({
  participants: z.array(z.object({
    name: z.string().trim().min(1).max(40),
    locationId: z.string(),
  })).min(2).max(6),
  preferences: z.object({
    category: z.enum(['all', 'cinema', 'restaurant', 'spa']),
    maxMinutes: z.number().int().min(5).max(120),
    budget: z.number().min(5).max(1000),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  }),
}).superRefine((input, context) => {
  input.participants.forEach((participant, index) => {
    if (!locations.some((location) => location.id === participant.locationId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Lieu de départ inconnu',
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

  app.get('/api/locations', (_request, response) => {
    response.json(locations);
  });

  app.post('/api/sessions', (request, response) => {
    const parsed = sessionInputSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Vérifiez les participants, les lieux et vos préférences.' });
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
