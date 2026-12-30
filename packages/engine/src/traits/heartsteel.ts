import { isAlive } from "../systems/targeting.ts";
import type { StatModifier } from "../types.ts";
import type { TraitHook } from "./registry.ts";

function scaledModifier(modifier: StatModifier, factor: number): StatModifier {
  const scaled: Record<string, unknown> = { ...modifier };
  if (modifier.percent) {
    scaled.percent = Object.fromEntries(
      Object.entries(modifier.percent).map(([stat, amount]) => [stat, typeof amount === "number" ? amount * factor : amount]),
    );
  }
  for (const [key, value] of Object.entries(modifier)) {
    if (key !== "percent" && key !== "traits" && typeof value === "number") scaled[key] = value * factor;
  }
  return scaled as StatModifier;
}

// Heartsteel members each grant a team-wide stat bonus; at 7 members,
// Heartsteel champions gain an additional 120% of those active bonuses.
export const heartsteelHook: TraitHook = {
  statModifiers(mechanics, tier, ctx) {
    const bonuses = mechanics.bonuses as Record<string, StatModifier> | undefined;
    if (!bonuses) return [];
    const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
    const extra = tier >= 3 ? Number(mechanics.extraBonus ?? 1.2) : 0;
    const grants: { unit: (typeof roster)[number]; modifier: StatModifier }[] = [];
    for (const donor of roster) {
      if (!donor.traits.includes("Heartsteel")) continue;
      const base = bonuses[donor.championId];
      if (!base) continue;
      for (const target of roster) {
        grants.push({ unit: target, modifier: base });
        if (extra > 0 && target.traits.includes("Heartsteel")) {
          grants.push({ unit: target, modifier: scaledModifier(base, extra) });
        }
      }
    }
    return grants;
  },
};
