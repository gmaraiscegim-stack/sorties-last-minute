import type { SessionDetails, SessionInput, Vote } from '../shared/types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  const data = await response.json() as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? 'Le service est momentanément indisponible.');
  }
  return data;
}

export function createSession(input: SessionInput): Promise<SessionDetails> {
  return request<SessionDetails>('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getSession(id: string): Promise<SessionDetails> {
  return request<SessionDetails>(`/api/sessions/${encodeURIComponent(id)}`);
}

export function setVote(id: string, vote: Vote): Promise<SessionDetails> {
  return request<SessionDetails>(`/api/sessions/${encodeURIComponent(id)}/votes`, {
    method: 'PUT',
    body: JSON.stringify(vote),
  });
}

export function removeVote(id: string, participantId: string): Promise<SessionDetails> {
  return request<SessionDetails>(`/api/sessions/${encodeURIComponent(id)}/votes/${encodeURIComponent(participantId)}`, {
    method: 'DELETE',
  });
}
