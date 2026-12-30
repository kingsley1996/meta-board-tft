import { abilityValue } from "../systems/damage.ts";
import { distance as hexDistance } from "../hex.ts";
import type { ChampionBehavior } from "./types.ts";

// Gwen — "Glimmer in the Night" passive: every basic attack deals bonus magic
// damage (raw 60/90/1000 by star; the 1v1 vs 3★ Amumu probes show the mitigated
// 40/55/625 because Amumu has 60 magic resist). The active "snip" line damage
// (row + split, raw 920/1435/12000) is modeled by the dataset ability effect.
export const gwenBehavior: ChampionBehavior = {
  onBasicAttackArea(unit, target, units) {
    const amount = abilityValue(unit, "MagicDamageCalc2", [22, 35, 500]);
    return units
      .filter((other) => other.id !== target.id && other.team !== unit.team && other.hp > 0 && other.cc.untargetable <= 0 && hexDistance(target.position, other.position) <= 1)
      .map((other) => ({
        target: other,
        amount,
        damageType: "magic" as const,
        effectTag: "Glimmer cone",
        canCrit: false,
        abilityDamage: true,
      }));
  },

  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc1", [60, 90, 1000]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Glimmer",
        abilityDamage: true,
      },
    };
  },

  onPassiveFx(_unit, trigger, _target, _units, emit) {
    if (trigger !== "attackHit") return;
    emit({ kind: "slash", color: "magic", size: 0.5, duration: 0.18, anchor: "target" });
  },
};