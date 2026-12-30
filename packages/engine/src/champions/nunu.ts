import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Nunu & Willump passive: gain 10/10/40 Mana Regen.
export const nunuBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    unit.stats.manaRegen += abilityValue(unit, "ManaRegen", [10, 10, 40]);
  },
};
