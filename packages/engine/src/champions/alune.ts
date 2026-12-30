import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Alune — if the spotlight target dies, split excess damage among the 2
// nearest enemies.
export const aluneBehavior: ChampionBehavior = {
  onKill(unit): AbilityEffect[] {
    const overkill = Number(unit.championState.lastOverkill ?? 0);
    unit.championState.lastOverkill = 0;
    if (overkill <= 0) return [];
    const targets = Math.max(1, Math.round(abilityValue(unit, "OverkillNumTargets", 2)));
    return [{
      kind: "damage",
      amount: overkill / targets,
      damageType: "magic",
      targets: "nearestEnemies",
      count: targets,
      effectTag: "Alune excess",
    }];
  },
};
