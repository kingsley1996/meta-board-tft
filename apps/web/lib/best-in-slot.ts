import bestInSlotRaw from '@tftiq/shared/data/best-in-slot.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from './i18n.ts';
import { itemName, unitName } from './tips.ts';

export type BestInSlotGrade = 'S+' | 'S' | 'A';
export type BestInSlotUnitType = 'AD Ranged' | 'AP Ranged' | 'AD Fighter' | 'AP Fighter' | 'Tank';
export type BestInSlotCategory = 'normal' | 'artifact' | 'emblem' | 'radiant';
export type BestInSlotView = 'unit' | 'item' | 'comp';
export type BestInSlotSort = 'rating' | 'cost';

export type BestInSlotQueryState = {
  view: BestInSlotView;
  category: 'all' | BestInSlotCategory;
  sort: BestInSlotSort;
  costs: number[];
  unitType: 'all' | BestInSlotUnitType;
  search: string;
  components: string[];
};

export const DEFAULT_BEST_IN_SLOT_QUERY: BestInSlotQueryState = {
  view: 'unit',
  category: 'all',
  sort: 'rating',
  costs: [],
  unitType: 'all',
  search: '',
  components: [],
};

const VIEW_PARAM: Record<string, BestInSlotView> = {
  hero: 'unit',
  unit: 'unit',
  equip: 'item',
  item: 'item',
  team: 'comp',
  comp: 'comp',
};
const VIEW_VALUE: Record<BestInSlotView, string> = { unit: 'hero', item: 'equip', comp: 'team' };
const EQUIP_PARAM: Record<string, 'all' | BestInSlotCategory> = {
  all: 'all',
  artifact: 'artifact',
  common: 'normal',
  normal: 'normal',
  emblem: 'emblem',
  radiant: 'radiant',
};
const EQUIP_VALUE: Record<'all' | BestInSlotCategory, string> = {
  all: 'all',
  normal: 'common',
  artifact: 'artifact',
  emblem: 'emblem',
  radiant: 'radiant',
};
const HERO_TYPE_PARAM: Record<string, 'all' | BestInSlotUnitType> = {
  all: 'all',
  adranged: 'AD Ranged',
  apranged: 'AP Ranged',
  adfighter: 'AD Fighter',
  apfighter: 'AP Fighter',
  tank: 'Tank',
};
const HERO_TYPE_VALUE: Record<'all' | BestInSlotUnitType, string> = {
  all: 'all',
  'AD Ranged': 'ad-ranged',
  'AP Ranged': 'ap-ranged',
  'AD Fighter': 'ad-fighter',
  'AP Fighter': 'ap-fighter',
  Tank: 'tank',
};
const foldToken = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export function parseBestInSlotQuery(params: Record<string, string | string[] | undefined>): BestInSlotQueryState {
  const view = VIEW_PARAM[firstParam(params.view).toLowerCase()] ?? DEFAULT_BEST_IN_SLOT_QUERY.view;
  const category = EQUIP_PARAM[firstParam(params.equip).toLowerCase()] ?? DEFAULT_BEST_IN_SLOT_QUERY.category;
  const sort = firstParam(params.sort).toLowerCase() === 'cost' ? 'cost' : 'rating';
  const costValues = Array.isArray(params.cost) ? params.cost : params.cost ? [params.cost] : [];
  const costs = costValues.flatMap((value) => value.split(',')).map(Number).filter((cost) => cost === 7 || (Number.isInteger(cost) && cost >= 1 && cost <= 5));
  const unitType = HERO_TYPE_PARAM[foldToken(firstParam(params.heroType))] ?? DEFAULT_BEST_IN_SLOT_QUERY.unitType;
  const components = firstParam(params.components)
    .split(',')
    .map((value) => COMPONENT_ORDER.find((component) => foldToken(component) === foldToken(value)))
    .filter((value): value is (typeof COMPONENT_ORDER)[number] => Boolean(value));
  return {
    view,
    category,
    sort,
    costs: [...new Set(costs)],
    unitType,
    search: firstParam(params.q),
    components: [...new Set(components)],
  };
}

export function bestInSlotQueryString(state: BestInSlotQueryState): string {
  const params = new URLSearchParams();
  params.set('view', VIEW_VALUE[state.view]);
  params.set('equip', EQUIP_VALUE[state.category]);
  params.set('sort', state.sort);
  params.set('cost', state.costs.length ? state.costs.join(',') : 'all');
  params.set('heroType', HERO_TYPE_VALUE[state.unitType]);
  if (state.search.trim()) params.set('q', state.search.trim());
  if (state.components.length) params.set('components', state.components.join(','));
  return params.toString();
}

export function bestInSlotHref(lang: Lang, state: BestInSlotQueryState): string {
  return `/${lang}/best-in-slot?${bestInSlotQueryString(state)}`;
}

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

export type BestInSlotArtifactCard = {
  item: BestInSlotItem;
  units: { unit: BestInSlotUnit; pair: BestInSlotPair }[];
  topScore: number;
};

export function getTopArtifacts(lang: Lang, limit = 6, unitLimit = 4): BestInSlotArtifactCard[] {
  const data = getBestInSlotData(lang);
  const itemByName = new Map(data.items.map((item) => [item.name, item]));
  const unitByName = new Map(data.units.map((unit) => [unit.name, unit]));
  const byItem = new Map<string, BestInSlotPair[]>();
  for (const pair of data.pairs) {
    if (itemByName.get(pair.item)?.category !== 'artifact') continue;
    const list = byItem.get(pair.item) ?? [];
    list.push(pair);
    byItem.set(pair.item, list);
  }
  return [...byItem.entries()]
    .map(([itemName, pairs]) => {
      const item = itemByName.get(itemName)!;
      const sorted = [...pairs].sort((a, b) => b.score - a.score || a.unit.localeCompare(b.unit));
      const units = sorted.slice(0, unitLimit).flatMap((pair) => {
        const unit = unitByName.get(pair.unit);
        return unit ? [{ unit, pair }] : [];
      });
      return { item, units, topScore: sorted[0]?.score ?? 0 };
    })
    .filter((card) => card.units.length)
    .sort((a, b) => b.topScore - a.topScore || a.item.display.localeCompare(b.item.display, lang))
    .slice(0, limit);
}
