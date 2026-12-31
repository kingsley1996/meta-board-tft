import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Akali (K/DA) — every 3rd cast ignites the paint, damaging painted enemies
// for PhysicalDamageCalc3.
export const akaliKdaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = (unit.championState.akaliKdaCasts ?? 0) + 1;
    unit.championState.akaliKdaCasts = casts;
    const every = Math.max(1, Math.round(abilityValue(unit, "NumCastsForMegaCast", 3)));
    if (casts % every !== 0) return [];
    return [{
      kind: "damage",
      amount: abilityValue(unit, "PhysicalDamageCalc3", [260, 390, 19496.75]),
      damageType: "physical",
      targets: "allEnemies",
      requiresStatus: "Painted",
      effectTag: "ignite",
    }];
  },
};
