import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Illaoi — heals on cast and smashes enemies in a 2-hex line.
// Her Fame/Platinum quest is an economy/gold progression system and is not
// modeled by the combat simulator.
export const illaoiBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "heal",
      amount: abilityValue(unit, "HealthCalc1", [300, 350, 550]),
      targets: "self",
    }];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [120, 180, 270]),
      damageType: "magic",
      targets: "line",
      lineLength: 2,
    }];
  },
};
