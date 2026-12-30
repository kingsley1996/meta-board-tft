import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const gravesBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.gravesAttacksRemaining ?? 0;
    if (remaining <= 0) return attack;

    unit.championState.gravesAttacksRemaining = remaining - 1;
    const attackSpeedMultiplier = abilityValue(unit, "AttackSpeedCalc1", [2.25, 2.25, 2.25]);
    if (remaining === 1 && unit.championState.gravesAttackSpeedActive === 1) {
      unit.stats.attackSpeed /= attackSpeedMultiplier;
      unit.championState.gravesAttackSpeedActive = 0;
    }
    return {
      amount: abilityValue(unit, "PhysicalDamageCalc1", [47, 70, 360]),
      damageType: "physical",
      effectTag: "bullet",
    };
  },

  onCastComplete(unit) {
    const attackSpeedMultiplier = abilityValue(unit, "AttackSpeedCalc1", [2.25, 2.25, 2.25]);
    if (unit.championState.gravesAttackSpeedActive !== 1) {
      unit.stats.attackSpeed *= attackSpeedMultiplier;
      unit.championState.gravesAttackSpeedActive = 1;
    }
    unit.championState.gravesAttacksRemaining = Math.max(1, Math.round(abilityValue(unit, "NumAttacks", 2)));
  },

  onKill(unit) {
    const remaining = unit.championState.gravesAttacksRemaining ?? 0;
    if (remaining <= 0) return;
    unit.championState.gravesAttacksRemaining = remaining + Math.max(1, Math.round(abilityValue(unit, "ExtraAttackPerKill", 1)));
  },

  onBasicAttackHit(unit, _target, effectTag) {
    if (effectTag !== "bullet") return;
    const amount = abilityValue(unit, "PhysicalDamageCalc1", [47, 70, 360]);
    const extraBullets = Math.max(0, Math.round(abilityValue(unit, "NumMissiles", 5)) - 1);
    return {
      additionalDamage: Array.from({ length: extraBullets }, () => ({
        amount,
        damageType: "physical" as const,
        canCrit: false,
        effectTag: "bullet",
      })),
    };
  },
};
