import { isAlive } from "../systems/targeting.ts";
import type { StatModifier } from "../types.ts";
import type { TraitHook } from "./registry.ts";

// Hitmen with the most items become Big Shots and gain extra Attack Damage.
export const hitmakerHook: TraitHook = {
  statModifiers(mechanics, tier, ctx) {
    const shots = (mechanics.bigShotsByTier as number[] | undefined)?.[tier] ?? 1;
    const bonus = (mechanics.bonusDamageByTier as number[] | undefined)?.[tier] ?? 0;
    if (shots <= 0 || bonus <= 0) return [];
    const members = ctx.units
      .filter((unit) => unit.team === ctx.team && isAlive(unit) && unit.traits.includes("Hitmaker"))
      .sort((a, b) => b.items.length - a.items.length || a.id.localeCompare(b.id))
      .slice(0, shots);
    return members.map((unit) => ({
      unit,
      modifier: { percent: { damage: bonus } } as StatModifier,
    }));
  },
};
