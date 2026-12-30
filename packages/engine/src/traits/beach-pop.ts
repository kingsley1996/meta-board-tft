import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Beach Pop instruments heal empowered allies for 2% max Health every 3s;
// Beach Pop champions also regain Mana every 3s.
export const beachPopHook: TraitHook = {
  onUpdate(_unit, mechanics, _tier, ctx) {
    const interval = Number(mechanics.interval ?? 3);
    const healKey = `trait:beachpop:${ctx.team}:healNext`;
    let next = ctx.state.get(healKey) ?? interval;
    while (next <= ctx.time + 1e-9) {
      for (const ally of ctx.units) {
        if (ally.team !== ctx.team || !isAlive(ally)) continue;
        ctx.heal?.(ally, ally, ally.stats.hp * Number(mechanics.healPercent ?? 0.02), "beach pop");
      }
      next += interval;
    }
    ctx.state.set(healKey, next);
    const manaKey = `trait:beachpop:${ctx.team}:manaNext`;
    let manaNext = ctx.state.get(manaKey) ?? interval;
    while (manaNext <= ctx.time + 1e-9) {
      for (const ally of ctx.units) {
        if (ally.team !== ctx.team || !isAlive(ally) || !ally.traits.includes("Beach Pop")) continue;
        ctx.addMana?.(ally, Number(mechanics.mana ?? 5));
      }
      manaNext += interval;
    }
    ctx.state.set(manaKey, manaNext);
  },
};
