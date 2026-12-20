import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Session, SessionInput } from '../shared/types';

interface StoredData {
  sessions: Session[];
}

export class SessionStore {
  private readonly sessions = new Map<string, Session>();

  constructor(private readonly filePath: string | null = process.env.DATA_FILE ?? path.join(tmpdir(), 'a-portee-sessions.json')) {
    if (this.filePath && existsSync(this.filePath)) {
      const data = JSON.parse(readFileSync(this.filePath, 'utf8')) as StoredData;
      for (const session of data.sessions) {
        this.sessions.set(session.id, session);
      }
    }
  }

  create(input: SessionInput): Session {
    let id = randomBytes(9).toString('base64url');
    while (this.sessions.has(id)) {
      id = randomBytes(9).toString('base64url');
    }
    const session: Session = {
      id,
      createdAt: new Date().toISOString(),
      city: 'Paris',
      participants: input.participants.map((participant) => ({ ...participant, id: randomUUID() })),
      preferences: input.preferences,
      votes: [],
    };
    this.sessions.set(id, session);
    this.persist();
    return session;
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  setVote(sessionId: string, participantId: string, activityId: string): Session | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return undefined;
    }
    session.votes = session.votes.filter((vote) => vote.participantId !== participantId);
    session.votes.push({ participantId, activityId });
    this.persist();
    return session;
  }

  removeVote(sessionId: string, participantId: string): Session | undefined {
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
