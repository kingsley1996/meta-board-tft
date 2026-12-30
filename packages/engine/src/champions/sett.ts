import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Sett — "Punch Line": gain 30% more max Health from all sources.
export const settBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    const multiplier = abilityValue(unit, "BonusMaxHealth", 1.3);
    if (multiplier <= 1) return;
    const gained = unit.stats.hp * (multiplier - 1);
    unit.stats.hp += gained;
    unit.hp += gained;
  },
};
