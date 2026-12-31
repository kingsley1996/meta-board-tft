import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Garen — heals, then fires his wave at the nearest enemies and Weakens them.
// Synthwave/Choreographer trait effects are handled by their trait hooks.
export const garenBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const weaken = abilityValue(unit, "WeakenPercent", 10) / 100;
    return [
      {
        kind: "heal",
        amount: abilityValue(unit, "HealthCalc1", [531, 591, 1656]),
        targets: "self",
        delay: 0.03333333333333333,
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [70, 105, 1500]),
        damageType: "physical",
        targets: "nearestEnemies",
        count: 4,
      },
      {
        kind: "status",
        statusName: "Weaken",
        displayName: "Weaken",
        duration: abilityValue(unit, "WeakenDuration", 4),
        targets: "nearestEnemies",
        count: 4,
        statusModifiers: { damageAmp: -weaken },
      },
    ];
  },
};
