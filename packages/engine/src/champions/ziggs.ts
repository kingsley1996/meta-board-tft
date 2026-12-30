import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const ziggsBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc3", [33, 50, 75]),
        damageType: "magic",
        canCrit: false,
        effectTag: "GlitterBOM3S",
        abilityDamage: true,
      },
    };
  },
};