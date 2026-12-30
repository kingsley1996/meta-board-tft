import { hasStatus } from "../systems/status.ts";
import type { TraitHook } from "./registry.ts";

// Classical members gain flat Damage Amp per breakpoint and +1% for every 6
// seconds an enemy is Captivated (summed across currently Captivated enemies).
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
};
