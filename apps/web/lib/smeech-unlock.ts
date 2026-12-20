import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import set19 from '@tftiq/shared/data/set19.json' with { type: 'json' };
import type { Lang } from './i18n.ts';

// Smeech unlocks at level 9 with 9 active non-unique traits (patch 19.1, see
// docs/SET19-PREP.md). A non-unique trait is one carried by at least two
// champions; single-champion traits never count toward the quest.

export type BoardUnit = { name: string; stars: number };
export type TraitTier = { name: string; need: number };
export type TraitStatus = TraitTier & { count: number; active: boolean };
export type BoardStatus = { traits: TraitStatus[]; active: TraitStatus[]; close: TraitStatus[]; activeCount: number };

export const SMEECH_NAME = 'Smeech';
export const UNLOCK_LEVEL = 9;
export const UNLOCK_ACTIVE_TRAITS = 9;
export const DEFAULT_STARS = 2;
export const MAX_STARS = 3;

export const boardCapacity = (level: number) => Math.max(0, Math.min(level, 11));
export const canUnlockSmeech = (level: number, activeCount: number) =>
  level >= UNLOCK_LEVEL && activeCount >= UNLOCK_ACTIVE_TRAITS;

const championsByName = new Map(tft.champions.map((champion) => [champion.name, champion]));

const carrierCount = new Map<string, number>();
for (const champion of tft.champions) {
  for (const trait of champion.traits) carrierCount.set(trait, (carrierCount.get(trait) ?? 0) + 1);
}

// Collab rotates its roster every game, so the catalog cannot count its
// carriers; it is left out even though it has normal breakpoints.
export const countedTraits: TraitTier[] = tft.traits.flatMap((trait) => {
  if (trait.name === 'Collab') return [];
  if ((carrierCount.get(trait.name) ?? 0) < 2) return [];
  const thresholds = (trait.thresholds ?? []).filter((value) => typeof value === 'number');
  if (!thresholds.length) return [];
  return [{ name: trait.name, need: Math.min(...thresholds) }];
});

const traitNeed = new Map(countedTraits.map((trait) => [trait.name, trait.need]));

type Unlock = { en: string; vi: string | null; levelRequired?: number | null };

const set19ByIcon = new Map(set19.champions.map((champion) => [champion.icon, champion]));
const questByChampion = new Map<string, Unlock>();
for (const champion of tft.champions) {
  const unlock = set19ByIcon.get(champion.icon)?.unlock as Unlock | null | undefined;
  if (unlock) questByChampion.set(champion.name, unlock);
}

const viNameCount = new Map<string, number>();
for (const champion of tft.champions) {
  if (champion.nameVi) viNameCount.set(champion.nameVi, (viNameCount.get(champion.nameVi) ?? 0) + 1);
}

const displayName = (champion: (typeof tft.champions)[number], lang: Lang) =>
  lang === 'vi' && champion.nameVi && viNameCount.get(champion.nameVi) === 1 ? champion.nameVi : champion.name;

export function unlockQuest(name: string, lang: Lang): string | null {
  const unlock = questByChampion.get(name);
  if (!unlock) return null;
  return lang === 'vi' && unlock.vi ? unlock.vi : unlock.en;
}

export type SmeechChampion = {
  name: string;
  display: string;
  cost: number;
  icon: string | null;
  traits: string[];
  locked: boolean;
  unlockLabel: string | null;
};

export function smeechChampions(lang: Lang): SmeechChampion[] {
  const locale = lang === 'vi' ? 'vi' : 'en';
  return tft.champions
    .filter((champion) => champion.name !== SMEECH_NAME)
    .map((champion) => {
      const label = unlockQuest(champion.name, lang);
      return {
        name: champion.name,
        display: displayName(champion, lang),
        cost: champion.cost,
        icon: champion.icon,
        traits: champion.traits,
        locked: label !== null,
        unlockLabel: label,
      };
    })
    .sort((a, b) => a.cost - b.cost || a.display.localeCompare(b.display, locale));
}

export function smeechTarget(lang: Lang) {
  const champion = championsByName.get(SMEECH_NAME)!;
  const unlock = questByChampion.get(SMEECH_NAME);
  return {
    name: champion.name,
    display: displayName(champion, lang),
    cost: champion.cost,
    icon: champion.icon,
    traits: champion.traits,
    unlockLabel: unlock ? (lang === 'vi' && unlock.vi ? unlock.vi : unlock.en) : null,
    levelRequired: unlock?.levelRequired ?? UNLOCK_LEVEL,
  };
}

export function evaluateBoard(board: BoardUnit[]): BoardStatus {
  const counts = new Map<string, number>();
  for (const unit of board) {
    const champion = championsByName.get(unit.name);
    if (!champion) continue;
    for (const trait of champion.traits) {
      if (!traitNeed.has(trait)) continue;
      // K/DA activates from the team's total K/DA star level, not the unit count.
      const amount = trait === 'K/DA' ? Math.max(1, unit.stars) : 1;
      counts.set(trait, (counts.get(trait) ?? 0) + amount);
    }
  }
  const traits = countedTraits.map(({ name, need }) => {
    const count = counts.get(name) ?? 0;
    return { name, count, need, active: count >= need };
  });
  const active = traits.filter((trait) => trait.active);
  const close = traits
    .filter((trait) => !trait.active && trait.count > 0)
    .sort((a, b) => b.count / b.need - a.count / a.need || b.count - a.count);
  return { traits, active, close, activeCount: active.length };
}

export type SuggestionAction =
  | { kind: 'add'; unit: BoardUnit }
  | { kind: 'swap'; from: string; unit: BoardUnit }
  | { kind: 'upgrade'; name: string; stars: number };

export type Suggestion = {
  action: SuggestionAction;
  board: BoardUnit[];
  count: number;
  delta: number;
  gained: string[];
  locked: boolean;
};

export function suggestChanges(board: BoardUnit[], level: number, limit = 6): Suggestion[] {
  const current = evaluateBoard(board);
  const currentActive = new Set(current.active.map((trait) => trait.name));
  const onBoard = new Set(board.map((unit) => unit.name));
  const capacity = boardCapacity(level);
  const results: Suggestion[] = [];

  const push = (action: SuggestionAction, nextBoard: BoardUnit[], locked: boolean) => {
    const next = evaluateBoard(nextBoard);
    const delta = next.activeCount - current.activeCount;
    if (delta <= 0) return;
    results.push({
      action,
      board: nextBoard,
      count: next.activeCount,
      delta,
      gained: next.active.filter((trait) => !currentActive.has(trait.name)).map((trait) => trait.name),
      locked,
    });
  };

  const candidates = tft.champions.filter((champion) => champion.name !== SMEECH_NAME);
  if (board.length < capacity) {
    for (const candidate of candidates) {
      if (onBoard.has(candidate.name)) continue;
      const unit = { name: candidate.name, stars: DEFAULT_STARS };
      push({ kind: 'add', unit }, [...board, unit], questByChampion.has(candidate.name));
    }
  } else {
    for (const from of board) {
      for (const candidate of candidates) {
        if (onBoard.has(candidate.name)) continue;
        const unit = { name: candidate.name, stars: DEFAULT_STARS };
        const nextBoard = board.map((entry) => (entry.name === from.name ? unit : entry));
        push({ kind: 'swap', from: from.name, unit }, nextBoard, questByChampion.has(candidate.name));
      }
    }
  }

  for (const unit of board) {
    if (unit.stars >= MAX_STARS) continue;
    const stars = unit.stars + 1;
    const nextBoard = board.map((entry) => (entry.name === unit.name ? { ...entry, stars } : entry));
    push({ kind: 'upgrade', name: unit.name, stars }, nextBoard, false);
  }

  const costOf = (name: string) => championsByName.get(name)?.cost ?? 0;
  const actionCost = (action: SuggestionAction) => (action.kind === 'upgrade' ? 0 : costOf(action.unit.name));
  const actionName = (action: SuggestionAction) => (action.kind === 'upgrade' ? action.name : action.unit.name);

  return results
    .sort(
      (a, b) =>
        b.delta - a.delta ||
        Number(a.locked) - Number(b.locked) ||
        actionCost(a.action) - actionCost(b.action) ||
        actionName(a.action).localeCompare(actionName(b.action)),
    )
    .slice(0, limit);
}
