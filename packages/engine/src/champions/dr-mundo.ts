import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Dr. Mundo — "Pumped Up": at 3000+ max Health he gains a large max Health
// multiplier and his attacks deal bonus magic damage.
export const drMundoBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    if (unit.championState.mundoPumped) return;
    const threshold = abilityValue(unit, "PumpedUp_MaxHealthReq", 3000);
    if (unit.stats.hp < threshold) return;
    const multiplier = abilityValue(unit, "PumpedUp_PercentHealthGain", [1.25, 1.25, 4]);
    const gain = unit.stats.hp * (multiplier - 1);
    unit.stats.hp += gain;
    unit.hp += gain;
    unit.championState.mundoPumped = 1;
  },

  onBasicAttackHit(unit) {
    if (!unit.championState.mundoPumped) return undefined;
    const percent = abilityValue(unit, "PumpedUp_DamagePercentHealth", [0.03, 0.03, 1]);
    const flat = abilityValue(unit, "PumpedUp_FlatDamage", [50, 75, 1000]);
    return {
      bonusDamage: {
        amount: unit.stats.hp * percent + flat,
        damageType: "magic",
        canCrit: false,
        effectTag: "Pumped Up",
        abilityDamage: true,
      },
    };
  },
};
