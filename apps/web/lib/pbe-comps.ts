import set19 from '@tftiq/shared/data/set19.json' with { type: 'json' };
import set19Comps from '@tftiq/shared/data/set19-comps.json' with { type: 'json' };
import type { ApiComp, ApiUnit, CompsResponse } from './api';
import type { Lang } from './i18n';
import type { Tier } from './tiers';
import { tierBands } from './pbe-tiers.ts';

// Adapts the MetaTFT PBE scrape into the same ApiComp shape the live tier list
// renders, so /set-19's comps tab can reuse CompsExplorer + CompPanel verbatim.
// Everything the live set gets from editorial curation (tier, style, playstyle,
// augments, tips) is either derived from the measured stats here or left empty
// for the panel to hide; nothing is invented.

const localized = (lang: Lang, en: string, vi: string | null | undefined) => (lang === 'vi' && vi ? vi : en);

// Average placement is the only quality signal PBE has, so it doubles as the tier band; the bands
// are taken from the pool's own spread (lib/pbe-tiers.ts) rather than fixed cut-offs that drift
// with the patch.
const tierOf = tierBands(set19Comps.comps.map((comp) => comp.avg));
const styleOf = (level: number) => (level >= 9 ? 'Fast 9' : level >= 8 ? 'Fast 8' : 'Reroll');

const RUNG_STYLE = [1, 3, 5, 6];
const traitMeta = new Map(set19.traits.map((trait) => [trait.name, trait]));

const unitOf = (unit: (typeof set19Comps.comps)[number]['units'][number], lang: Lang): ApiUnit => ({
  name: unit.name,
  cost: unit.cost,
  icon: unit.icon,
  row: unit.row,
  col: unit.col,
  stars: unit.stars && unit.stars >= 3 ? unit.stars : null,
  items: unit.items.map((item) => ({ name: localized(lang, item.name, item.nameVi), icon: item.icon })),
  locked: unit.locked,
  unlockLabel: unit.unlockLabel,
});

export function pbeCompsResponse(lang: Lang): CompsResponse {
  const comps: ApiComp[] = set19Comps.comps.map((comp) => {
    const head = comp.traits[0];
    const carryUnit = comp.units.find((unit) => unit.api === comp.carry) ?? comp.units[0];
    const title = localized(lang, comp.name, comp.nameVi) || (head ? `${localized(lang, head.name, head.nameVi)} ${head.count}` : `Comp ${comp.id}`);
    const byId = new Map(set19Comps.comps.map((entry) => [entry.id, entry]));
    return {
      slug: String(comp.id),
      title,
      titleVi: comp.nameVi,
      tier: ((comp as any).tier as Tier) ?? tierOf(comp.avg),
      situational: comp.academy?.tier === 'X',
      hidden: false,
      style: comp.academy?.style ?? styleOf(comp.level),
      difficulty: comp.academy?.difficulty ?? 2,
      trend: null,
      votes: 0,
      // "Popular" on PBE means most games, so the play count rides in views.
      views: comp.count,
      avg: comp.avg,
      winRate: (comp as any).winRate ?? null,
      top4Rate: (comp as any).top4Rate ?? null,
      pickRate: (comp as any).pickRate ?? null,
      matchups: comp.counters.map((entry) => {
        const other = byId.get(entry.against);
        return {
          slug: String(entry.against),
          kind: entry.placeChange > 0 ? ('good' as const) : ('bad' as const),
          title: other ? localized(lang, other.name, other.nameVi) : `#${entry.against}`,
          tier: ((other as any)?.tier as Tier) ?? (other ? tierOf(other.avg) : 'C'),
        };
      }),
      playstyle: '',
      units: comp.units.map((unit) => unitOf(unit, lang)),
      traits: comp.traits.map((trait) => {
        const meta = traitMeta.get(trait.name);
        const breakpoints = meta?.breakpoints ?? [];
        return {
          name: trait.name,
          count: trait.count,
          thresholds: breakpoints.map((breakpoint) => breakpoint.count),
          styles: breakpoints.map((_, index) => RUNG_STYLE[Math.min(index, RUNG_STYLE.length - 1)]),
          icon: meta?.icon ?? null,
        };
      }),
      early: comp.early.map((unit) => ({
        name: unit.name,
        cost: unit.cost,
        icon: unit.icon,
        row: null,
        col: null,
        stars: null,
        items: [],
        locked: unit.locked,
        unlockLabel: unit.unlockLabel,
      })),
      carry: unitOf(carryUnit, lang),
      cover: null,
      flex: [],
      items: carryUnit.items.map((item) => ({ name: localized(lang, item.name, item.nameVi), icon: item.icon })),
      augments: comp.augments.map((augment) => ({
        name: localized(lang, augment.name, augment.nameVi),
        icon: augment.icon,
      })),
      tips: comp.tips,
      stages: comp.stages,
      alt: [],
      levelNine: [],
      augmentTypes: comp.augmentTypes,
      pbeCurve: comp.curve,
    };
  });
  return { patch: { version: set19.set.patch, updated: set19Comps.updated }, set: 19, comps };
}