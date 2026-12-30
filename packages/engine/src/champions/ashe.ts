import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

const FLURRY_ATTACKS = 6;

export const asheBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.asheFlurryRemaining ?? 0;
    if (remaining <= 0) return attack;

    unit.championState.asheFlurryRemaining = remaining - 1;
    if (remaining === 1 && unit.championState.asheAttackSpeedBuff === 1) {
      unit.stats.attackSpeed /= 1 + abilityValue(unit, "AttackSpeedCalc1", [0.5, 0.5, 0.5]);
      unit.championState.asheAttackSpeedBuff = 0;
    }
    return { ...attack, effectTag: "arrow" };
  },

  onBasicAttackHit(unit, _target, effectTag) {
    if (effectTag !== "arrow") return;
    const arrowDamage = abilityValue(unit, "PhysicalDamageCalc1", [35, 53, 80]);
    return {
      additionalDamage: [
        { amount: arrowDamage, damageType: "physical", effectTag: "arrow" },
        { amount: arrowDamage, damageType: "physical", effectTag: "arrow" },
      ],
    };
  },

  onCastComplete(unit) {
    if (unit.championState.asheAttackSpeedBuff !== 1) {
      unit.stats.attackSpeed *= 1 + abilityValue(unit, "AttackSpeedCalc1", [0.5, 0.5, 0.5]);
      unit.championState.asheAttackSpeedBuff = 1;
    }
    unit.championState.asheFlurryRemaining = FLURRY_ATTACKS;
  },
};
