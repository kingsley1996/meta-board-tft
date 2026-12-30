import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const ziggsBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: starValue([40, 60, 90], unit.star),
        damageType: "magic",
        canCrit: false,
        effectTag: "GlitterBOM3S",
        abilityDamage: true,
      },
    };
  },
};