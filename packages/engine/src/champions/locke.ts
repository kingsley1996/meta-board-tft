import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

function markCount(target: UnitRuntime): number {
  const status = target.statuses.find((entry) => entry.effectType === "Locke Mark");
  return status ? Math.max(1, status.stacks ?? 1) : 0;
}

// Locke — passive attacks deal bonus magic damage; each Soul Nail mark on a
// target amplifies all damage Locke deals to it. Active sends three nails at
// the furthest enemy within SearchHexRange; each hit stacks a mark, then
// Locke blinks to that enemy for the final damage (dataset movement phase).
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
    const marks = markCount(target);
    return marks * abilityValue(unit, "BonusPercentPerNail", 0.15);
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const range = abilityValue(unit, "SearchHexRange", 4);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [15, 22, 400]),
        damageType: "magic",
        targets: "farthestEnemy",
        radius: range,
        repeat: 3,
        effectTag: "Soul Nail",
      },
      {
        kind: "status",
        statusName: "Locke Mark",
        displayName: "Locke Mark",
        targets: "farthestEnemy",
        radius: range,
        stackStatus: true,
        stacks: 3,
      },
    ];
  },
};
