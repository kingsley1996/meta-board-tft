import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Yuumi — "Yuumi Discs": her stacked discs pop for magic damage. Measured ~2
// pops per cast (~100 magic 2★) in the samples.
export const yuumiBehavior: ChampionBehavior = {
  abilityEffectsForCast(): AbilityEffect[] {
    return [0, 1].map(() => ({
      kind: "damage",
      amount: [60, 100, 500],
      damageType: "magic",
      targets: "current",
      effectTag: "pop",
    }));
  },
};