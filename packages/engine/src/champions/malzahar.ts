import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Malzahar — beam DoT on the target plus four area pulses that Shred Magic
// Resist in the 1-hex area around the target.
export const malzaharBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const duration = abilityValue(unit, "DamageOverSecondsDONTCHANGE", 2);
    const radius = abilityValue(unit, "AOEHexRange", 1);
    const shred = abilityValue(unit, "ShredPercent", 30) / 100;
    return [
      {
        kind: "damageOverTime",
        amount: abilityValue(unit, "MagicDamageCalc1", [275, 415, 660]),
        duration,
        tickInterval: 1 / 6,
        damageType: "magic",
        targets: "current",
        effectTag: "beam",
        statusName: "Shred",
      },
      {
        kind: "damageOverTime",
        amount: abilityValue(unit, "MagicDamageCalc2", [36, 54, 86]),
        duration,
        tickInterval: 0.5,
        amountMode: "perTick",
        damageType: "magic",
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
        effectTag: "pulse",
        statusName: "Shred",
        visuals: [
          { kind: "beam", color: "arcane", anchor: "target", duration: 0.45, width: 0.12, _perHit: true },
          { kind: "hexes", color: "arcane", anchor: "target", duration: 0.45, _perHit: true },
          { kind: "burst", color: "arcane", anchor: "target", duration: 0.4, radius: 1.5, _perHit: true },
        ],
      },
      {
        kind: "status",
        statusName: "Shred",
        displayName: "Shred",
        duration: abilityValue(unit, "ShredDuration", 4),
        targets: "adjacentEnemies",
        radius,
        center: "target",
        includeCenter: true,
        statusModifiers: { percent: { magicResist: -shred } },
      },
    ];
  },
};
