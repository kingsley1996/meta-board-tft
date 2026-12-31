import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Taliyah — "Crowd Surfing".
// Every cast throws 3 rocks at the target (magic). Every 3rd cast she instead
// surfs in a line, damaging and briefly knocking up enemies hit (modeled as a
// short stun on the nearest enemies; the max-Health% portion is not modeled).
function rocks(unit: UnitRuntime): AbilityEffect[] {
  return [
    {
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc2", [200, 300, 2000]),
      damageType: "magic",
      targets: "current",
      repeat: 3,
      effectTag: "rock",
    },
  ];
}

function wave(unit: UnitRuntime): AbilityEffect[] {
  return [
    {
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [160, 240, 2000]),
      damageType: "magic",
      targets: "nearestEnemies",
      count: 3,
      effectTag: "wave",
    },
    {
      kind: "damage",
      amount: { maxHealth: abilityValue(unit, "GenericCalc1", [0.03, 0.04, 0.5]) },
      damageType: "magic",
      targets: "nearestEnemies",
      count: 3,
      effectTag: "wave",
    },
    {
      kind: "stun",
      duration: abilityValue(unit, "KnockupDuration", 0.5),
      targets: "nearestEnemies",
      count: 3,
    },
  ];
}

export const taliyahBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime) {
    const casts = (unit.championState.taliyahCasts ?? 0) + 1;
    unit.championState.taliyahCasts = casts;
    const every = Math.max(1, Math.round(abilityValue(unit, "WaveEveryNthCast", 3)));
    return casts % every === 0 ? wave(unit) : rocks(unit);
  },
};