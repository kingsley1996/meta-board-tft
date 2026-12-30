import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Syndra — spikes the target then bounces to the nearest enemy behind them.
export const syndraBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [350, 525, 850]),
        damageType: "magic",
        targets: "current",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc2", [110, 165, 265]),
        damageType: "magic",
        targets: "nearestToCurrent",
        count: 1,
        delay: 0.4,
      },
    ];
  },
};
