import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const kayleBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: starValue([40, 60, 500], unit.star),
        damageType: "magic",
        canCrit: false,
        effectTag: "Kayle passive",
      },
    };
  },
};