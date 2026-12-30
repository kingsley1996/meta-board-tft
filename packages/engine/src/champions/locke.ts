import { abilityValue } from "../systems/damage.ts";
import { hasStatus } from "../systems/status.ts";
import type { ChampionBehavior } from "./types.ts";

// Locke — passive attacks deal bonus magic damage; all damage he deals to a
// marked enemy is increased by 15% per mark.
export const lockeBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc2", [50, 75, 500]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Locke passive",
        abilityDamage: true,
      },
    };
  },

  damageAmp(unit, target) {
    if (!hasStatus(target, "Locke Mark")) return 0;
    const perMark = abilityValue(unit, "BonusPercentPerNail", 0.15);
    const marks = Math.max(1, target.statuses.filter((status) => status.effectType === "Locke Mark").length);
    return perMark * marks;
  },
};
