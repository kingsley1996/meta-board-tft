import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Annie — gains a shield, then burns and wounds nearby enemies with her cone.
export const annieBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "shield",
      amount: abilityValue(unit, "ShieldCalc1", [300, 350, 475]),
      duration: abilityValue(unit, "ShieldDuration", 4),
      targets: "self",
    }];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const duration = abilityValue(unit, "BurnDuration", 4);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [80, 120, 180]),
        damageType: "magic",
        targets: "nearestEnemies",
        count: 2,
      },
      { kind: "status", statusName: "burn", displayName: "Burn", duration, targets: "nearestEnemies", count: 2 },
      { kind: "status", statusName: "wound", displayName: "Wound", duration, targets: "nearestEnemies", count: 2 },
    ];
  },
};
