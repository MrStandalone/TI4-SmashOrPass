import { describe, expect, it } from 'vitest';
import { factions } from './factions';
import { canPass, createSession, factionChoiceHistory, finalRoundComplete, isSession, nextFactionId, recordFinalChoice, recordInitialChoice, remainingFinalists, startFinalRound } from './sessions';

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

  it('requires choices for every faction and prevents passing below three candidates', () => {
    let session = createSession('Finalists', ['base']);
    session.queue = session.queue.slice(0, 5);
    session = recordInitialChoice(session, 'pass');
    session = recordInitialChoice(session, 'pass');
    expect(nextFactionId(session)).toBe(session.queue[2]);
    expect(canPass(session.queue, session.choices)).toBe(false);
    expect(() => recordInitialChoice(session, 'pass')).toThrow();
    for (let i = 0; i < 3; i++) session = recordInitialChoice(session, 'smash');
    expect(session.queue.map((id) => session.choices[id])).toEqual(['pass', 'pass', 'smash', 'smash', 'smash']);
    expect(nextFactionId(session)).toBeUndefined();
    expect(finalRoundComplete(session.finalRound!)).toBe(true);
  });

  it('counts earlier smashes when deciding whether passing is allowed', () => {
    let session = createSession('Finalists', ['base']);
    session.queue = session.queue.slice(0, 5);
    session = recordInitialChoice(session, 'smash');
    session = recordInitialChoice(session, 'pass');
    session = recordInitialChoice(session, 'pass');
    expect(nextFactionId(session)).toBe(session.queue[3]);
    expect(canPass(session.queue, session.choices)).toBe(false);
    session = recordInitialChoice(session, 'smash');
    session = recordInitialChoice(session, 'smash');
    expect(session.queue.map((id) => session.choices[id])).toEqual(['smash', 'pass', 'pass', 'smash', 'smash']);
  });

  it('keeps sessions with fewer than three factions playable but prevents final rounds', () => {
    let session = createSession('Small', ['codex']);
    session = recordInitialChoice(session, 'pass');
    expect(nextFactionId(session)).toBeUndefined();
    expect(() => startFinalRound(session)).toThrow();
    session = { ...session, choices: { [session.queue[0]]: 'smash' } };
    expect(() => startFinalRound(session)).toThrow();
  });

  it('repeats smashes and only selects winners after the entire round', () => {
    let session = createSession('Finalists', ['base']);
    session.queue = session.queue.slice(0, 5);
    session.choices = Object.fromEntries(session.queue.map((id) => [id, 'smash']));
    session = startFinalRound(session);
    for (let i = 0; i < 5; i++) session = recordFinalChoice(session, 'smash');
    expect(session.finalRound?.round).toBe(3);
    session = recordFinalChoice(session, 'pass');
    expect(isSession(JSON.parse(JSON.stringify(session)))).toBe(true);
    session = recordFinalChoice(session, 'smash');
    session = recordFinalChoice(session, 'pass');
    expect(remainingFinalists(session.finalRound!)).toEqual([session.queue[1], session.queue[3], session.queue[4]]);
    expect(isSession(JSON.parse(JSON.stringify(session)))).toBe(true);
    expect(() => recordFinalChoice(session, 'pass')).toThrow();
    expect(finalRoundComplete(session.finalRound!)).toBe(false);
    session = recordFinalChoice(session, 'smash');
    expect(finalRoundComplete(session.finalRound!)).toBe(false);
    session = recordFinalChoice(session, 'smash');
    expect(finalRoundComplete(session.finalRound!)).toBe(true);
    expect(remainingFinalists(session.finalRound!)).toEqual([session.queue[1], session.queue[3], session.queue[4]]);
    expect(() => recordFinalChoice(session, 'smash')).toThrow();
  });

  it('starts the next round automatically and retains each faction’s round choices', () => {
    let session = createSession('Rounds', ['base']);
    session.queue = session.queue.slice(0, 5);
    for (let i = 0; i < 5; i++) session = recordInitialChoice(session, 'smash');
    expect(session.finalRound?.round).toBe(2);
    expect(session.finalRound?.queue).toEqual(session.queue);
    session = recordFinalChoice(session, 'pass');
    for (let i = 0; i < 4; i++) session = recordFinalChoice(session, 'smash');
    expect(session.finalRound?.round).toBe(3);
    session = recordFinalChoice(session, 'pass');
    expect(factionChoiceHistory(session, session.queue[0])).toEqual([
      { round: 1, choice: 'smash' }, { round: 2, choice: 'pass' },
    ]);
    expect(factionChoiceHistory(session, session.queue[1])).toEqual([
      { round: 1, choice: 'smash' }, { round: 2, choice: 'smash' }, { round: 3, choice: 'pass' },
    ]);
    expect(isSession(JSON.parse(JSON.stringify(session)))).toBe(true);
    expect(isSession({ ...session, finalRound: { ...session.finalRound, history: [{ round: 2, choices: { unknown: 'pass' } }] } })).toBe(false);
  });

  it('shows an unknown pass round for eliminated factions in older sessions', () => {
    const session = createSession('Old rounds', ['base']);
    session.queue = session.queue.slice(0, 5);
    session.choices = Object.fromEntries(session.queue.map((id) => [id, 'smash']));
    session.finalRound = { round: 3, queue: session.queue.slice(1), choices: {}, requireAllChoices: true };
    expect(isSession(session)).toBe(true);
    expect(factionChoiceHistory(session, session.queue[0])).toEqual([
      { round: 1, choice: 'smash' }, { round: null, choice: 'pass' },
    ]);
  });

  it('preserves winners saved before full-round selection was introduced', () => {
    const round = { round: 2, queue: ['a', 'b', 'c', 'd'], choices: { a: 'pass' as const } };
    expect(finalRoundComplete(round)).toBe(true);
    expect(finalRoundComplete({ ...round, requireAllChoices: true })).toBe(false);
  });

  it('rejects invalid saved final rounds and old sessions with too few smashes', () => {
    const session = createSession('Old', ['base']);
    session.choices = Object.fromEntries(session.queue.map((id, index) => [id, index < 2 ? 'smash' : 'pass']));
    expect(isSession(session)).toBe(true);
    expect(() => startFinalRound(session)).toThrow();
    expect(isSession({ ...session, finalRound: { round: 2, queue: session.queue.slice(0, 3), choices: {} } })).toBe(false);
    const full = { ...session, choices: Object.fromEntries(session.queue.map((id) => [id, 'smash'])) };
    expect(isSession({ ...full, finalRound: { round: 2, queue: full.queue, choices: full.choices } })).toBe(false);
  });
});
