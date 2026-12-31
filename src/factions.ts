import type { FactionName } from './faction-quotes';

export type Expansion = 'base' | 'pok' | 'codex' | 'edge';
export type Complexity = 1 | 2 | 3;

export interface Faction {
  id: string;
  name: FactionName;
  expansion: Expansion;
  complexity: Complexity;
  color: string;
  wikiUrl: string;
  image?: string;
}

export const expansionNames: Record<Expansion, string> = {
  base: 'Base Game',
  pok: 'Prophecy of Kings',
  codex: 'Codex III',
  edge: 'Thunder’s Edge',
};

const entries: [FactionName, Expansion, Complexity, string, string, string?][] = [
  ['The Arborec', 'base', 2, '#8ca675', 'https://twilight-imperium.fandom.com/wiki/The_Arborec', new URL('../assets/img/factions/ARBOREC.webp', import.meta.url).href],
  ['The Barony of Letnev', 'base', 1, '#ad7991', 'https://twilight-imperium.fandom.com/wiki/The_Barony_of_Letnev', new URL('../assets/img/factions/BARONY.webp', import.meta.url).href],
  ['The Clan of Saar', 'base', 2, '#d2a075', 'https://twilight-imperium.fandom.com/wiki/The_Clan_of_Saar', new URL('../assets/img/factions/SAAR.webp', import.meta.url).href],
  ['The Embers of Muaat', 'base', 2, '#e77d5d', 'https://twilight-imperium.fandom.com/wiki/The_Embers_of_Muaat', new URL('../assets/img/factions/MUAAT.webp', import.meta.url).href],
  ['The Emirates of Hacan', 'base', 1, '#e2b363', 'https://twilight-imperium.fandom.com/wiki/The_Emirates_of_Hacan', new URL('../assets/img/factions/HACAN.webp', import.meta.url).href],
  ['The Federation of Sol', 'base', 1, '#78a6c4', 'https://twilight-imperium.fandom.com/wiki/The_Federation_of_Sol', new URL('../assets/img/factions/SOL.webp', import.meta.url).href],
  ['The Ghosts of Creuss', 'base', 2, '#7aa9c3', 'https://twilight-imperium.fandom.com/wiki/The_Ghosts_of_Creuss', new URL('../assets/img/factions/GHOSTS.webp', import.meta.url).href],
  ['The L1Z1X Mindnet', 'base', 2, '#9ba6c6', 'https://twilight-imperium.fandom.com/wiki/The_L1Z1X_Mindnet', new URL('../assets/img/factions/L1Z1XArt.webp', import.meta.url).href],
  ['The Mentak Coalition', 'base', 2, '#d89867', 'https://twilight-imperium.fandom.com/wiki/The_Mentak_Coalition', new URL('../assets/img/factions/MENTAK.webp', import.meta.url).href],
  ['The Naalu Collective', 'base', 2, '#9cae79', 'https://twilight-imperium.fandom.com/wiki/The_Naalu_Collective', new URL('../assets/img/factions/NAALU.webp', import.meta.url).href],
  ['The Nekro Virus', 'base', 3, '#cb7273', 'https://twilight-imperium.fandom.com/wiki/The_Nekro_Virus', new URL('../assets/img/factions/NEKRO.webp', import.meta.url).href],
  ['Sardakk N’orr', 'base', 1, '#cd8b67', 'https://twilight-imperium.fandom.com/wiki/Sardakk_N%27orr', new URL('../assets/img/factions/SARDAKK.webp', import.meta.url).href],
  ['The Universities of Jol-Nar', 'base', 3, '#74b3ad', 'https://twilight-imperium.fandom.com/wiki/The_Universities_of_Jol-Nar', new URL('../assets/img/factions/JOLNAR.webp', import.meta.url).href],
  ['The Winnu', 'base', 3, '#be9bc8', 'https://twilight-imperium.fandom.com/wiki/The_Winnu', new URL('../assets/img/factions/WINNU.webp', import.meta.url).href],
  ['The Xxcha Kingdom', 'base', 2, '#9fac77', 'https://twilight-imperium.fandom.com/wiki/The_Xxcha_Kingdom', new URL('../assets/img/factions/XXCHA.webp', import.meta.url).href],
  ['The Yin Brotherhood', 'base', 3, '#c4b38a', 'https://twilight-imperium.fandom.com/wiki/The_Yin_Brotherhood', new URL('../assets/img/factions/YIN.webp', import.meta.url).href],
  ['The Yssaril Tribes', 'base', 2, '#9ab478', 'https://twilight-imperium.fandom.com/wiki/The_Yssaril_Tribes', new URL('../assets/img/factions/YSSARIL.webp', import.meta.url).href],
  ['The Argent Flight', 'pok', 2, '#b8a5cc', 'https://twilight-imperium.fandom.com/wiki/The_Argent_Flight', new URL('../assets/img/factions/ARGENT.webp', import.meta.url).href],
  ['The Empyrean', 'pok', 2, '#a69aca', 'https://twilight-imperium.fandom.com/wiki/The_Empyrean', new URL('../assets/img/factions/EMPYREAN.webp', import.meta.url).href],
  ['The Mahact Gene-Sorcerers', 'pok', 3, '#ca849b', 'https://twilight-imperium.fandom.com/wiki/The_Mahact_Gene-Sorcerers', new URL('../assets/img/factions/MAHACT.webp', import.meta.url).href],
  ['The Naaz-Rokha Alliance', 'pok', 2, '#d0aa72', 'https://twilight-imperium.fandom.com/wiki/The_Naaz-Rokha_Alliance', new URL('../assets/img/factions/NAAZROKHA.webp', import.meta.url).href],
  ['The Nomad', 'pok', 3, '#7db9c1', 'https://twilight-imperium.fandom.com/wiki/The_Nomad', new URL('../assets/img/factions/NOMAD.webp', import.meta.url).href],
  ['The Titans of Ul', 'pok', 2, '#c6a378', 'https://twilight-imperium.fandom.com/wiki/The_Titans_of_Ul', new URL('../assets/img/factions/TITANS.webp', import.meta.url).href],
  ['The Vuil’raith Cabal', 'pok', 3, '#b080a9', 'https://twilight-imperium.fandom.com/wiki/The_Vuil%27Raith_Cabal', new URL('../assets/img/factions/CABAL.webp', import.meta.url).href],
  ['The Council Keleres', 'codex', 2, '#cbb68a', 'https://twilight-imperium.fandom.com/wiki/The_Council_Keleres', new URL('../assets/img/factions/KELERES.webp', import.meta.url).href],
  ['The Crimson Rebellion', 'edge', 3, '#c97575', 'https://twilight-imperium.fandom.com/wiki/The_Crimson_Rebellion', new URL('../assets/img/factions/CRIMSON.webp', import.meta.url).href],
  ['The Deepwrought Scholarate', 'edge', 2, '#79a7b3', 'https://twilight-imperium.fandom.com/wiki/The_Deepwrought_Scholarate', new URL('../assets/img/factions/DEEPWROUGHT.webp', import.meta.url).href],
  ['The Firmament', 'edge', 3, '#b7a4cd', 'https://twilight-imperium.fandom.com/wiki/The_Firmament_/_The_Obsidian', new URL('../assets/img/factions/FIRMAMENT.webp', import.meta.url).href],
  ['Last Bastion', 'edge', 1, '#c7ae83', 'https://twilight-imperium.fandom.com/wiki/Last_Bastion', new URL('../assets/img/factions/BASTION.webp', import.meta.url).href],
  ['The Ral Nel Consortium', 'edge', 2, '#83b39c', 'https://twilight-imperium.fandom.com/wiki/The_Ral_Nel_Consortium', new URL('../assets/img/factions/RALNEL.webp', import.meta.url).href],
];

export const factions: Faction[] = entries.map(([name, expansion, complexity, color, wikiUrl, image]) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
  name,
  expansion,
  complexity,
  color,
  wikiUrl,
  image,
}));

export const factionById = Object.fromEntries(factions.map((faction) => [faction.id, faction]));
