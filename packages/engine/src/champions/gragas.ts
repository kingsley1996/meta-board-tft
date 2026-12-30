import { abilityValue } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

export const gragasBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    if (!unit.statuses.some((status) => status.effectType === "fan-clubbing")) return;
    const engine = (unit as UnitRuntime & { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const kdaThreeStarAllies = (engine?.units ?? []).filter((ally) =>
      ally.id !== unit.id && ally.team === unit.team && ally.star >= 3 && ally.traits.includes("K/DA")).length;
    const multiplier = 1 + 0.12 * kdaThreeStarAllies;
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc1", [117, 137, 157]) * multiplier,
        damageType: "magic",
        canCrit: false,
        effectTag: "Fan Clubbing",
      },
    };
  },
};
