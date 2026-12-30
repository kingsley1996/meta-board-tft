import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const gragasBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    if (!unit.statuses.some((status) => status.effectType === "fan-clubbing")) return;
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc1", [117, 137, 157]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Fan Clubbing",
      },
    };
  },
};
