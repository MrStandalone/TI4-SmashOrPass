import { describe, expect, it, vi } from 'vitest';
import { chooseFactionQuote, factionQuotes } from './faction-quotes';
import { factionById, factions } from './factions';

describe('faction complexity', () => {
  it('provides a 1-to-3 complexity rating for every faction', () => {
    for (const faction of factions) {
      expect([1, 2, 3]).toContain(faction.complexity);
    }
  });
});

describe('faction wiki links', () => {
  it('provides a distinct Fandom page for every faction', () => {
    expect(new Set(factions.map((faction) => faction.wikiUrl)).size).toBe(factions.length);
    for (const faction of factions) {
      const url = new URL(faction.wikiUrl);
      expect(url.protocol).toBe('https:');
      expect(url.hostname).toBe('twilight-imperium.fandom.com');
      expect(url.pathname).toMatch(/^\/wiki\/.+/);
    }
  });

  it('uses the specific wiki titles where they differ from display names', () => {
    expect(factionById['sardakk-n-orr'].wikiUrl).toBe('https://twilight-imperium.fandom.com/wiki/Sardakk_N%27orr');
    expect(factionById['the-vuil-raith-cabal'].wikiUrl).toBe('https://twilight-imperium.fandom.com/wiki/The_Vuil%27Raith_Cabal');
    expect(factionById['the-firmament'].wikiUrl).toBe('https://twilight-imperium.fandom.com/wiki/The_Firmament_/_The_Obsidian');
  });
});

describe('faction artwork', () => {
  it('maps every faction to a distinct image', () => {
    const withImages = factions.filter((faction) => faction.image);
    expect(withImages).toHaveLength(factions.length);
    expect(new Set(withImages.map((faction) => faction.image)).size).toBe(withImages.length);
    expect(factionById['the-arborec'].image).toContain('/ARBOREC.webp');
    expect(factionById['the-l1z1x-mindnet'].image).toContain('/L1Z1XArt.webp');
    expect(factionById['the-vuil-raith-cabal'].image).toContain('/CABAL.webp');
    expect(factionById['the-deepwrought-scholarate'].image).toContain('/DEEPWROUGHT.webp');
    expect(factionById['the-council-keleres'].image).toContain('/KELERES.webp');
  });

  describe('faction quotes', () => {
    it('provides five distinct, nonempty quotes for every faction', () => {
      expect(new Set(Object.keys(factionQuotes))).toEqual(new Set(factions.map((faction) => faction.name)));
      for (const faction of factions) {
        const quotes = factionQuotes[faction.name];
        expect(quotes).toHaveLength(5);
        expect(new Set(quotes).size).toBe(5);
        expect(quotes.every((quote) => quote.trim().length > 0)).toBe(true);
      }
    });

    it('can select every quote in a faction set', () => {
      const random = vi.spyOn(Math, 'random');
      try {
        const quotes = factionQuotes['The Arborec'];
        for (let index = 0; index < quotes.length; index++) {
          random.mockReturnValue((index + 0.5) / quotes.length);
          expect(chooseFactionQuote('The Arborec')).toBe(quotes[index]);
        }
      } finally {
        random.mockRestore();
      }
    });
  });
});
