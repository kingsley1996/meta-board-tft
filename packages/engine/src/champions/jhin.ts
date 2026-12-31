import { positionToWorld } from "../hex.ts";
import { abilityValue } from "../systems/damage.ts";
import { addDynamicDamage } from "../systems/modifiers.ts";
import type { ChampionBehavior } from "./types.ts";

interface EngineRef {
  dataset?: { champions?: Record<string, { stats?: { attackSpeed?: number } }> };
}

export const jhinBehavior: ChampionBehavior = {
  onUpdate(unit) {
    const ref = (unit as unknown as { engineRef?: EngineRef }).engineRef;
    const baseAs = ref?.dataset?.champions?.[unit.championId]?.stats?.attackSpeed;
    if (baseAs && baseAs > 0) {
      const bonusAs = Math.max(0, unit.stats.attackSpeed / baseAs - 1);
      const target = (unit.baseDamage ?? unit.stats.damage) * abilityValue(unit, "ASToADRatio", 0.8) * bonusAs;
      const applied = unit.championState["jhin:asAd"] ?? 0;
      if (Math.abs(target - applied) > 1e-9) {
        addDynamicDamage(unit, target - applied);
        unit.championState["jhin:asAd"] = target;
      }
    }
    const ascension = abilityValue(unit, "Num4thShotsToAscend", 3) * 4;
    if (unit.attackCount > ascension && unit.stats.range < 99) unit.stats.range = 99;
  },

  onBasicAttackArea(unit, target, units, attackAmount) {
    const ascension = abilityValue(unit, "Num4thShotsToAscend", 3) * 4;
    if (unit.attackCount <= ascension || !attackAmount) return [];
    const origin = positionToWorld(unit.position);
    const targetPoint = positionToWorld(target.position);
    const dx = targetPoint.x - origin.x;
    const dy = targetPoint.y - origin.y;
    const length = Math.hypot(dx, dy);
    if (length < 1e-9) return [];
    const ux = dx / length;
    const uy = dy / length;
    const multiplier = Math.max(
      abilityValue(unit, "MinDamagePercent", 0.4),
      1 - abilityValue(unit, "DamageReductionPerHit", 0.6),
    );
    return units
      .filter((other) => {
        if (other.team === unit.team || other.hp <= 0) return false;
        const point = positionToWorld(other.position);
        const ex = point.x - origin.x;
        const ey = point.y - origin.y;
        return ex * ux + ey * uy > length + 0.2 && Math.abs(ex * uy - ey * ux) <= 0.9;
      })
      .map((other) => ({
        target: other,
        amount: attackAmount * multiplier,
        damageType: "physical" as const,
        effectTag: "pierce",
      }));
  },

  modifyBasicAttack(unit, attack) {
    if (unit.attackCount % 4 !== 0) return attack;
    return {
      amount: abilityValue(unit, "PhysicalDamageCalc2", [94, 141, 848]),
      damageType: "physical",
      effectTag: "4th shot",
      procFx: true,
    };
  },

  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "PhysicalDamageCalc1", [25, 38, 124]),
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