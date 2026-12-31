import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Taric — shields himself and a nearby damaged ally; undamaged allies are skipped.
export const taricBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const amount = abilityValue(unit, "ShieldCalc1", [275, 350, 500]);
    const duration = abilityValue(unit, "Duration", 4);
    return [
      { kind: "shield", amount, duration, targets: "self" },
      { kind: "shield", amount, duration, targets: "lowestHpDamagedAlly" },
    ];
  },
};
