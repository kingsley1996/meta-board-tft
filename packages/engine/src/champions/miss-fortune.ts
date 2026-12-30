import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Miss Fortune — pinball bounces up to 12 times, losing 30% damage per hit
// down to a 20% floor.
export const missFortuneBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const base = abilityValue(unit, "PhysicalDamageCalc1", [165, 250, 2245]);
    const hits = Math.max(1, Math.round(abilityValue(unit, "ProjectileHitNumBeforeExpire", 12)));
    const reduction = abilityValue(unit, "DamageReductionPerHit", 0.3);
    const floor = abilityValue(unit, "MinimumDamagePercent", 0.2);
    return Array.from({ length: hits }, (_, index) => ({
      kind: "damage" as const,
      amount: base * Math.max(floor, (1 - reduction) ** index),
      damageType: "physical" as const,
      targets: "current" as const,
      delay: index * 0.05,
      effectTag: "pinball",
    }));
  },
};
