import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const yunaraBehavior: ChampionBehavior = {
  onCastComplete(unit) {
    unit.championState.yunaraOrbsEnabled = 1;
  },

  onBasicAttackHit(unit) {
    if (unit.championState.yunaraOrbsEnabled !== 1) return;
    return {
      bonusDamage: {
        amount: starValue([16, 25, 37], unit.star),
        damageType: "physical",
        canCrit: false,
        effectTag: "orb",
        abilityDamage: true,
      },
    };
  },
};
