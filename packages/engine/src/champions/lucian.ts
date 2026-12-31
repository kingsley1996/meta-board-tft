import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Lucian — dashes toward his target (dataset movement phase), then fires two
// physical shots with a small gap between them.
export const lucianBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const amount = abilityValue(unit, "PhysicalDamageCalc1", [98, 147, 223]);
    return [
      { kind: "damage", amount, damageType: "physical", targets: "current", delay: 0.5 },
      { kind: "damage", amount, damageType: "physical", targets: "current", delay: 0.7 },
    ];
  },
};
