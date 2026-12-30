import { abilityValue } from "../systems/damage.ts";
import { distance as hexDistance } from "../hex.ts";
import type { UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

function isMounted(unit: UnitRuntime): boolean {
  return unit.statuses.some((status) => status.effectType === "Mounted");
}

export const rellBehavior: ChampionBehavior = {
  abilityEffectsForCast() {
    return [];
  },
onBasicAttackHit(unit) {
    if (!isMounted(unit)) return;
    unit.championState.rellAttackCount = (unit.championState.rellAttackCount ?? 0) + 1;
    if (unit.championState.rellAttackCount % 3 !== 0) return;

    const centerDamage = abilityValue(unit, "MagicDamageCalc3", [124.8, 187.2, 39000]);

    return {
      bonusDamage: { amount: centerDamage, damageType: "magic", effectTag: "Metal Pony Club", canCrit: false, abilityDamage: true },
      status: { name: "Beat Master", duration: 0.1 },
    };
  },
  onBasicAttackArea(unit, target, units) {
    if (!isMounted(unit)) return [];
    if ((unit.championState.rellAttackCount ?? 0) % 3 !== 0) return [];

    const splitDamage = abilityValue(unit, "MagicDamageCalc2", [187.2, 280.8, 39000]);
    return units
      .filter((other) => other.id !== target.id && other.team !== unit.team && other.hp > 0 && hexDistance(target.position, other.position) <= 2)
      .map((other) => ({ target: other, amount: splitDamage, damageType: "magic" as const, effectTag: "split", canCrit: false, abilityDamage: true }));
  },
};