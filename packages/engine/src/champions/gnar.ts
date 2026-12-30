import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const gnarBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    if (unit.attackCount % 3 !== 0) return attack;
    unit.stats.attackSpeed *= abilityValue(unit, "AttackSpeedCalc1", [1.09, 1.09, 1.09]);
    return {
      amount: abilityValue(unit, "PhysicalDamageCalc1", [120, 180, 270]),
      damageType: "physical",
      canCrit: false,
      effectTag: "Hard Rock",
      abilityDamage: true,
      procFx: true,
    };
  },

  onPassiveFx(_unit, trigger, _target, _units, emit) {
    if (trigger !== "attackProc") return;
    emit({ kind: "burst", color: "physical", radius: 0.45, duration: 0.4 });
  },
};