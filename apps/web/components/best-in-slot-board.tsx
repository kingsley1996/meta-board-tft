'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CostDots, ItemTile, UnitHex, tierColor } from '@/components/ui';
import {
  BEST_IN_SLOT,
  bestInSlotQueryString,
  DEFAULT_BEST_IN_SLOT_QUERY,
  type BestInSlotCategory,
  type BestInSlotComp,
  type BestInSlotData,
  type BestInSlotGrade,
  type BestInSlotItem,
  type BestInSlotPair,
  type BestInSlotQueryState,
  type BestInSlotUnit,
  type BestInSlotUnitType,
  type BestInSlotView,
  type BestInSlotSort,
} from '@/lib/best-in-slot';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import type { Tier } from '@/lib/tiers';

type View = BestInSlotView;
type Sort = BestInSlotSort;
type CategoryFilter = 'all' | BestInSlotCategory;
type TypeFilter = 'all' | BestInSlotUnitType;

const CATEGORY_TABS: CategoryFilter[] = ['all', 'normal', 'artifact', 'emblem', 'radiant'];
const COSTS = [1, 2, 3, 4, 5, 7];
const UNIT_TYPES: BestInSlotUnitType[] = ['AD Ranged', 'AP Ranged', 'AD Fighter', 'AP Fighter', 'Tank'];

const fold = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const foldPossessive = (value: string) => fold(value.replace(/['’]s\b/gi, ''));
const compact = (value: string) => value.replace(/\s+/g, '');
const hit = (haystack: string, needle: string) =>
  !needle ||
  fold(haystack).includes(needle) ||
  foldPossessive(haystack).includes(needle) ||
  (compact(needle) !== '' && compact(fold(haystack)).includes(compact(needle)));

const GRADE_TONE: Record<BestInSlotGrade, string> = {
  'S+': 'border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-on-brand)]',
  S: 'border-[var(--color-tier-a)] bg-[var(--color-tier-a)] text-[#160b05]',
  A: 'border-[var(--color-tier-b)] bg-[var(--color-tier-b)] text-[#160b05]',
};

function GradeBadge({ grade }: { grade: BestInSlotGrade }) {
  return (
    <span
      className={`pointer-events-none absolute -top-1.5 -right-1.5 z-10 inline-flex h-[18px] min-w-[23px] items-center justify-center rounded-md border px-1 font-display text-[10px] leading-none font-bold shadow-[0_2px_5px_rgba(0,0,0,0.55)] ring-2 ring-page ${GRADE_TONE[grade]}`}
    >
      {grade}
    </span>
  );
}

function UnitLink({ unit, lang, size }: { unit: BestInSlotUnit; lang: Lang; size: number }) {
  return (
    <Link
      href={`/${lang}/champions/${unit.slug}`}
      aria-label={unit.display}
      title={unit.display}
      className="smooth relative block shrink-0 hover:brightness-110"
    >
      <UnitHex name={unit.display} cost={unit.cost} icon={unit.icon} size={size} />
    </Link>
  );
}

function ItemLink({
  item,
  lang,
  size,
  grade,
  score,
}: {
  item: BestInSlotItem;
  lang: Lang;
  size: number;
  grade?: BestInSlotGrade;
  score?: number;
}) {
  return (
    <span
      className="relative inline-flex shrink-0"
      title={score != null ? `${item.display} · ${grade ?? ''} (${score.toFixed(2)})` : item.display}
    >
      <ItemTile name={item.name} icon={item.icon} size={size} href={`/${lang}/items/${item.slug}`} />
      {grade ? <GradeBadge grade={grade} /> : null}
    </span>
  );
}

function UnitItems({ items, lang }: { items: { pair: BestInSlotPair; item: BestInSlotItem }[]; lang: Lang }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2">
      {items.map(({ pair, item }) => (
        <div key={pair.item} className="flex w-[58px] flex-col items-center gap-1">
          <ItemLink item={item} lang={lang} size={40} grade={pair.grade} score={pair.score} />
          <span className="w-full truncate text-center text-[10px] leading-tight text-mist" title={item.display}>
            {item.display}
          </span>
        </div>
      ))}
    </div>
  );
}

function UnitCard({ unit, items, lang, t }: { unit: BestInSlotUnit; items: { pair: BestInSlotPair; item: BestInSlotItem }[]; lang: Lang; t: (typeof messages)['en']['bestInSlot'] }) {
  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="grid gap-4 md:grid-cols-[210px_minmax(0,1fr)] md:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <UnitLink unit={unit} lang={lang} size={50} />
          <div className="min-w-0">
            <Link href={`/${lang}/champions/${unit.slug}`} className="smooth font-display text-base font-semibold text-fog hover:text-brand">
              {unit.display}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <CostDots cost={unit.cost} />
              <span className="text-[11px] text-mist">{t.unitTypes[unit.type]}</span>
            </div>
          </div>
        </div>
        <UnitItems items={items} lang={lang} />
      </div>
    </article>
  );
}

function ItemCard({
  item,
  units,
  lang,
  t,
}: {
  item: BestInSlotItem;
  units: { pair: BestInSlotPair; unit: BestInSlotUnit }[];
  lang: Lang;
  t: (typeof messages)['en']['bestInSlot'];
}) {
  return (
    <article id={`item-${item.slug}`} className="scroll-mt-24 rounded-xl border border-line bg-panel p-4">
      <div className="grid gap-4 md:grid-cols-[210px_minmax(0,1fr)] md:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <ItemLink item={item} lang={lang} size={48} />
          <div className="min-w-0">
            <Link href={`/${lang}/items/${item.slug}`} className="smooth block truncate font-display text-base font-semibold text-fog hover:text-brand">
              {item.display}
            </Link>
            <span className="text-[11px] text-mist">{t.categories[item.category]}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-2">
          {units.map(({ pair, unit }) => (
            <div key={unit.name} className="flex w-[58px] flex-col items-center gap-1">
              <span className="relative inline-flex shrink-0">
                <UnitLink unit={unit} lang={lang} size={42} />
                <GradeBadge grade={pair.grade} />
              </span>
              <span className="w-full truncate text-center text-[10px] leading-tight text-mist" title={unit.display}>
                {unit.display}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function CompCard({
  comp,
  heroes,
  lang,
  t,
}: {
  comp: BestInSlotComp;
  heroes: { unit: BestInSlotUnit; items: { item: BestInSlotItem; score: number; grade: BestInSlotGrade }[] }[];
  lang: Lang;
  t: (typeof messages)['en']['bestInSlot'];
}) {
  const color = comp.tier ? tierColor[comp.tier as Tier] ?? 'var(--color-mist)' : 'var(--color-mist)';
  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="flex flex-wrap items-center gap-2">
        {comp.tier ? (
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border px-1.5 font-display text-xs font-bold" style={{ borderColor: color, color }}>
            {comp.tier}
          </span>
        ) : null}
        {comp.slug ? (
          <Link href={`/${lang}/tierlist/comps/${comp.slug}`} className="smooth font-display text-base font-semibold text-fog hover:text-brand">
            {comp.title}
          </Link>
        ) : (
          <span className="font-display text-base font-semibold text-fog">{comp.title}</span>
        )}
        <span className="text-[11px] text-mist">{t.comps}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {heroes.map(({ unit, items }) => (
          <div key={unit.name} className="flex items-center gap-2 rounded-lg border border-line/70 bg-page/50 px-2 py-2">
            <UnitLink unit={unit} lang={lang} size={36} />
            <div className="flex flex-wrap items-center gap-1.5">
              {items.map(({ item, grade, score }) => (
                <ItemLink key={item.name} item={item} lang={lang} size={30} grade={grade} score={score} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export function BestInSlotBoard({ data, lang, initial = DEFAULT_BEST_IN_SLOT_QUERY }: { data: BestInSlotData; lang: Lang; initial?: BestInSlotQueryState }) {
  const t = messages[lang].bestInSlot;
  const [view, setView] = useState<View>(initial.view);
  const [sort, setSort] = useState<Sort>(initial.sort);
  const [query, setQuery] = useState(initial.search);
  const [costs, setCosts] = useState<number[]>(initial.costs);
  const [unitType, setUnitType] = useState<TypeFilter>(initial.unitType);
  const [category, setCategory] = useState<CategoryFilter>(initial.category);
  const [components, setComponents] = useState<string[]>(initial.components);
  const [method, setMethod] = useState(false);

  useEffect(() => {
    const params = bestInSlotQueryString({ view, category, sort, costs, unitType, search: query, components });
    const next = `${window.location.pathname}?${params}${window.location.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== next) {
      window.history.replaceState(null, '', next);
    }
  }, [view, category, sort, costs, unitType, query, components]);

  const maps = useMemo(() => {
    const itemByName = new Map(data.items.map((item) => [item.name, item]));
    const unitByName = new Map(data.units.map((unit) => [unit.name, unit]));
    const pairsByUnit = new Map<string, BestInSlotPair[]>();
    const pairsByItem = new Map<string, BestInSlotPair[]>();
    for (const pair of data.pairs) {
      if (!pairsByUnit.has(pair.unit)) pairsByUnit.set(pair.unit, []);
      pairsByUnit.get(pair.unit)!.push(pair);
      if (!pairsByItem.has(pair.item)) pairsByItem.set(pair.item, []);
      pairsByItem.get(pair.item)!.push(pair);
    }
    return { itemByName, unitByName, pairsByUnit, pairsByItem };
  }, [data]);

  const needle = fold(query.trim());
  const itemPasses = (item: BestInSlotItem) =>
    (category === 'all' || item.category === category) &&
    (!components.length || components.some((component) => item.components.includes(component)));
  const unitPasses = (unit: BestInSlotUnit) =>
    (!costs.length || costs.includes(unit.cost)) && (unitType === 'all' || unit.type === unitType);
  const pairMatchesSearch = (item: BestInSlotItem, unit?: BestInSlotUnit) =>
    hit(item.display, needle) || item.name.toLowerCase().includes(needle) || (unit ? hit(unit.display, needle) || unit.name.toLowerCase().includes(needle) : false);

  const unitRows = useMemo(() => {
    const rows: { unit: BestInSlotUnit; items: { pair: BestInSlotPair; item: BestInSlotItem }[]; topScore: number }[] = [];
    for (const unit of data.units) {
      if (!unitPasses(unit)) continue;
      const unitHit = hit(`${unit.display} ${unit.name}`, needle);
      const items = (maps.pairsByUnit.get(unit.name) ?? [])
        .filter((pair) => {
          const item = maps.itemByName.get(pair.item);
          if (!item || !itemPasses(item)) return false;
          return !needle || unitHit || pairMatchesSearch(item);
        })
        .sort((a, b) => b.score - a.score || a.item.localeCompare(b.item))
        .slice(0, BEST_IN_SLOT.maxItemsPerUnit)
        .flatMap((pair) => {
          const item = maps.itemByName.get(pair.item);
          return item ? [{ pair, item }] : [];
        });
      if (!items.length) continue;
      rows.push({ unit, items, topScore: items[0]!.pair.score });
    }
    return rows.sort((a, b) =>
      sort === 'cost'
        ? b.unit.cost - a.unit.cost || b.topScore - a.topScore || a.unit.display.localeCompare(b.unit.display, lang)
        : b.topScore - a.topScore || b.unit.cost - a.unit.cost || a.unit.display.localeCompare(b.unit.display, lang),
    );
  }, [data, maps, needle, costs, unitType, category, components, sort, lang]);

  const itemRows = useMemo(() => {
    const rows: { item: BestInSlotItem; units: { pair: BestInSlotPair; unit: BestInSlotUnit }[]; topScore: number; topCost: number }[] = [];
    for (const item of data.items) {
      if (!itemPasses(item)) continue;
      const itemHit = hit(`${item.display} ${item.name}`, needle);
      const units = (maps.pairsByItem.get(item.name) ?? [])
        .filter((pair) => {
          const unit = maps.unitByName.get(pair.unit);
          if (!unit || !unitPasses(unit)) return false;
          return !needle || itemHit || pairMatchesSearch(item, unit);
        })
        .sort((a, b) => b.score - a.score || a.unit.localeCompare(b.unit))
        .slice(0, BEST_IN_SLOT.maxUnitsPerItem)
        .flatMap((pair) => {
          const unit = maps.unitByName.get(pair.unit);
          return unit ? [{ pair, unit }] : [];
        });
      if (!units.length) continue;
      rows.push({
        item,
        units,
        topScore: units[0]!.pair.score,
        topCost: Math.max(...units.map(({ unit }) => unit.cost)),
      });
    }
    return rows.sort((a, b) =>
      sort === 'cost'
        ? b.topCost - a.topCost || b.topScore - a.topScore || a.item.display.localeCompare(b.item.display, lang)
        : b.topScore - a.topScore || a.item.display.localeCompare(b.item.display, lang),
    );
  }, [data, maps, needle, costs, unitType, category, components, sort, lang]);

  const compRows = useMemo(() => {
    const rows: { comp: BestInSlotComp; heroes: { unit: BestInSlotUnit; items: { item: BestInSlotItem; score: number; grade: BestInSlotGrade }[] }[]; topScore: number; topCost: number }[] = [];
    for (const comp of data.comps) {
      const compHit = hit(comp.title, needle);
      const heroes = comp.heroes
        .flatMap((hero) => {
          const unit = maps.unitByName.get(hero.unit);
          if (!unit || !unitPasses(unit)) return [];
          const unitHit = hit(`${unit.display} ${unit.name}`, needle);
          const items = hero.items
            .filter(({ item: name }) => {
              const item = maps.itemByName.get(name);
              if (!item || !itemPasses(item)) return false;
              return !needle || compHit || unitHit || hit(`${item.display} ${item.name}`, needle);
            })
            .slice(0, BEST_IN_SLOT.maxItemsPerCompHero)
            .flatMap((entry) => {
              const item = maps.itemByName.get(entry.item);
              return item ? [{ item, score: entry.score, grade: entry.grade }] : [];
            });
          return items.length ? [{ unit, items }] : [];
        })
        .slice(0, BEST_IN_SLOT.maxHeroesPerComp);
      if (!heroes.length) continue;
      rows.push({
        comp,
        heroes,
        topScore: Math.max(...heroes.flatMap((hero) => hero.items.map((entry) => entry.score))),
        topCost: Math.max(...heroes.map((hero) => hero.unit.cost)),
      });
    }
    return rows.sort((a, b) =>
      sort === 'cost'
        ? b.topCost - a.topCost || b.topScore - a.topScore || a.comp.title.localeCompare(b.comp.title, lang)
        : b.topScore - a.topScore || a.comp.title.localeCompare(b.comp.title, lang),
    );
  }, [data, maps, needle, costs, unitType, category, components, sort, lang]);

  const shown = view === 'unit' ? unitRows : view === 'item' ? itemRows : compRows;
  const total = view === 'unit' ? data.units.length : view === 'item' ? data.items.length : data.comps.length;
  const fetched = new Date(data.source.fetchedAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const pill = (active: boolean) =>
    `smooth rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
      active ? 'border-brand bg-brand text-on-brand' : 'border-line bg-panel text-mist hover:border-brand'
    }`;
  const smallPill = (active: boolean) =>
    `smooth rounded-full border px-3 py-1 text-[11px] font-semibold ${
      active ? 'border-brand bg-brand text-on-brand' : 'border-line bg-page text-mist hover:border-brand'
    }`;
  const toggleComponent = (name: string) =>
    setComponents((previous) => (previous.includes(name) ? previous.filter((value) => value !== name) : [...previous, name]));

  return (
    <div className="flex flex-col gap-5">
      <header data-section="page-head" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.2em] text-brand uppercase">{t.kicker}</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-fog md:text-4xl">{t.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => setMethod((value) => !value)}
            aria-expanded={method}
            className="smooth inline-flex min-h-9 items-center rounded-lg border border-line bg-panel px-3 text-xs font-semibold text-mist hover:border-brand hover:text-fog"
          >
            {method ? t.methodClose : t.methodOpen}
          </button>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-mist">{t.sub}</p>
        <p className="text-[11px] tracking-wide text-mist/80 uppercase">{t.source(data.source.patch, fetched)}</p>
        {method ? (
          <div className="rounded-xl border border-line bg-panel p-4 text-xs leading-relaxed text-mist">
            <ul className="flex list-disc flex-col gap-1.5 pl-4">
              {t.method.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.viewLabel}>
            {(
              [
                ['unit', t.viewUnit],
                ['item', t.viewItem],
                ['comp', t.viewComp],
              ] as const
            ).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={pill(view === key)}>
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.search}
            className="smooth h-9 min-w-[220px] flex-1 rounded-lg border border-line bg-page px-3 text-sm text-fog placeholder:text-mist"
          />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-mist uppercase">{t.sortLabel}</span>
            {(
              [
                ['rating', t.sortRating],
                ['cost', t.sortCost],
              ] as const
            ).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)} className={pill(sort === key)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[10px] font-semibold tracking-[0.18em] text-mist uppercase">{t.unit}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" aria-pressed={!costs.length} onClick={() => setCosts([])} className={smallPill(!costs.length)}>
              {t.costAll}
            </button>
            {COSTS.map((cost) => (
              <button
                key={cost}
                type="button"
                aria-pressed={costs.includes(cost)}
                onClick={() => setCosts((previous) => (previous.includes(cost) ? previous.filter((value) => value !== cost) : [...previous, cost]))}
                className={smallPill(costs.includes(cost))}
              >
                {cost}
              </button>
            ))}
          </div>
          <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" aria-pressed={unitType === 'all'} onClick={() => setUnitType('all')} className={smallPill(unitType === 'all')}>
              {t.typeAll}
            </button>
            {UNIT_TYPES.map((type) => (
              <button key={type} type="button" aria-pressed={unitType === type} onClick={() => setUnitType(type)} className={smallPill(unitType === type)}>
                {t.unitTypes[type]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line/70 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-mist uppercase">{t.item}</span>
            {CATEGORY_TABS.map((key) => (
              <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)} className={smallPill(category === key)}>
                {t.categories[key]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-mist uppercase">{t.components}</span>
            {data.components.map((component) => {
              const active = components.includes(component.name);
              return (
                <button
                  key={component.name}
                  type="button"
                  aria-label={component.display}
                  aria-pressed={active}
                  title={component.display}
                  onClick={() => toggleComponent(component.name)}
                  className={`smooth rounded-lg p-0.5 ${active ? 'bg-brand/15 ring-2 ring-brand' : 'hover:bg-util/70'}`}
                >
                  <ItemTile name={component.name} icon={component.icon} size={28} />
                </button>
              );
            })}
            {components.length ? (
              <button type="button" onClick={() => setComponents([])} className="smooth ml-1 text-[11px] font-semibold text-mist underline decoration-dotted underline-offset-2 hover:text-fog">
                {t.componentsClear}
              </button>
            ) : null}
          </div>
        </div>

        <p className="text-xs text-mist">{t.result(shown.length, total)}</p>
      </div>

      <section data-section="best-in-slot" className="flex flex-col gap-3">
        {view === 'unit' && unitRows.map(({ unit, items }) => <UnitCard key={unit.name} unit={unit} items={items} lang={lang} t={t} />)}
        {view === 'item' && itemRows.map(({ item, units }) => <ItemCard key={item.name} item={item} units={units} lang={lang} t={t} />)}
        {view === 'comp' &&
          compRows.map(({ comp, heroes }) => <CompCard key={comp.title} comp={comp} heroes={heroes} lang={lang} t={t} />)}
        {shown.length === 0 ? (
          <p className="rounded-xl border border-line bg-panel p-8 text-center text-sm text-mist">{t.noMatch}</p>
        ) : null}
      </section>
    </div>
  );
}
