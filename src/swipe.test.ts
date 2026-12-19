import { describe, expect, it } from 'vitest';
import { dragChoice, dragRotation } from './swipe';

describe('swipe feedback', () => {
  it('tilts with horizontal movement and caps rotation at 20 degrees in either direction', () => {
    expect(dragRotation(0)).toBe(0);
    expect(dragRotation(100)).toBe(10);
    expect(dragRotation(-100)).toBe(-10);
    expect(dragRotation(400)).toBe(20);
    expect(dragRotation(-400)).toBe(-20);
  });

  it('only previews a verdict when releasing will choose it', () => {
    expect(dragChoice(65, 0)).toBeNull();
    expect(dragChoice(66, 0)).toBe('smash');
    expect(dragChoice(-66, 0)).toBe('pass');
    expect(dragChoice(80, 80)).toBeNull();
  });
});
