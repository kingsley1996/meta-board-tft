import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Zac — charges with Durability and a split heal, then lands on the target's
// area based on his star-scaled charge, radius and knockup duration.
export const zacBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const totalHeal = abilityValue(unit, "HealthCalc1", [631, 681, 1656]);
    const upfrontPercent = abilityValue(unit, "HealPercentInitial", 0.4);
    const upfront = totalHeal * upfrontPercent;
    const charge = abilityValue(unit, "ChargeDuration", [2, 2, 1]);
    const rawDurability = (unit.abilityAttributes?.Durability
      ?? unit.abilityAttributes?.["TFTCalculationAttributes.Durability"]
      ?? [0.15, 0.15, 0.5]) as readonly number[];
    const statusModifiers = rawDurability.slice(0, 3).map((value) => ({ damageReduction: value }));
    return [
      { kind: "heal", amount: upfront, targets: "self" },
      {
        kind: "healOverTime",
        amount: totalHeal - upfront,
        amountMode: "total",
        duration: charge,
        tickInterval: abilityValue(unit, "HealTickRate", 0.25),
        effectTag: "charge heal",
        targets: "self",
      },
      {
        kind: "status",
        statusName: "Charging",
        displayName: "Charging",
        duration: charge,
        targets: "self",
        statusModifiers,
      },
    ];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const radius = abilityValue(unit, "HexRangeAOE", 1);
    const knockup = abilityValue(unit, "KnockupDuration", [0.5, 0.5, 4]);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [250, 375, 3500]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
      },
      { kind: "stun", duration: knockup, targets: "adjacentEnemies", radius, center: "target", includeCenter: true },
      {
        kind: "status",
        statusName: "Knockup",
        displayName: "Knockup",
        duration: knockup,
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
      },
    ];
  },
};
