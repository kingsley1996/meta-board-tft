import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Shyvana — at the Health threshold she transforms into Dragon Form: max
// Health, Attack Speed, and every 3rd attack splashes magic damage.
export const shyvanaBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const shield = abilityValue(unit, "ShieldAP", [350, 400, 1000])
      + unit.stats.hp * abilityValue(unit, "ShieldHPPercent", 0.1);
    return [{
      kind: "shield",
      amount: shield,
      duration: abilityValue(unit, "ShieldDuration", 4),
      targets: "self",
    }];
  },

  onDamageTaken(unit, _source, _damage, _isAbility, _now) {
    if (unit.championState.shyvanaDragon) return;
    const threshold = abilityValue(unit, "TransformHealthThreshold", [0.7, 0.7, 0.95]);
    if (unit.stats.hp <= 0 || unit.hp / unit.stats.hp > threshold) return;
    unit.championState.shyvanaDragon = 1;
    const hpGain = abilityValue(unit, "DragonHealth", [250, 450, 2000]);
    unit.stats.hp += hpGain;
    unit.hp += hpGain;
    const attackSpeed = abilityValue(unit, "DragonAttackSpeed", [1.5, 1.5, 2.5]);
    unit.stats.attackSpeed *= 1 + attackSpeed;
  },

  onBasicAttackHit(unit) {
    if (!unit.championState.shyvanaDragon) return undefined;
    const every = Math.max(1, Math.round(abilityValue(unit, "NumAttacksDragon", 3)));
    if (unit.attackCount % every !== 0) return undefined;
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc1", [100, 150, 3000]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Dragon Form",
        abilityDamage: true,
      },
    };
  },

  onBasicAttackArea(unit, target, units) {
    if (!unit.championState.shyvanaDragon) return [];
    const every = Math.max(1, Math.round(abilityValue(unit, "NumAttacksDragon", 3)));
    if (unit.attackCount % every !== 0) return [];
    return units
      .filter((other) => other.id !== target.id && other.team !== unit.team && other.hp > 0 && other.cc.untargetable <= 0)
      .filter((other) => {
        const dx = other.position.col - target.position.col;
        const dy = other.position.row - target.position.row;
        return Math.abs(dx) + Math.abs(dy) <= 1 || (dx === 0 && dy === 0);
      })
      .map((other) => ({
        target: other,
        amount: abilityValue(unit, "MagicDamageCalc1", [100, 150, 3000]),
        damageType: "magic" as const,
        effectTag: "Dragon Form",
        canCrit: false,
        abilityDamage: true,
      }));
  },
};
