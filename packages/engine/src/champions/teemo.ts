import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const teemoBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      damageOverTime: {
        amount: abilityValue(unit, "MagicDamageCalc1", [85, 130, 1337]),
        duration: 15,
        tickInterval: 0.5,
        damageType: "magic",
        effectTag: "Viral",
        statusName: "Viral",
      },
    };
  },
};
