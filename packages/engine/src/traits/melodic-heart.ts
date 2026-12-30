import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import type { TraitCombatStartEffect, TraitHook } from "./registry.ts";

// Melodic Heart — the strongest Gwen is surrounded by Mist for 12s (cannot be
// targeted by attacks); allies within the Mist gain 10% Durability.
export const melodicHeartHook: TraitHook = {
  combatStartEffects(_mechanics, _tier, ctx) {
    const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
    const gwen = roster
      .filter((unit) => unit.traits.includes("Melodic Heart"))
      .sort((a, b) => b.star - a.star || b.stats.hp - a.stats.hp || a.id.localeCompare(b.id))[0];
    if (!gwen) return [];
    const duration = 12;
    const effects: TraitCombatStartEffect[] = [{
      kind: "status" as const,
      target: gwen,
      duration,
      effectType: "Melodic Mist",
      value: 1,
      statModifiers: { dodgeChance: 1 },
    }];
    for (const ally of roster) {
      if (ally.id === gwen.id) continue;
      if (distance(gwen.position, ally.position) > 2) continue;
      effects.push({
        kind: "status" as const,
        target: ally,
        duration,
        effectType: "Melodic Mist",
        value: 1,
        statModifiers: { damageReduction: 0.1 },
      });
    }
    return effects;
  },
};
