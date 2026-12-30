import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

function heartsteelBias(unit: UnitRuntime): boolean {
  const engine = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
  return (engine?.units ?? []).filter((ally) => ally.team === unit.team && ally.traits.includes("Heartsteel")).length >= 3;
}

// Ezreal — missile + detonation; with Heartsteel Bias the detonation deals
// 25% more damage and every 3rd cast hits a 2-hex radius instead.
export const ezrealBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = (unit.championState.ezrealCasts ?? 0) + 1;
    unit.championState.ezrealCasts = casts;
    const bias = heartsteelBias(unit);
    const factor = bias ? 1 + abilityValue(unit, "HeartsteelStan_PercentIncreasedAbilityDamage", 0.25) : 1;
    const radius = bias && casts % 3 === 0 ? 2 : 1;
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [230, 345, 530]) * factor,
        damageType: "physical",
        targets: "current",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc2", [75.9, 113.85, 174.9]) * factor,
        damageType: "physical",
        targets: "adjacentEnemies",
        radius,
        center: "target",
      },
    ];
  },
};
