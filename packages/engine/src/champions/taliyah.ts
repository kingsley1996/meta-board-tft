import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Taliyah — "Crowd Surfing".
// Every cast throws 3 rocks at the target (magic). Every 3rd cast she instead
// surfs in a line, damaging and briefly knocking up enemies hit (modeled as a
// short stun on the nearest enemies; the max-Health% portion is not modeled).
function rocks(): AbilityEffect[] {
  return [
    {
      kind: "damage",
      amount: [200, 300, 2000],
      damageType: "magic",
      targets: "current",
      repeat: 3,
      effectTag: "rock",
    },
  ];
}

function wave(): AbilityEffect[] {
  return [
    {
      kind: "damage",
      amount: [160, 240, 2000],
      damageType: "magic",
      targets: "nearestEnemies",
      count: 3,
      effectTag: "wave",
    },
    {
      kind: "status",
      statusName: "Stun",
      displayName: "Knock Up",
      duration: 0.5,
      targets: "nearestEnemies",
      count: 3,
      statusValue: 1,
    },
  ];
}

export const taliyahBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime) {
    const casts = (unit.championState.taliyahCasts ?? 0) + 1;
    unit.championState.taliyahCasts = casts;
    return casts % 3 === 0 ? wave() : rocks();
  },
};