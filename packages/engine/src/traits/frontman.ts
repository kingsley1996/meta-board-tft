import type { TraitHook } from "./registry.ts";

// Frontman members gain extra Health on their first cast, moving from the
// pre-cast bonus to the post-cast bonus.
export const frontmanHook: TraitHook = {
  onCast(caster, mechanics, tier) {
    if (!caster.traits.includes("Frontman") || caster.championState.frontmanCasted) return;
    const pre = (mechanics.prePercent as number[] | undefined)?.[tier] ?? 0;
    const post = (mechanics.postPercent as number[] | undefined)?.[tier] ?? pre;
    caster.championState.frontmanCasted = 1;
    if (post <= pre) return;
    const nextMaxHp = Math.round(caster.stats.hp * (1 + post) / (1 + pre));
    const gain = nextMaxHp - caster.stats.hp;
    caster.stats.hp = nextMaxHp;
    caster.hp += gain;
  },
};
