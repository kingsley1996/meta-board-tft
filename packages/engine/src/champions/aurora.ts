import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Aurora — blinks away, blasts the best enemy line: the 2 highest-Health
// enemies in that line take primary damage, the rest of the line take secondary.
export const auroraBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc2", [320, 480, 2000]),
      secondaryAmount: abilityValue(unit, "MagicDamageCalc1", [95, 145, 1500]),
      primaryTargetCount: 2,
      damageType: "magic",
      targets: "bestLine",
      visuals: [{ kind: "burst", color: "magic", anchor: "target", duration: 0.4, radius: 0.7 }],
      secondaryVisuals: [{ kind: "burst", color: "magic", anchor: "target", duration: 0.4, radius: 0.45 }],
      lineVisuals: [{ kind: "line", color: "magic", anchor: "target", duration: 0.35, width: 0.14 }],
    }];
  },
};
