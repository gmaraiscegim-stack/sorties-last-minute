import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Express } from 'express';
import type { SessionDetails, SessionInput } from '../shared/types';
import { createApp } from '../server/app';
import { SessionStore } from '../server/store';

const input: SessionInput = {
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

  it('retourne 404 pour une session inconnue', async () => {
    await request(app).get('/api/sessions/inconnue').expect(404);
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
