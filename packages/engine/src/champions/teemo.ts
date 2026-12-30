import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const teemoBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      damageOverTime: {
        amount: starValue([85, 130, 1337], unit.star),
        duration: 15,
        tickInterval: 0.5,
        damageType: "magic",
        effectTag: "Viral",
        statusName: "Viral",
      },
    };
  },
};
