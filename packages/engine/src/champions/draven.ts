import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Draven — direct spinning-record hit plus a 3-second vortex that splits its
// per-second damage across enemies inside the area.
export const dravenBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [155, 235, 370]),
        damageType: "physical",
        targets: "current",
      },
      {
        kind: "zone",
        zoneDamagePerSecond: abilityValue(unit, "PhysicalDamageCalc2", [140, 215, 335]),
        damageType: "physical",
        radius: 1,
        duration: abilityValue(unit, "Duration", 3),
        tickInterval: 0.5,
        center: "target",
        splitAmongTargets: true,
        effectTag: "vortex",
        zoneVisuals: {
          throw: { size: 0.6, duration: 0.25, color: "physical" },
          tick: { size: 0.4, duration: 0.18, color: "physical" },
          jump: { size: 0.4, duration: 0.18, color: "physical" },
        },
      },
    ];
  },
};
