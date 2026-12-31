import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

function pounceParty(unit: UnitRuntime): AbilityEffect[] {
  const pounces = Math.max(1, Math.round(abilityValue(unit, "NumPounces", [4, 4, 99])));
  const increase = abilityValue(unit, "ExtraDamagePercentPerPounce", 0.4);
  return [{
    kind: "damage",
    amount: abilityValue(unit, "MagicDamageCalc2", [150, 225, 4000]),
    damageType: "magic",
    targets: "nearestEnemies",
    repeat: pounces,
    repeatInterval: 0.1,
    repeatDamageMultiplier: 1 + increase,
    effectTag: "pounce",
  }];
}

function danceOfLife(unit: UnitRuntime): AbilityEffect[] {
  const flowers = Math.max(1, Math.round(abilityValue(unit, "NumFlowers", 3)));
  return [
    {
      kind: "heal",
      amount: abilityValue(unit, "HealthCalc1", [350, 525, 2000]),
      targets: "self",
    },
    {
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [360, 540, 8000]),
      damageType: "magic",
      targets: "current",
      effectTag: "javelin",
    },
    {
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc3", [80, 120, 500]),
      damageType: "magic",
      targets: "adjacentEnemies",
      radius: abilityValue(unit, "AOEHexRange", 1),
      center: "target",
      includeCenter: true,
      repeat: flowers,
      delay: 0.4,
      effectTag: "flower",
    },
  ];
}

// Nidalee — Mariachi form switching: casting above HealthThresholdCougar
// transforms into Cougar Form and casts Pounce Party; otherwise she casts
// Dance of Life (heal, javelin, 3 flowers). Dropping below HealthThresholdHuman
// returns her to Human Form.
export const nidaleeBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    unit.championState.nidaleeCougar = 0;
  },

  onDamageTaken(unit) {
    if (unit.championState.nidaleeCougar !== 1) return;
    const threshold = abilityValue(unit, "HealthThresholdHuman", 0.5);
    if (unit.stats.hp > 0 && unit.hp / unit.stats.hp < threshold) {
      unit.championState.nidaleeCougar = 0;
    }
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const threshold = abilityValue(unit, "HealthThresholdCougar", 0.75);
    const hpRatio = unit.stats.hp > 0 ? unit.hp / unit.stats.hp : 0;
    if (hpRatio > threshold) {
      unit.championState.nidaleeCougar = 1;
      return pounceParty(unit);
    }
    unit.championState.nidaleeCougar = 0;
    return danceOfLife(unit);
  },
};
