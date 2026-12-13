// Riot's Team Planner code, the string the in-game "Paste Team" button reads:
// "02" + ten 3-character champion slots + "TFTSet<number>", padded with zeroes.
// It carries champions only — no items, stars or hex positions — so a pasted
// code reproduces the roster, not the board.
//
// The slot numbers are a hand-out from Riot: one table per set, not derivable
// from the catalog. `team-code.test.ts` reads `set.json` and `tft.json` and goes
// red when the table no longer matches the live set or its champions, so a stale
// table stops in CI instead of pasting a code the game rejects.
export const TEAM_CODE_SET = 19;
const TABLE: Record<string, string> = {
  ahri: '3e9',
  akalikda: '3ec',
  akalitruedamage: '3ea',
  alistar: '3ed',
  alune: '3ee',
  amumu: '3ef',
  annie: '3f0',
  aphelios: '3f1',
  ashe: '3f2',
  aurora: '3f3',
  bard: '3f4',
  baronnashor: '3f5',
  braum: '3f6',
  briar: '3f7',
  camille: '3f8',
  draven: '3fa',
  drmundo: '3fb',
  ekko: '3fc',
  elise: '3fd',
  evelynn: '3fe',
  ezreal: '3ff',
  galio: '400',
  garen: '401',
  gnar: '402',
  gragas: '403',
  graves: '449',
  gwen: '404',
  illaoi: '405',
  janna: '406',
  jax: '407',
  jhin: '408',
  jinx: '409',
  kaisa: '40a',
  karthus: '40b',
  katarina: '40c',
  kayle: '40d',
  kayn: '40e',
  kennen: '40f',
  kobuko: '410',
  ksante: '411',
  leesin: '44f',
  leona: '412',
  lillia: '413',
  locke: '414',
  lucian: '415',
  lulu: '416',
  lux: '417',
  malzahar: '418',
  mel: '419',
  missfortune: '41a',
  mordekaiser: '44b',
  nasus: '44a',
  neeko: '41c',
  nidalee: '41d',
  nunuwillump: '41e',
  olaf: '447',
  pyke: '420',
  qiyana: '421',
  rakan: '448',
  rell: '422',
  renataglasc: '423',
  renekton: '424',
  samira: '425',
  senna: '426',
  seraphine: '427',
  sett: '428',
  shyvana: '429',
  smeech: '42a',
  sona: '42c',
  swain: '42d',
  syndra: '42e',
  taliyah: '42f',
  taric: '430',
  teemo: '431',
  thresh: '432',
  tibbers: '433',
  tristana: '434',
  twistedfate: '435',
  varus: '436',
  vayne: '437',
  vi: '438',
  viego: '439',
  vladimir: '43a',
  wukong: '43b',
  xayah: '43c',
  yasuo: '43d',
  yone: '43e',
  yorick: '43f',
  yunara: '440',
  yuumi: '441',
  zac: '442',
  zeri: '443',
  ziggs: '444',
  zoe: '445',
};

const SLOTS = 10;
// Board pieces the game places like a unit but the planner has no slot for.
const PLACEABLES = new Set(['maracas', 'ukelele', 'infernalidol']);
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export function teamCode(units: readonly { name: string }[]): string | null {
  const slots: string[] = [];
  for (const { name } of units) {
    const slot = TABLE[key(name)];
    if (!slot) {
      // An unknown name is a champion the table has not caught up with, and a
      // code missing it would paste an incomplete team: offer nothing instead.
      if (PLACEABLES.has(key(name))) continue;
      return null;
    }
    if (!slots.includes(slot)) slots.push(slot);
    if (slots.length === SLOTS) break;
  }
  if (!slots.length) return null;
  return `02${slots.join('').padEnd(SLOTS * 3, '0')}TFTSet${TEAM_CODE_SET}`;
}
