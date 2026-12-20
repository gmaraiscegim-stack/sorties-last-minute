import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { CustomLocation, NormalizedSession, Session, SessionInput } from '../shared/types';
import { getMetroArea, normalizeMetroId } from '../shared/metros';
import { roundCoordinate } from '../shared/geo';

interface StoredData {
  sessions: Session[];
}

function roundedCustomLocation(customLocation: CustomLocation | undefined): CustomLocation | undefined {
  if (!customLocation) {
    return undefined;
  }
  return {
    ...customLocation,
    latitude: roundCoordinate(customLocation.latitude),
    longitude: roundCoordinate(customLocation.longitude),
  };
}

function normalizeStoredSession(stored: Session): NormalizedSession {
  const requestedMetroId = normalizeMetroId(stored.metroId);
  const metro = getMetroArea(requestedMetroId) ?? getMetroArea('paris')!;
  return {
    ...stored,
    metroId: metro.id,
    city: stored.city ?? metro.shortName,
    participants: stored.participants.map((participant) => ({
      ...participant,
      customLocation: roundedCustomLocation(participant.customLocation),
    })),
  };
}

export class SessionStore {
  private readonly sessions = new Map<string, NormalizedSession>();

  constructor(private readonly filePath: string | null = process.env.DATA_FILE ?? path.join(tmpdir(), 'a-portee-sessions.json')) {
    if (this.filePath && existsSync(this.filePath)) {
      const data = JSON.parse(readFileSync(this.filePath, 'utf8')) as StoredData;
      for (const stored of data.sessions) {
        const session = normalizeStoredSession(stored);
        this.sessions.set(session.id, session);
      }
    }
  }

  create(input: SessionInput): NormalizedSession {
    let id = randomBytes(9).toString('base64url');
    while (this.sessions.has(id)) {
      id = randomBytes(9).toString('base64url');
    }
    const metroId = normalizeMetroId(input.metroId);
    const metro = getMetroArea(metroId);
    if (!metro) {
      throw new Error(`Zone métropolitaine inconnue : ${metroId}`);
    }
    const session: NormalizedSession = {
      id,
      createdAt: new Date().toISOString(),
      metroId: metro.id,
      city: metro.shortName,
      participants: input.participants.map((participant) => ({
        ...participant,
        id: randomUUID(),
        customLocation: roundedCustomLocation(participant.customLocation),
      })),
      preferences: input.preferences,
      votes: [],
    };
    this.sessions.set(id, session);
    this.persist();
    return session;
  }

  get(id: string): NormalizedSession | undefined {
    return this.sessions.get(id);
  }

  setVote(sessionId: string, participantId: string, activityId: string): NormalizedSession | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return undefined;
    }
    session.votes = session.votes.filter((vote) => vote.participantId !== participantId);
    session.votes.push({ participantId, activityId });
    this.persist();
    return session;
  }

  removeVote(sessionId: string, participantId: string): NormalizedSession | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return undefined;
    }
    session.votes = session.votes.filter((vote) => vote.participantId !== participantId);
    this.persist();
    return session;
  }

  private persist(): void {
    if (!this.filePath) {
      return;
    }
    mkdirSync(path.dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;
    const data: StoredData = { sessions: [...this.sessions.values()] };
    writeFileSync(temporaryPath, JSON.stringify(data, null, 2), 'utf8');
    renameSync(temporaryPath, this.filePath);
  }
}
