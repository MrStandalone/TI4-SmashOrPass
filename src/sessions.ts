import { factionById, factions, type Expansion } from './factions';

export type Choice = 'smash' | 'pass';
export interface RoundChoices {
  round: number;
  choices: Record<string, Choice>;
}

export interface FinalRound {
  round: number;
  queue: string[];
  choices: Record<string, Choice>;
  requireAllChoices?: true;
  history?: RoundChoices[];
}

export interface Session {
  id: string;
  name: string;
  createdAt: string;
  expansions: Expansion[];
  queue: string[];
  choices: Record<string, Choice>;
  finalRound?: FinalRound;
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
  if (!Object.entries(session.choices).every(([id, choice]) =>
    (session.queue as string[]).includes(id) && (choice === 'smash' || choice === 'pass'))) return false;
  if (session.finalRound === undefined) return true;
  if (!session.finalRound || typeof session.finalRound !== 'object' || Array.isArray(session.finalRound)) return false;
  const round = session.finalRound as Record<string, unknown>;
  const choices = session.choices as Record<string, Choice>;
  if (Object.keys(choices).length !== session.queue.length ||
      typeof round.round !== 'number' || !Number.isInteger(round.round) || round.round < 2 ||
      (round.requireAllChoices !== undefined && round.requireAllChoices !== true) ||
      !Array.isArray(round.queue) || round.queue.length < 3 ||
      !round.queue.every((id) => typeof id === 'string' && choices[id] === 'smash') ||
      new Set(round.queue).size !== round.queue.length ||
      !round.choices || typeof round.choices !== 'object' || Array.isArray(round.choices)) return false;
  const roundChoices = round.choices as Record<string, unknown>;
  if (round.history !== undefined) {
    if (!Array.isArray(round.history)) return false;
    let previousRound = 1;
    for (const entry of round.history) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
          typeof entry.round !== 'number' || !Number.isInteger(entry.round) ||
          entry.round <= previousRound || entry.round >= round.round ||
          !entry.choices || typeof entry.choices !== 'object' || Array.isArray(entry.choices) ||
          !Object.entries(entry.choices).every(([id, choice]) =>
            choices[id] === 'smash' && (choice === 'smash' || choice === 'pass'))) return false;
      previousRound = entry.round;
    }
  }
  return Object.entries(roundChoices).every(([id, choice]) =>
    (round.queue as string[]).includes(id) && (choice === 'smash' || choice === 'pass')) &&
    round.queue.filter((id) => roundChoices[id] !== 'pass').length >= 3 &&
    (round.queue.some((id) => !roundChoices[id]) || round.queue.filter((id) => roundChoices[id] !== 'pass').length === 3);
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

export function remainingFinalists(round: FinalRound): string[] {
  return round.queue.filter((id) => round.choices[id] !== 'pass');
}

export function factionChoiceHistory(session: Session, id: string): { round: number | null; choice: Choice }[] {
  const rounds: RoundChoices[] = [
    { round: 1, choices: session.choices },
    ...(session.finalRound?.history ?? []),
    ...(session.finalRound ? [session.finalRound] : []),
  ];
  const history: { round: number | null; choice: Choice }[] = rounds.flatMap(({ round, choices }) =>
    choices[id] ? [{ round, choice: choices[id] }] : []);
  if (session.finalRound && !session.finalRound.queue.includes(id) && history[history.length - 1]?.choice === 'smash') {
    history.push({ round: null, choice: 'pass' });
  }
  return history;
}

export function canPass(queue: string[], choices: Record<string, Choice>): boolean {
  return queue.length < 3 || queue.filter((id) => choices[id] !== 'pass').length !== 3;
}

export function finalRoundComplete(round: FinalRound): boolean {
  return remainingFinalists(round).length === 3 &&
    (round.requireAllChoices !== true || round.queue.every((id) => !!round.choices[id]));
}

export function startFinalRound(session: Session): Session {
  const queue = session.queue.filter((id) => session.choices[id] === 'smash');
  if (nextFactionId(session) || session.finalRound || queue.length < 3) {
    throw new Error('A completed session with at least three smashes is required.');
  }
  return { ...session, finalRound: { round: 2, queue, choices: {}, history: [], ...(queue.length > 3 && { requireAllChoices: true }) } };
}

export function recordInitialChoice(session: Session, choice: Choice): Session {
  const id = nextFactionId(session);
  if (!id) throw new Error('The initial round is already complete.');
  if (choice === 'pass' && !canPass(session.queue, session.choices)) {
    throw new Error('At least three factions must be smashed.');
  }
  const updated = { ...session, choices: { ...session.choices, [id]: choice } };
  if (!nextFactionId(updated) && Object.values(updated.choices).filter((value) => value === 'smash').length >= 3) {
    return startFinalRound(updated);
  }
  return updated;
}

export function recordFinalChoice(session: Session, choice: Choice): Session {
  const round = session.finalRound;
  const id = round?.queue.find((factionId) => !round.choices[factionId]);
  if (!round || !id || finalRoundComplete(round)) {
    throw new Error('There is no active final round.');
  }
  if (choice === 'pass' && !canPass(round.queue, round.choices)) {
    throw new Error('At least three factions must be smashed.');
  }
  const updated: FinalRound = { ...round, requireAllChoices: true, choices: { ...round.choices, [id]: choice } };
  const remaining = remainingFinalists(updated);
  if (remaining.length > 3 && updated.queue.every((factionId) => updated.choices[factionId])) {
    return { ...session, finalRound: {
      round: round.round + 1, queue: remaining, choices: {}, requireAllChoices: true,
      history: [...(round.history ?? []), { round: round.round, choices: updated.choices }],
    } };
  }
  return { ...session, finalRound: updated };
}
