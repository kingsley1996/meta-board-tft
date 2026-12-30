import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Akali (True Damage) — deals 50% more damage to Tanks while casting.
export const akaliTrueDamageBehavior: ChampionBehavior = {
  damageAmp(_unit, target) {
    if (!/Tank/i.test(target.role)) return 0;
    return Math.max(0, abilityValue(_unit, "TankDamageIncrease", 1.5) - 1);
  },
};
