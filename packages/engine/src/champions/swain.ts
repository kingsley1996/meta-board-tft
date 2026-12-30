import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const swainBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit) {
    const castCount = (unit.championState.swainCastCount ?? 0) + 1;
    unit.championState.swainCastCount = castCount;

    if (castCount === 1) {
      return [];
    }

    const healAmount = abilityValue(unit, "HealthCalc2", [275, 350, 475]);
    const damageIncrease = abilityValue(unit, "MagicDamageCalc2", [5, 8, 12]);

    return [
      {
        kind: "heal",
        amount: healAmount,
        targets: "self",
      },
      {
        kind: "status",
        statusName: "Demon Form Damage Amp",
        displayName: "Demon Form Damage Amp",
        duration: 30,
        statusValue: damageIncrease,
        statusModifiers: { damageAmp: damageIncrease / 100 },
        targets: "self",
      },
    ];
  },
};