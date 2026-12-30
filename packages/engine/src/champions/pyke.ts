import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Pyke — damage from Pyke executes enemies below the Health threshold.
export const pykeBehavior: ChampionBehavior = {
  executeThreshold(unit) {
    const base = abilityValue(unit, "ExecuteBase", 0.08);
    const ap = abilityValue(unit, "ExecuteAP", [0.02, 0.02, 0.85]);
    return Math.min(1, base + ap);
  },
};
