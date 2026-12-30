import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

const FLURRY_ATTACKS = 6;
const ATTACK_SPEED_MULTIPLIER = 1.5;

export const asheBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.asheFlurryRemaining ?? 0;
    if (remaining <= 0) return attack;

    unit.championState.asheFlurryRemaining = remaining - 1;
    if (remaining === 1 && unit.championState.asheAttackSpeedBuff === 1) {
      unit.stats.attackSpeed /= ATTACK_SPEED_MULTIPLIER;
      unit.championState.asheAttackSpeedBuff = 0;
    }
    return { ...attack, effectTag: "arrow" };
  },

  onBasicAttackHit(unit, _target, effectTag) {
    if (effectTag !== "arrow") return;
    const arrowDamage = starValue([35, 53, 80], unit.star);
    return {
      additionalDamage: [
        { amount: arrowDamage, damageType: "physical", effectTag: "arrow" },
        { amount: arrowDamage, damageType: "physical", effectTag: "arrow" },
      ],
    };
  },

  onCastComplete(unit) {
    if (unit.championState.asheAttackSpeedBuff !== 1) {
      unit.stats.attackSpeed *= ATTACK_SPEED_MULTIPLIER;
      unit.championState.asheAttackSpeedBuff = 1;
    }
    unit.championState.asheFlurryRemaining = FLURRY_ATTACKS;
  },
};
