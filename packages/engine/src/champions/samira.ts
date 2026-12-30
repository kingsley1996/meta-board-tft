import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Samira — when she critically strikes an enemy, they become Captivated for 7s.
export const samiraBehavior: ChampionBehavior = {
  onCrit(unit, target, applyStatus) {
    applyStatus(target, "Captivate", unit.id, abilityValue(unit, "CaptivateDuration", 7), 1);
  },
};
