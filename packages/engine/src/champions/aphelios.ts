import { starValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

export const apheliosBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    const chakrams = Math.min(15, Math.floor(Math.max(0, unit.attackCount - 1) / 4));
    if (chakrams === 0) return attack;
    return {
      ...attack,
      amount: attack.amount + chakrams * starValue([7, 10, 200], unit.star),
    };
  },

  onCastComplete(unit, applyStatus) {
    applyStatus(unit, "BANG BANG", unit.id, 4, 1);
  },
};
