import { starValue } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Kai'Sa — passive "Second Skin": every 3rd basic attack launches a volley of
// 3 missiles (magic). Measured ~48 missiles in 2★ samples (35 magic each),
// fired in groups of 3, and never on the opening attack.
export const kaisaBehavior: ChampionBehavior = {
  onBasicAttackHit(unit: UnitRuntime) {
    const attacks = (unit.championState.kaisaAttacks ?? 0) + 1;
    unit.championState.kaisaAttacks = attacks;
    if (attacks % 3 !== 0) return undefined;
    const amount = starValue([20, 35, 175], unit.star);
    return {
      additionalDamage: [0, 1, 2].map(() => ({
        amount,
        damageType: "magic" as const,
        canCrit: false,
        effectTag: "missile",
      })),
    };
  },

  onPassiveFx(unit, trigger, _target, _units, emit) {
    if (trigger !== "attackHit") return;
    if ((unit.championState.kaisaAttacks ?? 0) % 3 !== 0) return;
    for (let i = 0; i < 3; i += 1) {
      emit({ kind: "burst", color: "arcane", radius: 0.3, duration: 0.25, anchor: "target" });
    }
  },
};