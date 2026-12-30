import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Vladimir — passive Omnivamp; every 5th cast (every cast at 3★) drops a
// chandelier that damages all enemies with falloff per hex from the target.
export const vladimirBehavior: ChampionBehavior = {
  onCombatStart(unit: UnitRuntime) {
    unit.stats.omnivamp = (unit.stats.omnivamp ?? 0) + abilityValue(unit, "PassiveOmnivamp", [0.3, 0.3, 1]);
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = (unit.championState.vladimirCasts ?? 0) + 1;
    unit.championState.vladimirCasts = casts;
    const every = Math.max(1, Math.round(abilityValue(unit, "NumCastsForChandelier", [5, 5, 1])));
    if (casts % every !== 0) return [];
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc2", [400, 640, 9999]),
      damageType: "magic",
      targets: "allEnemies",
      center: "target",
      falloffPerHex: abilityValue(unit, "DamageReductionPerHexFromCenter", 0.1),
      effectTag: "chandelier",
    }];
  },
};
