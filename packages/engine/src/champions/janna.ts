import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Janna — every 4/4/1 casts triggers Heaven's Gale, damaging every enemy over 45s.
export const jannaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit): AbilityEffect[] {
    const casts = (unit.championState.jannaCasts ?? 0) + 1;
    unit.championState.jannaCasts = casts;
    const needed = Math.max(1, Math.round(abilityValue(unit, "NumCastsForStorm", [4, 4, 1])));
    if (casts % needed !== 0) return [];
    return [{
      kind: "damageOverTime",
      amount: abilityValue(unit, "MagicDamageCalc1", [1950, 3000, 9000]),
      amountMode: "total",
      duration: 45,
      tickInterval: 1,
      damageType: "magic",
      targets: "allEnemies",
      effectTag: "Heaven's Gale",
      statusName: "Heaven's Gale",
    }];
  },
};
