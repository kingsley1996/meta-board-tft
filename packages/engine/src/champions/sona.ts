import { distance } from "../hex.ts";
import { abilityValue } from "../systems/damage.ts";
import { isAlive, isTargetable } from "../systems/targeting.ts";
import type { ChampionBehavior } from "./types.ts";

export const sonaBehavior: ChampionBehavior = {
  canBasicAttack: false,
  ccImmune: true,
  passiveTickInterval: 3,
  passiveTickOffset: 3,

  passiveManaPerTick(unit) {
    return abilityValue(unit, "ManaPerPassiveTick", [30, 30, 100]);
  },

  onPassiveShieldTick(unit, units) {
    return units
      .filter((target) => target.team === unit.team && target.id !== unit.id && isAlive(target))
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, Math.max(1, Math.round(abilityValue(unit, "PassiveNumAllies", [2, 2, 5]))))
      .map((target) => ({
        target,
        amount: abilityValue(unit, "ShieldCalc1", [40, 65, 9999]),
        duration: abilityValue(unit, "PassiveDuration", [3, 3, 10]),
      }));
  },

  onPassiveTick(unit, units) {
    return units
      .filter((target) => target.team !== unit.team && isTargetable(target))
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, Math.max(1, Math.round(abilityValue(unit, "PassiveNumEnemies", [3, 3, 10]))))
      .map((target) => ({
        target,
        amount: abilityValue(unit, "MagicDamageCalc2", [120, 180, 1000]),
        damageType: "magic" as const,
        damageTag: "spell" as const,
        effectTag: "passive",
      }));
  },

  onPassiveFx(unit, trigger, _target, units, emit) {
    if (trigger !== "passiveTick") return;
    const targets = units
      .filter((target) => target.team !== unit.team && isTargetable(target))
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, Math.max(1, Math.round(abilityValue(unit, "PassiveNumEnemies", [3, 3, 10]))));
    for (const target of targets) {
      emit({ kind: "beam", color: "magic", width: 0.06, duration: 0.25, anchor: "target" }, target);
    }
  },
};
