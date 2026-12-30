import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Jax — EDM Upgrade: fire beams at the 2 nearest enemies for EDM_APDamage.
export const jaxBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    if (!unit.traits.includes("EDM")) return [];
    const engine = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const edmAllies = (engine?.units ?? []).filter((ally) => ally.team === unit.team && ally.traits.includes("EDM"));
    if (edmAllies.length < 2) return [];
    return [{
      kind: "damage",
      amount: abilityValue(unit, "EDM_APDamage", [42, 63, 100]),
      damageType: "magic",
      targets: "nearestEnemies",
      count: Math.max(1, Math.round(abilityValue(unit, "EDM_NumBeams", 2))),
      effectTag: "EDM beam",
    }];
  },
};
