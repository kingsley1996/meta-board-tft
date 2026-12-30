import type { TraitHook } from "./registry.ts";

// Rock (4+): the Infernal Idol heals for 10% of damage dealt by Rock champions.
export const rockHook: TraitHook = {
  postDamage(source, _target, healthDamage, tag, ctx) {
    if (tag === "passive" || ctx.tier < 1 || healthDamage <= 0 || !source.traits.includes("Rock")) return;
    const percent = Number(ctx.mechanics?.healPercent ?? 0.1);
    ctx.heal?.(source, source, healthDamage * percent, "rock idol");
  },
};
