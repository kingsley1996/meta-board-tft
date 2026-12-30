import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Lux — killing an enemy with the beam refunds Mana.
export const luxBehavior: ChampionBehavior = {
  onKill(unit) {
    const refund = abilityValue(unit, "ManaRefundOnKill", 8);
    unit.mana = Math.min(unit.stats.mana, unit.mana + refund);
  },
};
