import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Windblessed — strongest Janna releases a tornado at combat start, knocking
// up enemies in its path (approximated as the 3 nearest enemies).
export const windblessedHook: TraitHook = {
  combatStartEffects(mechanics, _tier, ctx) {
    const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
    const janna = roster
      .filter((unit) => unit.traits.includes("Windblessed"))
      .sort((a, b) => b.star - a.star || a.id.localeCompare(b.id))[0];
    if (!janna) return [];
    const durations = (mechanics.knockupByStar as number[] | undefined) ?? [1.25, 1.75, 99];
    const duration = durations[janna.star - 1] ?? durations[0]!;
    const enemies = ctx.units
      .filter((unit) => unit.team !== ctx.team && isAlive(unit))
      .sort((a, b) => distance(janna.position, a.position) - distance(janna.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, 3);
    return enemies.map((enemy) => ({
      kind: "status" as const,
      target: enemy,
      duration,
      effectType: "stun",
      value: 1,
    }));
  },
};
