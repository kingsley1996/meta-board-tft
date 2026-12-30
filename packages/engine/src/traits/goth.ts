import type { TraitHook } from "./registry.ts";

// Goth — the first time the holder damages an enemy each combat, steals 8%
// of their Attack Damage and adds it to the holder.
export const gothHook: TraitHook = {
  postDamage(source, target, healthDamage, tag, ctx) {
    if (tag === "passive" || healthDamage <= 0 || !source.traits.includes("Goth")) return;
    if (source.championState.gothStolen) return;
    source.championState.gothStolen = 1;
    const percent = Number(ctx.mechanics?.stealPercent ?? 0.08);
    const stolen = target.stats.damage * percent;
    target.stats.damage = Math.max(0, target.stats.damage - stolen);
    source.stats.damage += stolen;
  },
};
