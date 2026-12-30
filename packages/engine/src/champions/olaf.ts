import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const olafBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      healAmount: unit.stats.hp * abilityValue(unit, "HealPerAutoHP", 0.01)
        + abilityValue(unit, "HealPerAutoAP", [12, 16, 25]),
    };
  },

  onLethalDamage(unit) {
    return {
      recoveryDuration: abilityValue(unit, "ReviveHealOverTimeDuration", 0.8),
      attackSpeedMultiplier: abilityValue(unit, "AttackSpeedCalc1", [2, 2, 2]),
      healthDrainPercent: abilityValue(unit, "HealthDrainPercent", 0.22),
      recoveryStatusName: "Ragnarok 'n' Roll: hồi sinh",
      statusName: "Ragnarok 'n' Roll",
    };
  },

  onPassiveFx(_unit, trigger, _target, _units, emit) {
    if (trigger !== "lethal") return;
    emit({ kind: "transform", color: "rage", duration: 0.6, anchor: "source" });
    emit({ kind: "text", color: "rage", duration: 1.2, anchor: "source" });
    emit({ kind: "aura", color: "rage", radius: 0.5, duration: 999, anchor: "source" });
  },
};