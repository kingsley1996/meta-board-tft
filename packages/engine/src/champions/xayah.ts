import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Xayah — summons NumFeathers feathers (30/30/60) that each reduce Armor.
export const xayahBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const feathers = Math.max(1, Math.round(abilityValue(unit, "NumFeathers", [30, 30, 60])));
    const armorReduction = abilityValue(unit, "ArmorReduction", 1);
    const armor = -(armorReduction * feathers);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [26, 40, 166]),
        damageType: "physical",
        targets: "current",
        repeat: feathers,
        effectTag: "feather",
        visuals: [{ kind: "burst", color: "arcane", anchor: "target", duration: 0.2, radius: 0.3, _perHit: true }],
      },
      {
        kind: "status",
        statusName: "Xayah shred",
        displayName: "Xayah shred",
        duration: 5,
        targets: "current",
        statusModifiers: { armor },
      },
    ];
  },
};
