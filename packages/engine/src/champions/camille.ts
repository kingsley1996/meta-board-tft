import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Camille passive: when the current target dies, hookshot to the next enemy
// and deal PhysicalDamageCalc2 damage.
export const camilleBehavior: ChampionBehavior = {
  onKill(unit): AbilityEffect[] {
    return [{
      kind: "damage",
      amount: abilityValue(unit, "PhysicalDamageCalc2", [90, 135, 210]),
      damageType: "physical",
      targets: "nearestEnemies",
      count: 1,
      effectTag: "Hookshot",
    }];
  },
};
