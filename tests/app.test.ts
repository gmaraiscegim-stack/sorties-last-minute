import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Express } from 'express';
import type { SessionDetails, SessionInput } from '../shared/types';
import { createApp } from '../server/app';
import { SessionStore } from '../server/store';

const input: SessionInput = {
  metroId: 'paris',
  participants: [
    { name: 'Alice', locationId: 'republique' },
    { name: 'Bob', locationId: 'bastille' },
  ],
  preferences: {
    category: 'all',
    maxMinutes: 45,
    budget: 100,
    date: '2026-01-02',
    time: '18:00',
  },
};

describe('API des sessions', () => {
  let app: Express;
  let store: SessionStore;

  beforeEach(() => {
    store = new SessionStore(null);
    app = createApp(store);
  });

  it('expose un endpoint de santé', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('reste compatible avec une ancienne requête sans metroId', async () => {
    const response = await request(app)
      .post('/api/sessions')
      .send({ participants: input.participants, preferences: input.preferences })
      .expect(201);
    const details = response.body as SessionDetails;
    expect(details.session.metroId).toBe('paris');
    expect(details.session.city).toBe('Paris');
    expect(details.metro.id).toBe('paris');
    expect(details.results.every((result) => result.activity.metroId === 'paris')).toBe(true);
  });

  it('refuse une session invalide', async () => {
    const response = await request(app)
      .post('/api/sessions')
      .send({ ...input, participants: [{ name: '', locationId: 'inconnu' }] })
      .expect(400);
    expect(response.body.error).toBeTruthy();
  });

  it('crée, retrieve et fait voter le groupe', async () => {
    const created = await request(app).post('/api/sessions').send(input).expect(201);
    const createdDetails = created.body as SessionDetails;
    const sessionId = createdDetails.session.id;
    expect(createdDetails.session.participants).toHaveLength(2);
    expect(createdDetails.results.length).toBeGreaterThan(0);

    const fetched = await request(app).get(`/api/sessions/${sessionId}`).expect(200);
    expect((fetched.body as SessionDetails).session.id).toBe(sessionId);

    const [alice, bob] = createdDetails.session.participants;
    const firstActivity = createdDetails.results[0].activity.id;
    const secondActivity = createdDetails.results[1]?.activity.id ?? firstActivity;

    const aliceVote = await request(app)
      .put(`/api/sessions/${sessionId}/votes`)
      .send({ participantId: alice.id, activityId: firstActivity })
      .expect(200);
    expect((aliceVote.body as SessionDetails).session.votes).toHaveLength(1);

    const bobVote = await request(app)
      .put(`/api/sessions/${sessionId}/votes`)
      .send({ participantId: bob.id, activityId: firstActivity })
      .expect(200);
    const bobDetails = bobVote.body as SessionDetails;
    expect(bobDetails.session.votes).toHaveLength(2);
    expect(bobDetails.results.find((result) => result.activity.id === firstActivity)?.voteCount).toBe(2);

    const changedVote = await request(app)
      .put(`/api/sessions/${sessionId}/votes`)
      .send({ participantId: alice.id, activityId: secondActivity })
      .expect(200);
    expect((changedVote.body as SessionDetails).session.votes).toHaveLength(2);
    expect((changedVote.body as SessionDetails).session.votes.find((vote) => vote.participantId === alice.id)?.activityId).toBe(secondActivity);

    const removedVote = await request(app)
      .delete(`/api/sessions/${sessionId}/votes/${alice.id}`)
      .expect(200);
    expect((removedVote.body as SessionDetails).session.votes).toHaveLength(1);
    expect((removedVote.body as SessionDetails).session.votes[0].participantId).toBe(bob.id);
  });

  it('refuse les votes avec un participant ou une activité inconnue', async () => {
    const created = await request(app).post('/api/sessions').send(input).expect(201);
    const details = created.body as SessionDetails;
    await request(app)
      .put(`/api/sessions/${details.session.id}/votes`)
      .send({ participantId: 'inconnu', activityId: details.results[0].activity.id })
      .expect(400);
    await request(app)
      .put(`/api/sessions/${details.session.id}/votes`)
      .send({ participantId: details.session.participants[0].id, activityId: 'inconnue' })
      .expect(400);
  });

  it('refuse une métropole inconnue', async () => {
    await request(app)
      .post('/api/sessions')
      .send({ ...input, metroId: 'inconnue' })
      .expect(400);
    await request(app).get('/api/locations?metroId=inconnue').expect(400);
  });

  it('expose les métropoles et filtre leurs points de départ', async () => {
    const metros = await request(app).get('/api/metros').expect(200);
    expect(metros.body).toHaveLength(8);
    expect(metros.body.map((metro: { id: string }) => metro.id)).toContain('rouen');
    const locations = await request(app).get('/api/locations?metroId=lyon').expect(200);
    expect(locations.body.length).toBeGreaterThan(0);
    expect(locations.body.every((location: { metroId: string }) => location.metroId === 'lyon')).toBe(true);
    const rouenLocations = await request(app).get('/api/locations?metroId=rouen').expect(200);
    expect(rouenLocations.body).toHaveLength(4);
    expect(rouenLocations.body.every((location: { metroId: string }) => location.metroId === 'rouen')).toBe(true);
  });

  it('accepte une session multicité avec une position GPS dans la zone', async () => {
    const response = await request(app)
      .post('/api/sessions')
      .send({
        ...input,
        metroId: 'lyon',
        participants: [
          { name: 'Alice', locationId: 'lyon-part-dieu' },
          {
            name: 'Bob',
            locationId: 'gps',
            customLocation: { label: 'Ma position', latitude: 45.757, longitude: 4.8322, accuracy: 15 },
          },
        ],
      })
      .expect(201);
    const details = response.body as SessionDetails;
    expect(details.metro.id).toBe('lyon');
    expect(details.results.every((result) => result.activity.metroId === 'lyon')).toBe(true);
  });

  it('accepte une session à Rouen avec une position GPS dans la zone', async () => {
    const response = await request(app)
      .post('/api/sessions')
      .send({
        ...input,
        metroId: 'rouen',
        participants: [
          { name: 'Alice', locationId: 'rouen-centre' },
          {
            name: 'Bob',
            locationId: 'gps',
            customLocation: { label: 'Ma position', latitude: 49.4404, longitude: 1.0994, accuracy: 15 },
          },
        ],
      })
      .expect(201);
    const details = response.body as SessionDetails;
    expect(details.metro.id).toBe('rouen');
    expect(details.results.length).toBeGreaterThan(0);
    expect(details.results.every((result) => result.activity.metroId === 'rouen')).toBe(true);
    expect(details.results.every((result) => result.travels.length === 2)).toBe(true);
  });

  it('arrondit les coordonnées GPS avant de les enregistrer dans la session', async () => {
    const response = await request(app)
      .post('/api/sessions')
      .send({
        ...input,
        metroId: 'lyon',
        participants: [
          { name: 'Alice', locationId: 'lyon-part-dieu' },
          {
            name: 'Bob',
            locationId: 'gps',
            customLocation: { label: 'Ma position', latitude: 45.75678, longitude: 4.83276 },
          },
        ],
      })
      .expect(201);
    const details = response.body as SessionDetails;
    expect(details.session.participants[1].customLocation).toMatchObject({
      latitude: 45.757,
      longitude: 4.833,
    });
  });

  it('refuse une position GPS hors de la zone ou un point prédéfini d’une autre métropole', async () => {
    await request(app)
      .post('/api/sessions')
      .send({
        ...input,
        participants: [
          { name: 'Alice', locationId: 'republique' },
          {
            name: 'Bob',
            locationId: 'gps',
            customLocation: { label: 'Ma position', latitude: 45.757, longitude: 4.8322 },
          },
        ],
      })
      .expect(400);
    await request(app)
      .post('/api/sessions')
      .send({
        ...input,
        metroId: 'lyon',
        participants: [
          { name: 'Alice', locationId: 'republique' },
          { name: 'Bob', locationId: 'lyon-bellecour' },
        ],
      })
      .expect(400);
  });

  it('retourne 404 pour une session inconnue', async () => {
    await request(app).get('/api/sessions/inconnue').expect(404);
  });

  it('normalise une ancienne session JSON sans zone métropolitaine', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'a-portee-legacy-test-'));
    const filePath = path.join(directory, 'sessions.json');
    try {
      writeFileSync(filePath, JSON.stringify({
        sessions: [{
          id: 'legacy-session',
          createdAt: '2026-01-01T12:00:00.000Z',
          city: 'Paris',
          participants: [
            { id: 'alice', name: 'Alice', locationId: 'republique' },
            { id: 'bob', name: 'Bob', locationId: 'bastille' },
          ],
          preferences: input.preferences,
          votes: [],
        }],
      }), 'utf8');
      const legacyApp = createApp(new SessionStore(filePath));
      const response = await request(legacyApp).get('/api/sessions/legacy-session').expect(200);
      const details = response.body as SessionDetails;
      expect(details.session.metroId).toBe('paris');
      expect(details.session.city).toBe('Paris');
      expect(details.metro.id).toBe('paris');
      expect(details.results.length).toBeGreaterThan(0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it('persiste les sessions dans un fichier JSON', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'a-portee-test-'));
    const filePath = path.join(directory, 'sessions.json');
    try {
      const fileStore = new SessionStore(filePath);
      const session = fileStore.create(input);
      fileStore.setVote(session.id, session.participants[0].id, 'grand-rex');
      const reloadedStore = new SessionStore(filePath);
      const reloaded = reloadedStore.get(session.id);
      expect(reloaded?.participants).toHaveLength(2);
      expect(reloaded?.votes).toHaveLength(1);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
