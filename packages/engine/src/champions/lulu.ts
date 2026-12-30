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
          amount: [0.45, 0.55, 0.65],
          duration: 5,
          statusName: "Whimsy",
          targets: "lowestHpAlly",
        },
      ];
    }

    return [
      {
        kind: "status",
        statusName: "Wild Growth",
        displayName: "Wild Growth",
        duration: 5,
        targets: "lowestHpAlly",
      },
      {
        kind: "maxHealth",
        amount: abilityValue(unit, "HealthCalc1", [175, 260, 395]),
        duration: 5,
        targets: "lowestHpAlly",
      },
      {
        kind: "zone",
        zoneDamagePerSecond: abilityValue(unit, "MagicDamageCalc3", [20, 30, 45]),
        damageType: "magic",
        radius: 1,
        duration: 5,
        tickInterval: 1,
        center: "target",
        targets: "lowestHpAlly",
        effectTag: "Wild Growth",
      },
    ];
  },
};
