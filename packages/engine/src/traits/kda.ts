import { isAlive } from "../systems/targeting.ts";
import type { TraitMechanics } from "../types.ts";
import type { TraitCombatStartEffect, TraitHook } from "./registry.ts";

function boostMultiplier(mechanics: TraitMechanics, tier: number): number {
  return tier >= 3 ? 1 + Number(mechanics.boost ?? 0.25) : 1;
}

// K/DA songs unlock at total star thresholds; the 10-star tier boosts earlier songs.
export const kdaHook: TraitHook = {
  combatStartEffects(mechanics, tier, ctx) {
    const effects: TraitCombatStartEffect[] = [];
    if (tier >= 1) {
      const percent = Number(mechanics.shieldPercent ?? 0.12) * boostMultiplier(mechanics, tier);
      const duration = Number(mechanics.shieldDuration ?? 8);
      for (const unit of ctx.units) {
        if (unit.team !== ctx.team || !isAlive(unit) || !unit.traits.includes("K/DA")) continue;
        effects.push({ kind: "shield", target: unit, amount: unit.stats.hp * percent, duration });
      }
    }
    if (tier >= 4) {
      const duration = Number(mechanics.stunDuration ?? 0.8);
      for (const unit of ctx.units) {
        if (unit.team === ctx.team || !isAlive(unit)) continue;
        effects.push({ kind: "status", target: unit, effectType: "stun", duration, value: 1 });
      }
    }
    return effects;
  },

  onUpdate(unit, mechanics, tier, ctx) {
    if (!unit.traits.includes("K/DA") || tier < 2) return;
    const baseBonus = Number(mechanics.asBonus ?? 0.45) * boostMultiplier(mechanics, tier);
    const duration = Math.max(1e-9, Number(mechanics.asDuration ?? 8));
    const targetBonus = baseBonus * Math.max(0, 1 - ctx.time / duration);
    const applied = unit.championState["kda:asApplied"] ?? 0;
    if (Math.abs(targetBonus - applied) < 1e-9) return;
    unit.stats.attackSpeed *= (1 + targetBonus) / (1 + applied);
    unit.championState["kda:asApplied"] = targetBonus;
  },
};
