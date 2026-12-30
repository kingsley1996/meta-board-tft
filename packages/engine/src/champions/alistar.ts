import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Alistar — the active heal is increased by up to 100% based on missing Health.
export const alistarBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const base = abilityValue(unit, "HealthCalc1", [285, 320, 2000]);
    const missing = unit.stats.hp > 0 ? Math.max(0, 1 - unit.hp / unit.stats.hp) : 0;
    const maxIncrease = abilityValue(unit, "HealingIncreaseBasedOnMissingHealthMax", 1);
    return [{
      kind: "heal",
      amount: base * (1 + missing * maxIncrease),
      targets: "self",
      delay: 0.03333333333333333,
    }];
  },
};
