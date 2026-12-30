import type { TraitHook } from "./registry.ts";

// R&B — team takes AbilityDamageBlocked less damage from Abilities.
export const rnbHook: TraitHook = {
  abilityDamageReduction(_unit, mechanics) {
    return Number(mechanics.abilityReduction ?? 0.06);
  },
};
