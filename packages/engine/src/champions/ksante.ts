import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// K'Sante — Heartsteel Upgrade: gain Armor/MR and deal bonus physical damage
// on attacks equal to a percentage of his Armor + Magic Resist.
function hasHeartsteelBias(unit: { team: 0 | 1; engineRef?: { units?: readonly { team: number; traits: string[] }[] } }): boolean {
  const units = unit.engineRef?.units ?? [];
  return units.filter((ally) => ally.team === unit.team && ally.traits.includes("Heartsteel")).length >= 3;
}

export const ksanteBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    if (!hasHeartsteelBias(unit as never)) return;
    const defenses = abilityValue(unit, "HeartsteelStan_ArmorMR", 25);
    unit.stats.armor += defenses;
    unit.stats.magicResist += defenses;
  },

  onBasicAttackHit(unit) {
    if (!hasHeartsteelBias(unit as never)) return undefined;
    const factor = abilityValue(unit, "HeartsteelStan_ArmorMRPercentDamageOnAttack", [0.5, 0.75, 1.2]);
    return {
      bonusDamage: {
        amount: (unit.stats.armor + unit.stats.magicResist) * factor,
        damageType: "physical",
        canCrit: false,
        effectTag: "Heartsteel",
        abilityDamage: true,
      },
    };
  },
};
