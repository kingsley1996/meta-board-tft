import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const kayleBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc1", [45, 67, 500]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Kayle passive",
      },
    };
  },
};