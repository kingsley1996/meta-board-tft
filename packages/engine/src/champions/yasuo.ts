import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Yasuo — every 3rd cast knocks up the target and slams the surrounding area.
export const yasuoBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit): AbilityEffect[] {
    const casts = (unit.championState.yasuoCasts ?? 0) + 1;
    unit.championState.yasuoCasts = casts;
    if (casts % 3 !== 0) return [];
    const slam = abilityValue(unit, "GenericCalc1", [180, 270, 2000])
      + abilityValue(unit, "GenericCalc2", [30, 45, 200]);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc2", [400, 600, 2500]),
        damageType: "physical",
        targets: "current",
        effectTag: "Knockup",
      },
      { kind: "stun", duration: 1, targets: "current" },
      {
        kind: "damage",
        amount: slam,
        damageType: "physical",
        targets: "adjacentEnemies",
        radius: unit.star >= 3 ? 2 : 1,
        center: "target",
        includeCenter: true,
        effectTag: "slam",
      },
    ];
  },
};
