import type { EngineDataset, Team, UnitRuntime } from "../types.ts";

// Traits/champions are fixed when a unit is initialized; only summons extend the
// array. Caching these counts per battle removes a scan of every unit from every
// damage/trait hook without changing results.
type TraitCountCache = { length: number; dataset: EngineDataset; tiers: Map<string, number> };
const tierCaches = new WeakMap<readonly UnitRuntime[], TraitCountCache>();

export function activeTraitTier(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  traitId: string,
): number {
  let cache = tierCaches.get(units);
  if (!cache || cache.length !== units.length || cache.dataset !== dataset) {
    cache = { length: units.length, dataset, tiers: new Map() };
    tierCaches.set(units, cache);
  }
  const key = `${team}:${traitId}`;
  const cached = cache.tiers.get(key);
  if (cached !== undefined) return cached;
  const trait = dataset.traits[traitId];
  if (!trait) {
    cache.tiers.set(key, -1);
    return -1;
  }
  const members = units.filter((unit) => unit.team === team && unit.traits.includes(traitId));
  let count = trait.unique ? 1 : members.length;
  if (trait.countMode === "stars") count = members.reduce((total, unit) => total + unit.star, 0);
  if (trait.countMode === "activeTraits") {
    count = new Set(units.filter((unit) => unit.team === team).flatMap((unit) => unit.traits)).size;
  }
  let tier = -1;
  for (let index = 0; index < trait.breakpoints.length; index += 1) {
    if (count >= trait.breakpoints[index]!) tier = index;
  }
  cache.tiers.set(key, tier);
  return tier;
}
