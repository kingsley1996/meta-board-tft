import { isAlive } from "../systems/targeting.ts";
import { hasStatus } from "../systems/status.ts";
import type { TraitHook } from "./registry.ts";

// Classical members gain flat Damage Amp per breakpoint and +1% for every 6
// seconds an enemy is Captivated. At 4+ members, Captivated enemies throw
// roses on death healing a Classical ally for 10% Health.
export const classicalHook: TraitHook = {
  outgoingDamageAmp(unit, mechanics, tier, ctx) {
    if (!unit.traits.includes("Classical")) return 0;
    const base = (mechanics.tiers as number[] | undefined)?.[tier] ?? 0;
    let bonus = 0;
    for (const other of ctx.units) {
      if (other.team === unit.team || !hasStatus(other, "Captivate")) continue;
      const status = other.statuses.find((entry) => entry.effectType === "Captivate");
      if (status) bonus += 0.01 * Math.floor(Math.max(0, ctx.time - status.startedAt) / 6);
    }
    return base + bonus;
  },

  postDamage(_source, target, healthDamage, _tag, ctx) {
    if (ctx.tier < 1 || healthDamage <= 0 || target.hp > 0 || !hasStatus(target, "Captivate")) return;
    const allies = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit) && unit.traits.includes("Classical"));
    if (!allies.length) return;
    const healer = allies.sort((a, b) => b.star - a.star || b.stats.hp - a.stats.hp || a.id.localeCompare(b.id))[0]!;
    const percent = Number(ctx.mechanics?.roseHealPercent ?? 0.1);
    ctx.heal?.(healer, healer, healer.stats.hp * percent, "classical roses");
  },
};
