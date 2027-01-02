import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import { bestInSlotHref, DEFAULT_BEST_IN_SLOT_QUERY, getBestInSlotData, type BestInSlotCategory, type BestInSlotGrade } from './best-in-slot.ts';
import { messages } from './messages.ts';
import type { Lang } from './i18n.ts';
import { lootCategories, lootLocalCards } from './loot.ts';
import { augmentName, augmentRarity, championNameToSlug, itemName, traitName, unitName, unitTraitNames } from './tips.ts';
import { tools } from './tools.ts';
import { translateText } from './translate.ts';

export type SearchKind = 'champion' | 'item' | 'bestInSlot' | 'augment' | 'trait' | 'comp' | 'table' | 'tool';

export type SearchPreviewUnit = {
  name: string;
  icon: string | null;
  cost: number;
  grade: BestInSlotGrade;
};

export type SearchResult = {
  id: string;
  kind: SearchKind;
  name: string;
  subtitle: string;
  icon: string | null;
  href: string;
  preview?: SearchPreviewUnit[];
};

type Entry = SearchResult & { terms: string };

// Table pages are destinations and lead when their own name matches (score 0-3);
// a table that only mentions the query inside its rows stays behind named results.
// Tools lead entities on a tie.
const kindOrder: Record<SearchKind, number> = { table: 0, tool: 1, champion: 2, item: 3, bestInSlot: 4, augment: 5, trait: 6, comp: 7 };
const BEST_IN_SLOT_CATEGORY: Partial<Record<string, BestInSlotCategory>> = {
  completed: 'normal',
  artifact: 'artifact',
  emblem: 'emblem',
  radiant: 'radiant',
};
const tableFirst = (kind: SearchKind, score: number) => (kind === 'table' && score < 4 ? 0 : 1);

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const augmentByName = new Map<string, (typeof tft.augments)[number]>();
for (const augment of tft.augments) {
  const current = augmentByName.get(augment.name);
  if (!current || (augment.rarity ?? 0) > (current.rarity ?? 0)) augmentByName.set(augment.name, augment);
}

const championIcon = (name: string) => tft.champions.find((champion) => champion.name === name)?.icon ?? null;

function buildIndex(lang: Lang): Entry[] {
  const t = messages[lang];
  const entries: Entry[] = [];

  for (const champion of tft.champions) {
    const name = unitName(champion.name, lang);
    const traits = [...champion.traits, ...(champion.traitsVi ?? [])];
    entries.push({
      id: `champion:${champion.slug}`,
      kind: 'champion',
      name,
      subtitle: `${champion.cost} ${t.champion.cost}`,
      icon: champion.icon,
      href: `/${lang}/champions/${championNameToSlug[champion.name]}`,
      terms: normalize([name, champion.name, ...traits].join(' ')),
    });
  }

  const slotData = getBestInSlotData(lang);
  const slotUnitByName = new Map(slotData.units.map((unit) => [unit.name, unit]));
  const slotPairs = new Map<string, { name: string; icon: string | null; cost: number; grade: BestInSlotGrade; score: number }[]>();
  for (const pair of slotData.pairs) {
    const unit = slotUnitByName.get(pair.unit);
    if (!unit) continue;
    const list = slotPairs.get(pair.item) ?? [];
    list.push({ name: unit.display, icon: unit.icon, cost: unit.cost, grade: pair.grade, score: pair.score });
    slotPairs.set(pair.item, list);
  }
  const slotPreview = new Map<string, SearchPreviewUnit[]>();
  for (const [item, list] of slotPairs) {
    slotPreview.set(
      item,
      [...list]
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, lang))
        .slice(0, 4)
        .map(({ name, icon, cost, grade }) => ({ name, icon, cost, grade })),
    );
  }
  for (const item of tft.items) {
    const name = itemName(item.name, lang);
    const category =
      item.category === 'radiant'
        ? t.itemsDb.radiant
        : item.category === 'artifact'
          ? t.itemsDb.ornn
          : item.category === 'emblem'
            ? t.itemsDb.emblems
            : item.category === 'completed'
              ? t.itemsDb.completed
              : t.itemsDb.components;
    entries.push({
      id: `item:${item.slug}`,
      kind: 'item',
      name,
      subtitle: category,
      icon: item.icon,
      href: `/${lang}/items/${item.slug}`,
      terms: normalize([name, item.name, category, item.category].join(' ')),
    });
    const slotCategory = BEST_IN_SLOT_CATEGORY[item.category];
    const preview = slotPreview.get(item.name);
    if (slotCategory && preview?.length) {
      entries.push({
        id: `best-in-slot:${item.slug}`,
        kind: 'bestInSlot',
        name,
        subtitle: `${t.nav.bestInSlot} · ${t.bestInSlot.categories[slotCategory]}`,
        icon: item.icon,
        href: bestInSlotHref(lang, { ...DEFAULT_BEST_IN_SLOT_QUERY, view: 'item', category: slotCategory, search: item.name }),
        preview,
        terms: normalize([name, item.name, category, t.nav.bestInSlot, category].join(' ')),
      });
    }
  }

  for (const augment of augmentByName.values()) {
    const name = augmentName(augment.name, lang);
    entries.push({
      id: `augment:${augment.slug}`,
      kind: 'augment',
      name,
      subtitle: augment.rarity ? augmentRarity[augment.rarity].label[lang] : '',
      icon: augment.icon,
      href: `/${lang}/augments/${augment.slug}`,
      terms: normalize([name, augment.name, augment.rarity ? augmentRarity[augment.rarity].label[lang] : ''].join(' ')),
    });
  }

  for (const trait of tft.traits) {
    const name = traitName(trait.name, lang);
    entries.push({
      id: `trait:${trait.slug}`,
      kind: 'trait',
      name,
      subtitle: '',
      icon: trait.icon,
      href: `/${lang}/traits/${trait.slug}`,
      terms: normalize([name, trait.name].join(' ')),
    });
  }

  for (const comp of meta.comps) {
    const title = lang === 'vi' ? comp.titleVi ?? comp.title : comp.title;
    // The seed's unit rows vary in shape per comp, which folds meta.comps into
    // a union too wide for map's signature — read just the names.
    const unitNames: string[] = [...(comp.units as { name: string }[]).map((unit) => unit.name), String(comp.carry)];
    entries.push({
      id: `comp:${comp.slug}`,
      kind: 'comp',
      name: title,
      subtitle: `${comp.tier} · ${comp.style}`,
      icon: championIcon(comp.carry),
      href: `/${lang}/tierlist/comps/${comp.slug}`,
      terms: normalize(
        [
          title,
          comp.title,
          comp.playstyle,
          comp.playstyleVi ?? '',
          ...unitNames.flatMap((name) => [name, unitName(name, lang), ...unitTraitNames(name, lang)]),
          ...(comp.augments ?? []).flatMap((name) => [name, augmentName(name, lang)]),
        ].join(' '),
      ),
    });
  }

  // The tables hub, one entry per table page (plus the local gold-income card).
  // Rows are search terms too, so an item or champion named inside a table still
  // leads to the page that holds it; the result stays one page, not one row.
  const heading = (name: string) => translateText(lang, 'loot', 'category-heading', name, t.tables.loot.categories[name]);
  entries.push({
    id: 'table:hub',
    kind: 'table',
    name: t.nav.tables,
    subtitle: '',
    icon: null,
    href: `/${lang}/tables`,
    terms: normalize([t.nav.tables, messages.en.nav.tables, messages.vi.nav.tables, 'tables odds loot'].join(' ')),
  });
  for (const category of lootCategories) {
    for (const page of category.pages) {
      const name = translateText(lang, 'loot', 'page-name', page.name);
      const rowText = page.tables.flatMap((table) => [table.title, table.note ?? '', ...table.rows.flatMap((row) => row.map((cell) => cell.value))]);
      const cardText = page.cards.flatMap((group) => [group.heading ?? '', ...group.cards.flatMap((card) => [card.name, card.description ?? '', ...card.items.map((item) => item.name)])]);
      const boardText = page.boards.flatMap((board) => [board.title, ...board.features]);
      entries.push({
        id: `table:${page.slug}`,
        kind: 'table',
        name,
        subtitle: heading(category.heading),
        icon: page.icon,
        href: `/${lang}/tables/${page.slug}`,
        terms: normalize([name, page.name, page.title, page.category ?? '', heading(category.heading), messages.en.nav.tables, messages.vi.nav.tables, ...page.owners.flatMap((owner) => [owner.name, owner.description ?? '']), ...rowText, ...cardText, ...boardText].join(' ')),
      });
    }
  }
  for (const card of lootLocalCards) {
    const name = translateText(lang, 'loot', 'card-name', card.name, t.tables.loot.cardNames[card.name]);
    entries.push({
      id: `table:${card.slug}`,
      kind: 'table',
      name,
      subtitle: heading(card.category),
      icon: card.icon,
      href: `/${lang}/tables/${card.slug}`,
      terms: normalize([name, card.name, card.category, heading(card.category), messages.en.nav.tables, messages.vi.nav.tables].join(' ')),
    });
  }

  for (const tool of tools) {
    entries.push({
      id: `tool:${tool.id}`,
      kind: 'tool',
      name: t.nav[tool.label],
      subtitle: t.nav.tools,
      icon: null,
      href: `/${lang}${tool.href}`,
      terms: normalize([t.nav[tool.label], messages.en.nav[tool.label], tool.id, tool.href, messages.en.nav.tools, messages.vi.nav.tools].join(' ')),
    });
  }

  return entries;
}

const indexes = new Map<Lang, Entry[]>();

function score(entry: Entry, query: string): number {
  const names = normalize(entry.name);
  if (names === query) return 0;
  if (names.startsWith(query)) return 1;
  if (names.split(' ').some((word) => word.startsWith(query))) return 2;
  if (names.includes(query)) return 3;
  return entry.terms.includes(query) ? 4 : 9;
}

export function search(lang: Lang, rawQuery: string): SearchResult[] {
  const query = normalize(rawQuery);
  if (!query) return [];
  const index = indexes.get(lang) ?? buildIndex(lang);
  indexes.set(lang, index);
  const matches = index
    .map((entry) => ({ entry, score: score(entry, query) }))
    .filter(({ score }) => score < 9);
  // If a table page is named for the query, do not also show unrelated tables that
  // merely mention the same words in their rows (e.g. True Damage).
  const namedTable = matches.some(({ entry, score }) => entry.kind === 'table' && score < 4);
  return matches
    .filter(({ entry, score }) => !namedTable || entry.kind !== 'table' || score < 4)
    .sort(
      (a, b) =>
        tableFirst(a.entry.kind, a.score) - tableFirst(b.entry.kind, b.score) ||
        a.score - b.score ||
        kindOrder[a.entry.kind] - kindOrder[b.entry.kind] ||
        a.entry.name.localeCompare(b.entry.name, lang)
    )
    .slice(0, 18)
    .map(({ entry: { terms: _terms, ...result } }) => result);
}
