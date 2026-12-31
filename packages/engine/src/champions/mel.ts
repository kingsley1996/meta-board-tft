import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Mel — missile count scales with star (30/30/60), split across the 3 closest
// enemies; every 3 Blues stacks amplify later missiles from this ability.
export const melBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "missiles",
      amount: abilityValue(unit, "MagicDamageCalc1", [19, 29, 200]),
      damageType: "magic",
      targets: "nearestEnemies",
      count: Math.max(1, Math.round(abilityValue(unit, "NumEnemies", 3))),
      repeat: Math.max(1, Math.round(abilityValue(unit, "NumMissiles", [30, 30, 60]))),
      // Observed sample weighting sends 60% of missiles to the primary target.
      primaryShare: 0.6,
      effectTag: "Blues",
      ampPerStacks: abilityValue(unit, "NegativeDRForRadianceBundle", 0.05),
      ampStacksPer: Math.max(1, Math.round(abilityValue(unit, "RadianceStacksForNegativeDR", 3))),
      ampStackKey: "Blues",
    }];
  },
};
