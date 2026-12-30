import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const swainBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit) {
    const castCount = (unit.championState.swainCastCount ?? 0) + 1;
    unit.championState.swainCastCount = castCount;

    if (castCount === 1) {
      return [];
    }

    const healAmount = starValue([275, 350, 475], unit.star);
    const damageIncrease = starValue([5, 8, 12], unit.star);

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
        targets: "self",
      },
    ];
  },
};