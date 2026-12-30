import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Yuumi — "Yuumi Discs": her stacked discs pop for magic damage. The pop
// amount is stored in the patch overlay as YuumiPopDamage.
export const yuumiBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const amount = abilityValue(unit, "YuumiPopDamage", [60, 100, 500]);
    return [0, 1].map(() => ({
      kind: "damage",
      amount,
      damageType: "magic",
      targets: "current",
      effectTag: "pop",
    }));
  },
};
