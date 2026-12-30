import { abilityValue } from "../systems/damage.ts";
import { distance as hexDistance } from "../hex.ts";
import type { ChampionBehavior } from "./types.ts";

// Mordekaiser — "Hand of Doom": after casting, his attacks are replaced by a slam
// (magic damage to the target) that also hits nearby enemies in a circle.
export const mordekaiserBehavior: ChampionBehavior = {
  onCastComplete(unit) {
    unit.championState.slam = 1;
    // "For the rest of combat, gain 20% Omnivamp and +1 Attack Range."
    unit.stats.omnivamp = 0.2;
    if (!unit.championState.mordeRange) {
      unit.championState.mordeRange = 1;
      unit.stats.range += 1;
    }
  },
  modifyBasicAttack(unit, attack) {
    if (!unit.championState.slam) return attack;
    return {
      amount: abilityValue(unit, "MagicDamageCalc1", [315, 500, 3000]),
      damageType: "magic",
      canCrit: false,
      effectTag: "slam",
    };
  },
  onBasicAttackArea(unit, target, units) {
    if (!unit.championState.slam) return [];
    const amount = abilityValue(unit, "MagicDamageCalc2", [70, 105, 1500]);
    return units
      .filter((other) => other.id !== target.id && other.team !== unit.team && other.hp > 0 && hexDistance(unit.position, other.position) <= 2)
      .map((other) => ({ target: other, amount, damageType: "magic" as const, effectTag: "slam", canCrit: false }));
  },
};