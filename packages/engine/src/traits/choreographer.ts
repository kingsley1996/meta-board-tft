import { isAlive } from "../systems/targeting.ts";
import type { UnitRuntime } from "../types.ts";
import type { TraitCombatStartEffect, TraitHook } from "./registry.ts";

export function isFrontTwoRows(unit: UnitRuntime): boolean {
  if (unit.team === 0) return unit.position.row >= 4 && unit.position.row <= 5;
  return unit.position.row >= 2 && unit.position.row <= 3;
}

// Allies starting in the front two rows gain a Shield; all other allies gain
// Damage Amp. Choreographers receive double.
export const choreographerHook: TraitHook = {
  outgoingDamageAmp(unit, mechanics, tier) {
    if (isFrontTwoRows(unit)) return 0;
    const tiers = mechanics.damageAmp as number[] | undefined;
    const base = tiers?.[tier] ?? 0;
    return base * (unit.traits.includes("Choreographer") ? 2 : 1);
  },

  combatStartEffects(mechanics, tier, ctx) {
    const shields = mechanics.shields as number[] | undefined;
    const base = shields?.[tier] ?? 150;
    const duration = Number(mechanics.shieldDuration ?? 999);
    const effects: TraitCombatStartEffect[] = [];
    for (const unit of ctx.units) {
      if (unit.team !== ctx.team || !isAlive(unit) || !isFrontTwoRows(unit)) continue;
      effects.push({
        kind: "shield",
        target: unit,
        amount: base * (unit.traits.includes("Choreographer") ? 2 : 1),
        duration,
      });
    }
    return effects;
  },
};
