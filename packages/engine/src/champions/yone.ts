import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const yoneBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: starValue([58, 87, 130.5], unit.star),
        damageType: "physical",
        canCrit: false,
        effectTag: "Yone passive",
      },
    };
  },
};
