import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Renekton — grows in size for the rest of combat, then spins twice on
// adjacent enemies.
export const renektonBehavior: ChampionBehavior = {
  castStartEffectsForCast(): AbilityEffect[] {
    return [{ kind: "status", statusName: "Crocodile Rock", displayName: "Crocodile Rock", targets: "self" }];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [
      {
        kind: "maxHealth",
        amount: abilityValue(unit, "HealthCalc1", [180, 230, 325]),
        targets: "self",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [176, 221, 316]),
        damageType: "physical",
        targets: "adjacentEnemies",
        radius: abilityValue(unit, "AOEHexRange", 1),
        center: "source",
        repeat: 2,
      },
    ];
  },
};
