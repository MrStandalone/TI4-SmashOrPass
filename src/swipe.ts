import type { Choice } from './sessions';

export function dragChoice(x: number, y: number): Choice | null {
  return Math.abs(x) > 65 && Math.abs(x) > Math.abs(y) ? (x > 0 ? 'smash' : 'pass') : null;
}

export function dragTranslation(x: number): number {
  return Math.max(-120, Math.min(120, x));
}

export function dragRotation(x: number): number {
  return Math.max(-10, Math.min(10, x / 10));
}
