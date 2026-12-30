import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Amumu gains Armor and Magic Resist if he starts combat with no adjacent allies.
export const emoHook: TraitHook = {
  statModifiers(mechanics, _tier, ctx) {
    const values = mechanics.armorByStar as number[] | undefined;
    if (!values) return [];
    const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
    const grants: { unit: (typeof roster)[number]; modifier: { armor: number; magicResist: number } }[] = [];
    for (const unit of roster) {
      if (!unit.traits.includes("Emo")) continue;
      if (roster.some((other) => other.id !== unit.id && distance(unit.position, other.position) <= 1)) continue;
      const bonus = values[unit.star - 1] ?? values[values.length - 1] ?? 0;
      grants.push({ unit, modifier: { armor: bonus, magicResist: bonus } });
    }
    return grants;
  },
};
