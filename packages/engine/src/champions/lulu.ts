import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const luluBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit) {
    const castCount = unit.championState.luluCastCount ?? 0;
    unit.championState.luluCastCount = castCount + 1;
    if (castCount % 2 === 0) {
      return [
        {
          kind: "attackSpeed",
          amount: abilityValue(unit, "AttackSpeedCalc1", [0.8, 0.9, 1]),
          duration: abilityValue(unit, "WhimsyDuration", 5),
          statusName: "Whimsy",
          statusValue: abilityValue(unit, "MagicDamageCalc2", [20, 30, 45]),
          targets: "lowestHpAlly",
        },
      ];
    }

    return [
      {
        kind: "status",
        statusName: "Wild Growth",
        displayName: "Wild Growth",
        duration: abilityValue(unit, "WildGrowthDuration", 5),
        targets: "lowestHpAlly",
      },
      {
        kind: "maxHealth",
        amount: abilityValue(unit, "HealthCalc1", [175, 260, 395]),
        duration: abilityValue(unit, "WildGrowthDuration", 5),
        targets: "lowestHpAlly",
      },
      {
        kind: "zone",
        zoneDamagePerSecond: abilityValue(unit, "MagicDamageCalc3", [20, 30, 45]),
        damageType: "magic",
        radius: 1,
        duration: abilityValue(unit, "WildGrowthDuration", 5),
        tickInterval: abilityValue(unit, "WildGrowthTickInterval", 1),
        center: "target",
        targets: "lowestHpAlly",
        effectTag: "Wild Growth",
      },
    ];
  },
};
