import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from './i18n.ts';
import { iconFor, unitName } from './tips.ts';

type SearchableComp = {
  units?: { name: string }[];
  carry?: { name: string };
};

export type ChampionOption = { name: string; label: string; icon: string | null };

// The champion picker lists every champion in the set with its localized name and icon.
export const championOptions = (lang: Lang): ChampionOption[] =>
  tft.champions.map((champion) => ({
    name: champion.name,
    label: unitName(champion.name, lang),
    icon: iconFor(champion.name),
  }));

// Suggestions narrow by either spelling, and never offer a champion already picked.
export const filterChampionOptions = (options: ChampionOption[], text: string, picked: string[]): ChampionOption[] => {
  const needle = text.trim().toLowerCase();
  return options.filter(
    (option) =>
      !picked.includes(option.name) &&
      (!needle || option.name.toLowerCase().includes(needle) || option.label.toLowerCase().includes(needle)),
  );
};

// A comp matches only when its board holds every picked champion (AND), so
// picking two units narrows to the comps that actually run both together.
export function compMatchesChampions(comp: SearchableComp, champions: string[]): boolean {
  if (!champions.length) return true;
  const names = new Set([...(comp.units ?? []).map((unit) => unit.name), ...(comp.carry ? [comp.carry.name] : [])]);
  return champions.every((name) => names.has(name));
}
