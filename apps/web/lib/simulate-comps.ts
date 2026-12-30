import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import type { Lang } from './i18n';

export type SimulateCompUnit = {
  name: string;
  row: number;
  col: number;
  star: number;
  items: string[];
};

export type SimulateComp = {
  id: string;
  label: string;
  units: SimulateCompUnit[];
};

// Summon pseudo-units are spawned by traits, so they are not fielded in a setup.
const SUMMONS = new Set(['Infernal Idol', 'Maracas', 'Ukelele']);

// The simulator's Set 19 catalog has one Akali; the live list's True Damage entry is an alias.
const unitName = (name: string) => (name === 'Akali (True Damage)' ? 'Akali' : name);

export const compStar = (stars: number | null | undefined) => (stars && stars >= 3 ? 3 : 2);

export function simulateComps(lang: Lang): SimulateComp[] {
  return meta.comps.map((comp) => ({
    id: comp.slug,
    label: `${comp.tier} · ${(lang === 'vi' && comp.titleVi) || comp.title}`,
    units: comp.units
      .filter((unit) => !SUMMONS.has(unit.name))
      .map((unit) => ({
        name: unitName(unit.name),
        row: unit.row,
        col: unit.col,
        star: compStar((unit as { stars?: number | null }).stars),
        items: Array.isArray(unit.items) ? [...unit.items] : [],
      })),
  }));
}
