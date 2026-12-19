import { describe, expect, it } from 'vitest';
import { factionById, factions } from './factions';

describe('faction artwork', () => {
  it('maps available factions to distinct images and leaves Keleres without one', () => {
    const withImages = factions.filter((faction) => faction.image);
    expect(factions.filter((faction) => !faction.image).map((faction) => faction.name)).toEqual(['The Council Keleres']);
    expect(new Set(withImages.map((faction) => faction.image)).size).toBe(withImages.length);
    expect(factionById['the-arborec'].image).toContain('/ARBOREC.webp');
    expect(factionById['the-l1z1x-mindnet'].image).toContain('/L1Z1XArt.webp');
    expect(factionById['the-vuil-raith-cabal'].image).toContain('/CABAL.webp');
    expect(factionById['the-deepwrought-scholarate'].image).toContain('/DEEPWROUGHT.webp');
  });
});
