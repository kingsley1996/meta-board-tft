import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Rakan — dashes (dataset movement phase), throws star-scaled feathers into a
// 1-hex area, and knocks up enemies within 2 hexes. Boy Band clones are placed
// by the trait's startClones data and spawnStartingClones.
export const rakanBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const feathers = Math.max(1, Math.round(abilityValue(unit, "NumFeathers", [8, 8, 32])));
    return [
      {
        kind: "missiles",
        amount: abilityValue(unit, "MagicDamageCalc1", [125, 210, 2400]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius: 1,
        center: "target",
        includeCenter: true,
        repeat: feathers,
        effectTag: "feather",
      },
      {
        kind: "stun",
        duration: abilityValue(unit, "KnockupDuration", 0.75),
        targets: "adjacentEnemies",
        radius: 2,
        center: "target",
        includeCenter: true,
      },
    ];
  },
};
