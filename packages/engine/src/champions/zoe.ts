import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Zoe — if the paddle ball kills its target, excess damage ricochets to the
// next enemy hit.
export const zoeBehavior: ChampionBehavior = {
  onKill(unit): AbilityEffect[] {
    const overkill = Number(unit.championState.lastOverkill ?? 0);
    unit.championState.lastOverkill = 0;
    if (overkill <= 0) return [];
    return [{
      kind: "damage",
      amount: overkill,
      damageType: "magic",
      targets: "nearestEnemies",
      count: 1,
      effectTag: "Zoe ricochet",
    }];
  },
};
