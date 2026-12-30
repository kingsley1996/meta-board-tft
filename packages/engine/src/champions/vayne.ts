import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Vayne — passive tumbles on cast or when hit, gaining Durability for 2s
// (4s cooldown). Active enhances the next 3 attacks with bonus true damage.
export const vayneBehavior: ChampionBehavior = {
  onCastStart(unit, _target, applyStatus) {
    const now = (unit as unknown as { engineRef?: { time: number } }).engineRef?.time ?? 0;
    const readyAt = unit.championState.vayneTumbleReadyAt ?? -Infinity;
    if (now < readyAt - 1e-9) return;
    const durability = 1 - abilityValue(unit, "DurabilityCalc1", 0.7778);
    const duration = abilityValue(unit, "DurabilityDuration", 2);
    applyStatus(unit, "Darkest Hour", unit.id, duration, 1, { statModifiers: { damageReduction: durability } });
    unit.championState.vayneTumbleReadyAt = now + abilityValue(unit, "TumbleCooldown", 4);
  },

  onDamageTaken(unit, _source, _damage, _isAbility, now = 0) {
    const readyAt = unit.championState.vayneTumbleReadyAt ?? -Infinity;
    if (now < readyAt - 1e-9) return;
    const engine = (unit as unknown as { engineRef?: { applyStatus?: Function } }).engineRef;
    const durability = 1 - abilityValue(unit, "DurabilityCalc1", 0.7778);
    const duration = abilityValue(unit, "DurabilityDuration", 2);
    if (engine?.applyStatus) {
      (engine as unknown as { applyStatus: Function }).applyStatus(unit, "Darkest Hour", unit.id, duration, 1, "refresh", undefined, {
        statModifiers: { damageReduction: durability },
      });
    }
    unit.championState.vayneTumbleReadyAt = now + abilityValue(unit, "TumbleCooldown", 4);
  },

  onCastComplete(unit) {
    unit.championState.vayneEnhanced = Math.max(1, Math.round(abilityValue(unit, "NumAttacks", 3)));
  },

  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.vayneEnhanced ?? 0;
    if (remaining <= 0) return attack;
    unit.championState.vayneEnhanced = remaining - 1;
    unit.championState.vayneEnhancedHit = 1;
    return {
      amount: abilityValue(unit, "PhysicalDamageCalc1", [175, 265, 2400]),
      damageType: "physical",
      effectTag: "Darkest Hour",
    };
  },

  onBasicAttackHit(unit, target, effectTag) {
    if (effectTag !== "Darkest Hour" || !unit.championState.vayneEnhancedHit) return undefined;
    unit.championState.vayneEnhancedHit = 0;
    const percent = abilityValue(unit, "PercentMaxHealthDamage", [0.015, 0.025, 0.2]);
    const engine = (unit as unknown as { engineRef?: { damage?: Function } }).engineRef;
    engine?.damage?.(unit, target, target.stats.hp * percent, "true", false, "passive", 0, new Set(), "Darkest Hour");
    return undefined;
  },
};
