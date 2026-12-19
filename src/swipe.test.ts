import { describe, expect, it } from 'vitest';
import { dragChoice, dragRotation, dragTranslation } from './swipe';

describe('swipe feedback', () => {
  it('limits horizontal card movement while preserving shorter drags', () => {
    expect(dragTranslation(0)).toBe(0);
    expect(dragTranslation(66)).toBe(66);
    expect(dragTranslation(-66)).toBe(-66);
    expect(dragTranslation(110)).toBe(110);
    expect(dragTranslation(-110)).toBe(-110);
    expect(dragTranslation(400)).toBe(120);
    expect(dragTranslation(-400)).toBe(-120);
  });

  it('tilts with horizontal movement and caps rotation at 10 degrees in either direction', () => {
    expect(dragRotation(0)).toBe(0);
    expect(dragRotation(50)).toBe(5);
    expect(dragRotation(-50)).toBe(-5);
    expect(dragRotation(100)).toBe(10);
    expect(dragRotation(-100)).toBe(-10);
    expect(dragRotation(400)).toBe(10);
    expect(dragRotation(-400)).toBe(-10);
  });

  it('only previews a verdict when releasing will choose it', () => {
    expect(dragChoice(65, 0)).toBeNull();
    expect(dragChoice(66, 0)).toBe('smash');
    expect(dragChoice(-66, 0)).toBe('pass');
    expect(dragChoice(80, 80)).toBeNull();
    expect(dragChoice(400, 200)).toBe('smash');
    expect(dragChoice(-400, 200)).toBe('pass');
  });
});
