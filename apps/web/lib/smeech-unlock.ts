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
// 16 owned champions is C(16, 8) = 12,870 boards, fast enough to enumerate.
export const MAX_POOL = 16;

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

export type Variant = {
  board: BoardUnit[];
  activeCount: number;
  active: string[];
  locked: boolean;
};

export type VariantResult = {
  variants: Variant[];
  maxCount: number;
  size: number;
  poolSize: number;
  unlocked: boolean;
};

// The picked champions are the owned pool, not the board: every combination of
// board size is tried and only the boards that reach the unlock (or the closest
// count when none do) are returned.
export function findBestVariants(pool: BoardUnit[], level: number): VariantResult {
  const seen = new Set<string>();
  const owned = pool.filter((unit) => {
    if (unit.name === SMEECH_NAME || seen.has(unit.name) || !championsByName.has(unit.name)) return false;
    seen.add(unit.name);
    return true;
  });
  const size = Math.min(boardCapacity(level), owned.length);
  const unlock: Variant[] = [];
  let best: Variant[] = [];
  let maxCount = 0;

  const evaluate = (board: BoardUnit[]) => {
    const status = evaluateBoard(board);
    if (status.activeCount > maxCount) {
      maxCount = status.activeCount;
      best = [];
    }
    if (status.activeCount < maxCount && status.activeCount < UNLOCK_ACTIVE_TRAITS) return;
    const variant: Variant = {
      board: [...board],
      activeCount: status.activeCount,
      active: status.active.map((trait) => trait.name),
      locked: board.some((unit) => questByChampion.has(unit.name)),
    };
    if (status.activeCount >= UNLOCK_ACTIVE_TRAITS) unlock.push(variant);
    if (status.activeCount === maxCount) best.push(variant);
  };

  const board: BoardUnit[] = [];
  const choose = (start: number) => {
    if (board.length === size) {
      evaluate(board);
      return;
    }
    for (let index = start; index <= owned.length - (size - board.length); index++) {
      board.push(owned[index]);
      choose(index + 1);
      board.pop();
    }
  };
  if (size > 0) choose(0);

  const variants = unlock.length ? unlock : best;
  const costOfBoard = (entries: BoardUnit[]) =>
    entries.reduce((sum, unit) => sum + (championsByName.get(unit.name)?.cost ?? 0), 0);
  const keyOf = (variant: Variant) => variant.board.map((unit) => unit.name).join('|');
  variants.sort(
    (a, b) =>
      b.activeCount - a.activeCount ||
      Number(a.locked) - Number(b.locked) ||
      costOfBoard(a.board) - costOfBoard(b.board) ||
      keyOf(a).localeCompare(keyOf(b)),
  );

  return {
    variants,
    maxCount,
    size,
    poolSize: owned.length,
    unlocked: canUnlockSmeech(level, maxCount),
  };
}
