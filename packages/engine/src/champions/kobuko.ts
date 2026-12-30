import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Kobuko — passive: the strongest Kobuko gains bonus Health equal to 75% of
// your Hyperpop Hype.
export const kobukoBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    const engine = (unit as unknown as { engineRef?: { options?: { hype?: number } } }).engineRef;
    const hype = Number(engine?.options?.hype ?? 0);
    if (hype <= 0) return;
    const gain = hype * abilityValue(unit, "HealthPerHype", 0.75);
    unit.stats.hp += gain;
    unit.hp += gain;
  },
};
