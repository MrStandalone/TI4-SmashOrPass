import { factionById, factions, type Expansion } from './factions';

export type Choice = 'smash' | 'pass';
export interface Session {
  id: string;
  name: string;
  createdAt: string;
  expansions: Expansion[];
  queue: string[];
  choices: Record<string, Choice>;
}

export const STORAGE_KEY = 'ti4-smash-or-pass-sessions-v1';

export function createSession(name: string, expansions: Expansion[]): Session {
  return {
    id: crypto.randomUUID(),
    name: name.trim() || 'Untitled session',
    createdAt: new Date().toISOString(),
    expansions,
    queue: factions.filter((faction) => expansions.includes(faction.expansion) ||
      (faction.expansion === 'codex' && expansions.includes('edge'))).map((faction) => faction.id),
    choices: {},
  };
}

export function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false;
  const session = value as Record<string, unknown>;
  if (typeof session.id !== 'string' || typeof session.name !== 'string' ||
      typeof session.createdAt !== 'string' || Number.isNaN(Date.parse(session.createdAt)) ||
      !Array.isArray(session.expansions) || !session.expansions.every((item) => ['base', 'pok', 'codex', 'edge'].includes(item)) ||
      !Array.isArray(session.queue) || session.queue.length === 0 ||
      !session.queue.every((id) => typeof id === 'string' && id in factionById) ||
      new Set(session.queue).size !== session.queue.length ||
      !session.choices || typeof session.choices !== 'object' || Array.isArray(session.choices)) return false;
  return Object.entries(session.choices).every(([id, choice]) =>
    (session.queue as string[]).includes(id) && (choice === 'smash' || choice === 'pass'));
}

export function loadSessions(): Session[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isSession)) {
    throw new Error('Saved sessions are invalid. Your data has not been overwritten.');
  }
  return parsed;
}

export function nextFactionId(session: Session): string | undefined {
  return session.queue.find((id) => !session.choices[id]);
}
