import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Senna — "Senna Mark": marked enemies detonate after 5s.
export const sennaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc2", [300, 450, 765]),
        damageType: "physical",
        targets: "current",
        delay: 5,
        effectTag: "detonate",
      },
    ];
  },
};
