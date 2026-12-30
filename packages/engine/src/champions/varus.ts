import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Varus — hail of arrows slows the target and adjacent enemies for 4s.
export const varusBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const slow = -abilityValue(unit, "SlowLevel", 20) / 100;
    const duration = abilityValue(unit, "SlowDuration", 4);
    const radius = abilityValue(unit, "AOEHexRange", 1);
    return [
      {
        kind: "status",
        statusName: "Slow",
        displayName: "Slow",
        duration,
        targets: "current",
        statusModifiers: { percent: { attackSpeed: slow } },
      },
      {
        kind: "status",
        statusName: "Slow",
        displayName: "Slow",
        duration,
        targets: "adjacentEnemies",
        radius,
        center: "target",
        statusModifiers: { percent: { attackSpeed: slow } },
      },
    ];
  },
};
