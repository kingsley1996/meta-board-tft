import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const yoneBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "PhysicalDamageCalc3", [58, 87, 130.5]),
        damageType: "physical",
        canCrit: false,
        effectTag: "Yone passive",
      },
    };
  },
};
