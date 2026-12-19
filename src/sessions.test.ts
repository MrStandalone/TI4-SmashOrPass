import { describe, expect, it } from 'vitest';
import { factions } from './factions';
import { createSession, isSession, nextFactionId } from './sessions';

describe('sessions', () => {
  it('creates a queue from only the selected faction sets', () => {
    const session = createSession('  Game night  ', ['pok']);
    expect(session.name).toBe('Game night');
    expect(session.queue).toHaveLength(7);
    expect(session.queue.every((id) => factions.find((faction) => faction.id === id)?.expansion === 'pok')).toBe(true);
  });

  it('includes Keleres once when Thunder’s Edge and Codex III are selected', () => {
    const edge = createSession('', ['edge']);
    const both = createSession('', ['edge', 'codex']);
    const keleres = factions.find((faction) => faction.name === 'The Council Keleres')!;
    expect(edge.queue).toHaveLength(6);
    expect(both.queue).toEqual(edge.queue);
    expect(both.queue.filter((id) => id === keleres.id)).toHaveLength(1);
  });

  it('resumes at the first unanswered faction and completes after the final choice', () => {
    const session = createSession('Test', ['codex']);
    expect(nextFactionId(session)).toBe(session.queue[0]);
    session.choices[session.queue[0]] = 'smash';
    expect(nextFactionId(session)).toBeUndefined();
    expect(isSession(session)).toBe(true);
  });

  it('rejects invalid saved choices and unknown factions', () => {
    const session = createSession('Test', ['codex']);
    expect(isSession({ ...session, choices: { [session.queue[0]]: 'maybe' } })).toBe(false);
    expect(isSession({ ...session, queue: ['unknown'] })).toBe(false);
  });
});
