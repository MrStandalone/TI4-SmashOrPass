import type { FactionName } from './faction-quotes';

export type Expansion = 'base' | 'pok' | 'codex' | 'edge';

export interface Faction {
  id: string;
  name: FactionName;
  expansion: Expansion;
  color: string;
  image?: string;
}

export const expansionNames: Record<Expansion, string> = {
  base: 'Base Game',
  pok: 'Prophecy of Kings',
  codex: 'Codex III',
  edge: 'Thunder’s Edge',
};

const entries: [FactionName, Expansion, string, string?][] = [
  ['The Arborec', 'base', '#8ca675', new URL('../assets/img/factions/ARBOREC.webp', import.meta.url).href],
  ['The Barony of Letnev', 'base', '#ad7991', new URL('../assets/img/factions/BARONY.webp', import.meta.url).href],
  ['The Clan of Saar', 'base', '#d2a075', new URL('../assets/img/factions/SAAR.webp', import.meta.url).href],
  ['The Embers of Muaat', 'base', '#e77d5d', new URL('../assets/img/factions/MUAAT.webp', import.meta.url).href],
  ['The Emirates of Hacan', 'base', '#e2b363', new URL('../assets/img/factions/HACAN.webp', import.meta.url).href],
  ['The Federation of Sol', 'base', '#78a6c4', new URL('../assets/img/factions/SOL.webp', import.meta.url).href],
  ['The Ghosts of Creuss', 'base', '#7aa9c3', new URL('../assets/img/factions/GHOSTS.webp', import.meta.url).href],
  ['The L1Z1X Mindnet', 'base', '#9ba6c6', new URL('../assets/img/factions/L1Z1XArt.webp', import.meta.url).href],
  ['The Mentak Coalition', 'base', '#d89867', new URL('../assets/img/factions/MENTAK.webp', import.meta.url).href],
  ['The Naalu Collective', 'base', '#9cae79', new URL('../assets/img/factions/NAALU.webp', import.meta.url).href],
  ['The Nekro Virus', 'base', '#cb7273', new URL('../assets/img/factions/NEKRO.webp', import.meta.url).href],
  ['Sardakk N’orr', 'base', '#cd8b67', new URL('../assets/img/factions/SARDAKK.webp', import.meta.url).href],
  ['The Universities of Jol-Nar', 'base', '#74b3ad', new URL('../assets/img/factions/JOLNAR.webp', import.meta.url).href],
  ['The Winnu', 'base', '#be9bc8', new URL('../assets/img/factions/WINNU.webp', import.meta.url).href],
  ['The Xxcha Kingdom', 'base', '#9fac77', new URL('../assets/img/factions/XXCHA.webp', import.meta.url).href],
  ['The Yin Brotherhood', 'base', '#c4b38a', new URL('../assets/img/factions/YIN.webp', import.meta.url).href],
  ['The Yssaril Tribes', 'base', '#9ab478', new URL('../assets/img/factions/YSSARIL.webp', import.meta.url).href],
  ['The Argent Flight', 'pok', '#b8a5cc', new URL('../assets/img/factions/ARGENT.webp', import.meta.url).href],
  ['The Empyrean', 'pok', '#a69aca', new URL('../assets/img/factions/EMPYREAN.webp', import.meta.url).href],
  ['The Mahact Gene-Sorcerers', 'pok', '#ca849b', new URL('../assets/img/factions/MAHACT.webp', import.meta.url).href],
  ['The Naaz-Rokha Alliance', 'pok', '#d0aa72', new URL('../assets/img/factions/NAAZROKHA.webp', import.meta.url).href],
  ['The Nomad', 'pok', '#7db9c1', new URL('../assets/img/factions/NOMAD.webp', import.meta.url).href],
  ['The Titans of Ul', 'pok', '#c6a378', new URL('../assets/img/factions/TITANS.webp', import.meta.url).href],
  ['The Vuil’raith Cabal', 'pok', '#b080a9', new URL('../assets/img/factions/CABAL.webp', import.meta.url).href],
  ['The Council Keleres', 'codex', '#cbb68a', new URL('../assets/img/factions/KELERES.webp', import.meta.url).href],
  ['The Crimson Rebellion', 'edge', '#c97575', new URL('../assets/img/factions/CRIMSON.webp', import.meta.url).href],
  ['The Deepwrought Scholarate', 'edge', '#79a7b3', new URL('../assets/img/factions/DEEPWROUGHT.webp', import.meta.url).href],
  ['The Firmament', 'edge', '#b7a4cd', new URL('../assets/img/factions/FIRMAMENT.webp', import.meta.url).href],
  ['Last Bastion', 'edge', '#c7ae83', new URL('../assets/img/factions/BASTION.webp', import.meta.url).href],
  ['The Ral Nel Consortium', 'edge', '#83b39c', new URL('../assets/img/factions/RALNEL.webp', import.meta.url).href],
];

export const factions: Faction[] = entries.map(([name, expansion, color, image]) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
  name,
  expansion,
  color,
  image,
}));

export const factionById = Object.fromEntries(factions.map((faction) => [faction.id, faction]));

export function wikiUrl(name: string) {
  return `https://twilight-imperium.fandom.com/wiki/${encodeURIComponent(name.replace(/[’]/g, "'").replace(/ /g, '_'))}`;
}
