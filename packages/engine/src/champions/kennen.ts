import { isTargetable } from "../systems/targeting.ts";
import { unitsInRadius } from "../systems/targeting.ts";
import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const kennenBehavior: ChampionBehavior = {
  passiveTickInterval: 1,

  onPassiveTick(unit, units) {
    return unitsInRadius(units, unit, 1, false).map((target) => ({
      target,
      amount: starValue([12, 18, 30], unit.star),
      damageType: "magic",
      damageTag: "spell",
      effectTag: "zap",
    }));
  },

  onPassiveFx(unit, trigger, _target, units, emit) {
    if (trigger === "combatStart") {
      emit({ kind: "aura", color: "electric", radius: 0.5, duration: 999, anchor: "source" });
      return;
    }
    if (trigger !== "passiveTick") return;
    const target = unitsInRadius(units, unit, 1, false).find((t) => t.team !== unit.team && isTargetable(t));
    if (target) emit({ kind: "beam", color: "electric", duration: 0.2, width: 0.06, anchor: "target" }, target);
  },

  flatDamageReduction(unit) {
    return 7 + starValue([6, 9, 14], unit.star);
  },
};