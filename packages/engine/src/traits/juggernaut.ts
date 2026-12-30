import type { TraitHook } from "./registry.ts";

// "18% Damage Reduction to 25% Damage Reduction" etc: linear between the
// breakthrough's full-health value and its missing-health maximum.
export const juggernautHook: TraitHook = {
  damageReduction(unit, mechanics, tier) {
    if (!unit.traits.includes("Juggernaut")) return 0;
    const tiers = mechanics.tiers as number[][] | undefined;
    const range = tiers?.[tier];
    if (!range) return 0;
    const missing = unit.stats.hp > 0 ? Math.max(0, 1 - unit.hp / unit.stats.hp) : 0;
    return range[0]! + (range[1]! - range[0]!) * Math.min(1, missing);
  },
};
