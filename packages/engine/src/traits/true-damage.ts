import type { TraitHook } from "./registry.ts";

// True Damage A-Side: True Damage members deal bonus true damage based on
// damage dealt. Extra damage uses tag "passive" so it does not retrigger.
export const trueDamageHook: TraitHook = {
  postDamage(source, target, healthDamage, tag, ctx) {
    if (tag === "passive" || !source.traits.includes("True Damage") || target.team === source.team) return;
    if (healthDamage <= 0 || target.deadAt !== null) return;
    const percents = ctx.mechanics?.percentByTier as number[] | undefined;
    const percent = percents?.[ctx.tier] ?? 0;
    if (percent <= 0) return;
    ctx.damage?.(source, target, healthDamage * percent, "true", "True Damage");
  },
};
