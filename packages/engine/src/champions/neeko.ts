import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Neeko — if her confetti streams kill, she permanently gains 1% Ability Power.
export const neekoBehavior: ChampionBehavior = {
  onKill(unit) {
    const gain = abilityValue(unit, "APGain", 0.01);
    unit.stats.abilityPower *= 1 + gain;
  },
};
