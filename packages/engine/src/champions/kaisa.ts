import { abilityValue } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Kai'Sa — passive "Second Skin": every Nth basic attack launches a volley of
// missiles (physical). Values and counts come from lookup curves/attributes.
export const kaisaBehavior: ChampionBehavior = {
  onBasicAttackHit(unit: UnitRuntime) {
    const attacksRequired = Math.max(1, Math.round(abilityValue(unit, "NumAttacksForMissiles", 3)));
    const attacks = (unit.championState.kaisaAttacks ?? 0) + 1;
    unit.championState.kaisaAttacks = attacks;
    if (attacks % attacksRequired !== 0) return undefined;
    const amount = abilityValue(unit, "PhysicalDamageCalc1", [41, 62, 100]);
    const missiles = Math.max(1, Math.round(abilityValue(unit, "NumMissiles", 3)));
    return {
      additionalDamage: Array.from({ length: missiles }, () => ({
        amount,
        damageType: "physical" as const,
        canCrit: false,
        effectTag: "missile",
      })),
    };
  },

  onPassiveFx(unit, trigger, _target, _units, emit) {
    if (trigger !== "attackHit") return;
    const attacksRequired = Math.max(1, Math.round(abilityValue(unit, "NumAttacksForMissiles", 3)));
    if ((unit.championState.kaisaAttacks ?? 0) % attacksRequired !== 0) return;
    const missiles = Math.max(1, Math.round(abilityValue(unit, "NumMissiles", 3)));
    for (let i = 0; i < missiles; i += 1) {
      emit({ kind: "burst", color: "arcane", radius: 0.3, duration: 0.25, anchor: "target" });
    }
  },
};
