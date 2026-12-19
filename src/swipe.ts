import type { Choice } from './sessions';

export function dragChoice(x: number, y: number): Choice | null {
  return Math.abs(x) > 65 && Math.abs(x) > Math.abs(y) ? (x > 0 ? 'smash' : 'pass') : null;
}

export function dragRotation(x: number): number {
  return Math.max(-20, Math.min(20, x / 10));
}
