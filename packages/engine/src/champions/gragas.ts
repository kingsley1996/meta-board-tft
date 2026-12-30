import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const gragasBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    if (!unit.statuses.some((status) => status.effectType === "fan-clubbing")) return;
    return {
      bonusDamage: {
        amount: starValue([117, 137, 157], unit.star),
        damageType: "magic",
        canCrit: false,
        effectTag: "Fan Clubbing",
      },
    };
  },
};
