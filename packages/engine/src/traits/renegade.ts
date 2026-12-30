import type { TraitHook } from "./registry.ts";

// Renegade members gain Precision, critical strike chance/damage and (at 5)
// 10% Durability. The stat values come from trait levels in the dataset.
export const renegadeHook: TraitHook = {
  precision(unit) {
    return unit.traits.includes("Renegade");
  },
};
