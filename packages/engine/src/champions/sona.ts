import { distance } from "../hex.ts";
import { abilityValue, starValue } from "../systems/damage.ts";
import { isAlive, isTargetable } from "../systems/targeting.ts";
import type { ChampionBehavior } from "./types.ts";

export const sonaBehavior: ChampionBehavior = {
  canBasicAttack: false,
  ccImmune: true,
  passiveTickInterval: 3,
  passiveTickOffset: 3,

  passiveManaPerTick(unit) {
    return starValue([30, 31, 100], unit.star);
  },

  onPassiveShieldTick(unit, units) {
    return units
      .filter((target) => target.team === unit.team && target.id !== unit.id && isAlive(target))
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, 2)
      .map((target) => ({
        target,
        amount: abilityValue(unit, "ShieldCalc1", [40, 65, 9999]),
        duration: starValue([3, 3, 10], unit.star),
      }));
  },

  onPassiveTick(unit, units) {
    return units
      .filter((target) => target.team !== unit.team && isTargetable(target))
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, 3)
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
      .slice(0, 3);
    for (const target of targets) {
      emit({ kind: "beam", color: "magic", width: 0.06, duration: 0.25, anchor: "target" }, target);
    }
  },
};
