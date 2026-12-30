import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const yunaraBehavior: ChampionBehavior = {
  onCastComplete(unit) {
    unit.championState.yunaraOrbsEnabled = 1;
  },

  onBasicAttackHit(unit) {
    if (unit.championState.yunaraOrbsEnabled !== 1) return;
    return {
      bonusDamage: {
        amount: abilityValue(unit, "PhysicalDamageCalc1", [17, 26, 40]),
        damageType: "physical",
        canCrit: false,
        effectTag: "orb",
        abilityDamage: true,
      },
    };
  },
};
