import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Yorick — splits his heal between an upfront heal and a 3-second heal-over-time,
// drops a damaging solo zone, then lands a delayed final note that Slows.
export const yorickBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const totalHeal = abilityValue(unit, "HealthCalc1", [579, 669, 1604]);
    const upfrontPercent = abilityValue(unit, "UpfrontHealPercent", 0.4);
    const upfront = totalHeal * upfrontPercent;
    const radius = abilityValue(unit, "HexRange", 2);
    const slow = abilityValue(unit, "ChillAmount", 20) / 100;
    return [
      { kind: "heal", amount: upfront, targets: "self" },
      {
        kind: "healOverTime",
        amount: totalHeal - upfront,
        amountMode: "total",
        duration: 3,
        tickInterval: abilityValue(unit, "ZoneTickRate", 0.25),
        effectTag: "solo heal",
        targets: "self",
      },
      {
        kind: "zone",
        zoneDamagePerSecond: abilityValue(unit, "MagicDamageCalc2", [25, 40, 1250]),
        damageType: "magic",
        radius,
        duration: 5,
        tickInterval: 1,
        center: "source",
        effectTag: "solo",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [100, 150, 2400]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
        delay: 4.5,
        effectTag: "final note",
      },
      {
        kind: "status",
        statusName: "Slow",
        displayName: "Slow",
        duration: abilityValue(unit, "DebuffDuration", 4),
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
        delay: 4.5,
        statusModifiers: { percent: { attackSpeed: -slow } },
      },
    ];
  },
};
