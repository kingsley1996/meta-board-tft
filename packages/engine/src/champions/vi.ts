import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Vi — EDM Upgrade: slam one more time and heal 15% of damage dealt.
export const viBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    if (!unit.traits.includes("EDM")) return [];
    const engine = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const edmAllies = (engine?.units ?? []).filter((ally) => ally.team === unit.team && ally.traits.includes("EDM"));
    if (edmAllies.length < 2) return [];
    return [{
      kind: "damage",
      amount: abilityValue(unit, "PhysicalDamageCalc1", [130, 200, 1000]),
      damageType: "physical",
      targets: "current",
      effectTag: "EDM slam",
      healPercentDamage: abilityValue(unit, "EDMUpgradeHealPercent", 0.15),
    }];
  },
};
