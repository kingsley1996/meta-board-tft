import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const jhinBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    if (unit.attackCount % 4 !== 0) return attack;
    return {
      amount: starValue([80, 120, 744], unit.star) + starValue([14, 21, 104], unit.star),
      damageType: "physical",
      canCrit: false,
      effectTag: "4th shot",
      procFx: true,
    };
  },

  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: starValue([25, 38, 124], unit.star),
        damageType: "physical",
        canCrit: false,
        effectTag: "violin",
      },
      status: { name: "Captivate", duration: 4 },
    };
  },

  onPassiveFx(unit, trigger, _target, _units, emit) {
    if (trigger !== "attackProc") return;
    emit({ kind: "burst", color: "gold", radius: 0.6, duration: 0.4 });
    if (unit.championState["jhinSolo"]) return;
    unit.championState["jhinSolo"] = 1;
    emit({ kind: "beam", color: "gold", duration: 0.2, width: 0.06, anchor: "target" });
    emit({ kind: "transform", color: "gold", duration: 0.6, anchor: "source" });
    emit({ kind: "text", color: "gold", duration: 1.2, anchor: "source" });
    emit({ kind: "aura", color: "gold", radius: 0.5, duration: 999, anchor: "source" });
  },
};