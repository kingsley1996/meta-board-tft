import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Briar — after casting, her next attacks are replaced by Frenzy slashes.
export const briarBehavior: ChampionBehavior = {
  onCastComplete(unit) {
    unit.championState.briarFrenzy = Math.max(1, Math.round(abilityValue(unit, "NumFrenzyAttacks", 3)));
  },

  modifyBasicAttack(unit, attack) {
    const remaining = unit.championState.briarFrenzy ?? 0;
    if (remaining <= 0) return attack;
    unit.championState.briarFrenzy = remaining - 1;
    return {
      amount: abilityValue(unit, "PhysicalDamageCalc2", [83, 125, 210]),
      damageType: "physical",
      effectTag: "Frenzy",
      abilityDamage: true,
    };
  },
};
