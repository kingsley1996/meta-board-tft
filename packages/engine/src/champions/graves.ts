import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

const ATTACK_SPEED_MULTIPLIER = 2.25;

export const gravesBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.gravesAttacksRemaining ?? 0;
    if (remaining <= 0) return attack;

    unit.championState.gravesAttacksRemaining = remaining - 1;
    if (remaining === 1 && unit.championState.gravesAttackSpeedActive === 1) {
      unit.stats.attackSpeed /= ATTACK_SPEED_MULTIPLIER;
      unit.championState.gravesAttackSpeedActive = 0;
    }
    return {
      amount: starValue([42, 63, 325], unit.star),
      damageType: "physical",
      effectTag: "bullet",
    };
  },

  onCastComplete(unit) {
    if (unit.championState.gravesAttackSpeedActive !== 1) {
      unit.stats.attackSpeed *= ATTACK_SPEED_MULTIPLIER;
      unit.championState.gravesAttackSpeedActive = 1;
    }
    unit.championState.gravesAttacksRemaining = 2;
  },

  onBasicAttackHit(unit, _target, effectTag) {
    if (effectTag !== "bullet") return;
    return {
      additionalDamage: Array.from({ length: 4 }, () => ({
        amount: starValue([20, 35, 175], unit.star),
        damageType: "physical",
        canCrit: false,
        effectTag: "bullet",
      })),
    };
  },
};
