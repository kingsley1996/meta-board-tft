import type { EngineDataset, Team, UnitRuntime } from "../types.ts";

export function activeTraitTier(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  traitId: string,
): number {
  const trait = dataset.traits[traitId];
  if (!trait) return -1;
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
  return tier;
}
