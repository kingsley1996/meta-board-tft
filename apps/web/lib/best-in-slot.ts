import bestInSlotRaw from '@tftiq/shared/data/best-in-slot.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from './i18n.ts';
import { itemName, unitName } from './tips.ts';

export type BestInSlotGrade = 'S+' | 'S' | 'A';
export type BestInSlotUnitType = 'AD Ranged' | 'AP Ranged' | 'AD Fighter' | 'AP Fighter' | 'Tank';
export type BestInSlotCategory = 'normal' | 'artifact' | 'emblem' | 'radiant';

export type BestInSlotItem = {
  name: string;
  slug: string;
  display: string;
  icon: string | null;
  category: BestInSlotCategory;
  components: string[];
};

export type BestInSlotUnit = {
  name: string;
  slug: string;
  display: string;
  icon: string | null;
  cost: number;
  type: BestInSlotUnitType;
};

export type BestInSlotComponent = {
  name: string;
  slug: string;
  display: string;
  icon: string | null;
};

export type BestInSlotPair = {
  unit: string;
  item: string;
  score: number;
  place: number;
  count: number;
  delta: number;
  grade: BestInSlotGrade;
};

export type BestInSlotCompHero = {
  unit: string;
  items: { item: string; score: number; grade: BestInSlotGrade }[];
};

export type BestInSlotComp = {
  title: string;
  tier: string | null;
  slug: string | null;
  heroes: BestInSlotCompHero[];
};

export type BestInSlotSource = {
  provider: string;
  patch: string;
  set: number;
  fetchedAt: string;
  sampleGames: number | null;
  tier: string;
  windowDays: number;
  page: string;
};

export type BestInSlotData = {
  source: BestInSlotSource;
  units: BestInSlotUnit[];
  items: BestInSlotItem[];
  components: BestInSlotComponent[];
  pairs: BestInSlotPair[];
  comps: BestInSlotComp[];
};

export const BEST_IN_SLOT = {
  sPlus: 9,
  s: 7,
  a: 4.5,
  maxItemsPerUnit: 6,
  maxUnitsPerItem: 6,
  maxItemsPerCompHero: 3,
  maxHeroesPerComp: 3,
} as const;

export const COMPONENT_ORDER = [
  'B.F. Sword',
  'Recurve Bow',
  'Needlessly Large Rod',
  'Tear Of The Goddess',
  'Chain Vest',
  'Negatron Cloak',
  "Giant's Belt",
  'Sparring Gloves',
  'Spatula',
  'Frying Pan',
] as const;

export function gradeFor(score: number): BestInSlotGrade | null {
  if (score >= BEST_IN_SLOT.sPlus) return 'S+';
  if (score >= BEST_IN_SLOT.s) return 'S';
  if (score >= BEST_IN_SLOT.a) return 'A';
  return null;
}

type RawPair = { unit: string; item: string; score: number; place: number; count: number; delta: number };
type RawComp = {
  title: string;
  tier: string | null;
  slug?: string;
  heroes: { unit: string; items: RawPair[] }[];
};
type RawData = {
  source: BestInSlotSource;
  unitTypes: Record<string, BestInSlotUnitType>;
  pairs: RawPair[];
  comps: RawComp[];
};

const CATEGORY: Record<string, BestInSlotCategory> = {
  completed: 'normal',
  artifact: 'artifact',
  emblem: 'emblem',
  radiant: 'radiant',
};

function buildData(lang: Lang): BestInSlotData {
  const raw = bestInSlotRaw as unknown as RawData;
  const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));
  const itemByName = new Map(tft.items.map((item) => [item.name, item]));

  const item = (name: string): BestInSlotItem | null => {
    const row = itemByName.get(name);
    const category = row ? CATEGORY[row.category] : undefined;
    if (!row || !category) return null;
    return {
      name,
      slug: row.slug,
      display: itemName(name, lang),
      icon: row.icon ?? null,
      category,
      components: Array.isArray(row.composition) ? [...row.composition] : [],
    };
  };

  const pair = (entry: RawPair): BestInSlotPair | null => {
    const grade = gradeFor(entry.score);
    if (!grade) return null;
    return {
      unit: entry.unit,
      item: entry.item,
      score: entry.score,
      place: entry.place,
      count: entry.count,
      delta: entry.delta,
      grade,
    };
  };

  const items = new Map<string, BestInSlotItem>();
  const pairs: BestInSlotPair[] = [];
  for (const entry of raw.pairs) {
    const itemRow = item(entry.item);
    const next = pair(entry);
    const champion = championByName.get(entry.unit);
    if (!itemRow || !next || !champion) continue;
    items.set(itemRow.name, itemRow);
    pairs.push(next);
  }

  const units: BestInSlotUnit[] = Object.entries(raw.unitTypes).flatMap(([name, type]) => {
    const champion = championByName.get(name);
    if (!champion) return [];
    return [{ name, slug: champion.slug, display: unitName(name, lang), icon: champion.icon ?? null, cost: champion.cost, type }];
  });

  const comps: BestInSlotComp[] = raw.comps.flatMap((comp) => {
    const heroes = comp.heroes.flatMap((hero) => {
      const entries = hero.items.flatMap((entry) => {
        const next = pair(entry);
        if (!next || !items.has(next.item)) return [];
        const itemRow = items.get(next.item)!;
        if (!itemRow) return [];
        return [{ item: next.item, score: next.score, grade: next.grade }];
      });
      return entries.length ? [{ unit: hero.unit, items: entries }] : [];
    });
    return heroes.length ? [{ title: comp.title, tier: comp.tier, slug: comp.slug ?? null, heroes }] : [];
  });

  const components = COMPONENT_ORDER.flatMap((name) => {
    const row = itemByName.get(name);
    return row ? [{ name, slug: row.slug, display: itemName(name, lang), icon: row.icon ?? null }] : [];
  });

  return {
    source: raw.source,
    units,
    items: [...items.values()].sort((a, b) => a.display.localeCompare(b.display, lang)),
    components,
    pairs,
    comps,
  };
}

const cache = new Map<Lang, BestInSlotData>();

export function getBestInSlotData(lang: Lang): BestInSlotData {
  const cached = cache.get(lang);
  if (cached) return cached;
  const data = buildData(lang);
  cache.set(lang, data);
  return data;
}
