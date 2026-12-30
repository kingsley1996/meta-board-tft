import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Nidalee — Pounce Party pounces NumPounces times, each pounce dealing
// ExtraDamagePercentPerPounce more damage than the previous one.
export const nidaleeBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const pounces = Math.max(1, Math.round(abilityValue(unit, "NumPounces", [4, 4, 99])));
    const increase = abilityValue(unit, "ExtraDamagePercentPerPounce", 0.4);
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc2", [150, 225, 4000]),
      damageType: "magic",
      targets: "nearestEnemies",
      repeat: pounces,
      repeatInterval: 0.1,
      repeatDamageMultiplier: 1 + increase,
      effectTag: "pounce",
    }];
  },
};
