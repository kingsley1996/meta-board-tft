import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Senna — "Senna Mark": marked enemies detonate after 5s for physical damage
// (measured ~290 2★). Modeled as a delayed detonate on the cast target.
export const sennaBehavior: ChampionBehavior = {
  abilityEffectsForCast(): AbilityEffect[] {
    return [
      {
        kind: "damage",
        amount: [200, 290, 1500],
        damageType: "physical",
        targets: "current",
        delay: 5,
        effectTag: "detonate",
      },
    ];
  },
};