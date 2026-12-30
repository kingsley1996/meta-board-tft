import { isAlive } from "../systems/targeting.ts";
import type { EngineDataset, UnitRuntime } from "../types.ts";
import { activeTraitTier } from "../systems/traits.ts";
import type { TraitHook } from "./registry.ts";

// R&B — team takes AbilityDamageBlocked less damage from Abilities. At 2
// members, 70% of Mel's damage is redirected to Rell and Rell heals for 25%
// of damage dealt by Mel.
export const rnbHook: TraitHook = {
  abilityDamageReduction(_unit, mechanics) {
    return Number(mechanics.abilityReduction ?? 0.06);
  },

  postDamage(source, _target, healthDamage, tag, ctx) {
    if (tag === "passive" || ctx.tier < 1 || healthDamage <= 0) return;
    if (source.championId !== "DA_Mel19") return;
    const rell = ctx.units.find((unit) => unit.team === source.team && unit.championId === "DA_Rell19" && isAlive(unit));
    if (!rell) return;
    const percent = Number(ctx.mechanics?.rellHealPercent ?? 0.25);
    ctx.heal?.(source, rell, healthDamage * percent, "rnb");
  },
};

export function traitDamageRedirect(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  target: UnitRuntime,
): { ally: UnitRuntime; percent: number } | null {
  if (target.championId !== "DA_Mel19") return null;
  const trait = dataset.traits["R&B"];
  if (!trait?.mechanics || trait.mechanics.kind !== "rnb") return null;
  const tier = activeTraitTier(dataset, units, target.team, "R&B");
  if (tier < 1) return null;
  const ally = units.find((unit) => unit.team === target.team && unit.championId === "DA_Rell19" && isAlive(unit));
  if (!ally) return null;
  return { ally, percent: Number(trait.mechanics.redirectPercent ?? 0.7) };
}
