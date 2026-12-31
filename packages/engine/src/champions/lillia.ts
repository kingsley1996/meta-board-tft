import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Lillia — heals herself, then strikes the target's 1-hex area and Weakens it.
export const lilliaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const weaken = abilityValue(unit, "WeakenPercent", 10) / 100;
    return [
      {
        kind: "heal",
        amount: abilityValue(unit, "HealthCalc1", [330, 400, 600]),
        targets: "self",
        delay: 0.1,
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [120, 180, 270]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius: 1,
        center: "target",
        includeCenter: true,
      },
      {
        kind: "status",
        statusName: "Weaken",
        displayName: "Weaken",
        duration: abilityValue(unit, "WeakenDuration", 5),
        targets: "adjacentEnemies",
        radius: 1,
        center: "target",
        includeCenter: true,
        statusModifiers: { damageAmp: -weaken },
      },
    ];
  },
};
