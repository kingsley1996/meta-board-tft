import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Leona — calls down NumLasers (7/7/25) beams at nearby enemies, each dealing
// MagicDamageCalc1 and shredding Magic Resist by 4.
export const leonaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const lasers = Math.max(1, Math.round(abilityValue(unit, "NumLasers", [7, 7, 25])));
    return [
      {
        kind: "missiles",
        amount: abilityValue(unit, "MagicDamageCalc1", [50, 75, 1500]),
        damageType: "magic",
        targets: "nearestEnemies",
        count: 3,
        repeat: lasers,
        effectTag: "light",
      },
      {
        kind: "status",
        statusName: "Leona MR shred",
        displayName: "Leona MR shred",
        duration: 4,
        targets: "nearestEnemies",
        count: 3,
        statusModifiers: { magicResist: -abilityValue(unit, "MRShred", 4) },
      },
    ];
  },
};
