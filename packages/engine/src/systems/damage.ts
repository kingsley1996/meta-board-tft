import type { CombatStats, DamageType, StatScaling, StarLevel, StarScalar, UnitRuntime } from "../types.ts";

export function starValue(value: StarScalar | undefined, star: StarLevel, fallback = 0): number {
  if (value === undefined) return fallback;
  return typeof value === "number" ? value : value[star - 1] ?? fallback;
}

export function abilityValue(
  unit: Pick<UnitRuntime, "abilityAttributes" | "star">,
  key: string,
  fallback: StarScalar,
): number {
  const fullKey = key.includes(".") ? key : `TFTCalculationAttributes.${key}`;
  const row = (unit.abilityAttributes?.[fullKey]
    ?? (!key.includes(".") ? unit.abilityAttributes?.[key] : undefined)) as StarScalar | undefined;
  return starValue(row ?? fallback, unit.star);
}

export function scalingAmount(scaling: StatScaling | undefined, stats: CombatStats): number {
  if (!scaling) return 0;
  return (
    (scaling.ad ?? 0) * stats.damage +
    (scaling.ap ?? 0) * stats.abilityPower +
    (scaling.maxHealth ?? 0) * stats.hp +
    (scaling.armor ?? 0) * stats.armor +
    (scaling.magicResist ?? 0) * stats.magicResist
  );
}

export function mitigation(
  _offense: number,
  resistance: number,
  negativeResistance: "full-damage" | "increased-damage" = "full-damage",
): number {
  if (resistance >= 0) return 100 / (100 + resistance);
  if (negativeResistance === "full-damage" || resistance <= -100) return 1;
  return 100 / (100 + resistance);
}

export function roundDamage(value: number, roundTo = 5): number {
  return Math.round(value / roundTo) * roundTo;
}

export interface DamageModifiers {
  damageAmp?: number;
  damageReductionSources?: number[];
  flatDamageReduction?: number;
  vulnerable?: number;
  armorPenetration?: number;
  magicResistPenetration?: number;
  ampEligible?: boolean;
  roundTo?: number;
  negativeResistance?: "full-damage" | "increased-damage";
}

export interface DamageResult {
  rawDamage: number;
  critDamage: number;
  amplifiedDamage: number;
  damageAfterResistance: number;
  damageReductionMultiplier: number;
  vulnerableMultiplier: number;
  mitigatedDamage: number;
}

export function resolveDamage(
  amount: number,
  damageType: DamageType,
  attacker: Pick<CombatStats, "critChance" | "critMultiplier">,
  defender: Pick<CombatStats, "armor" | "magicResist">,
  crit: boolean,
  modifiers: DamageModifiers = {},
): DamageResult {
  const critDamage = crit ? amount * attacker.critMultiplier : amount;
  const amplifiedDamage = modifiers.ampEligible === false ? critDamage : critDamage * (1 + (modifiers.damageAmp ?? 0));
  const armorPenetration = Math.max(0, Math.min(1, modifiers.armorPenetration ?? 0));
  const magicResistPenetration = Math.max(0, Math.min(1, modifiers.magicResistPenetration ?? 0));
  const resistance = damageType === "physical"
    ? defender.armor * (1 - armorPenetration)
    : damageType === "magic"
      ? defender.magicResist * (1 - magicResistPenetration)
      : defender.magicResist;
  const damageAfterResistance = damageType === "true"
    ? amplifiedDamage
    : amplifiedDamage * mitigation(amplifiedDamage, resistance, modifiers.negativeResistance);
  const damageReductionMultiplier = damageType === "true"
    ? 1
    : (modifiers.damageReductionSources ?? []).reduce((multiplier, source) => multiplier * (1 - Math.max(0, Math.min(1, source))), 1);
  const vulnerableMultiplier = damageType === "true"
    ? 1 + (modifiers.vulnerable ?? 0)
    : damageReductionMultiplier + (modifiers.vulnerable ?? 0);
  const mitigatedDamage = roundDamage(
    Math.max(0, damageAfterResistance * vulnerableMultiplier - (modifiers.flatDamageReduction ?? 0)),
    modifiers.roundTo ?? 5,
  );
  return {
    rawDamage: amount,
    critDamage,
    amplifiedDamage,
    damageAfterResistance,
    damageReductionMultiplier,
    vulnerableMultiplier,
    mitigatedDamage,
  };
}

export function computeDamage(
  amount: number,
  damageType: DamageType,
  attacker: Pick<CombatStats, "critChance" | "critMultiplier">,
  defender: Pick<CombatStats, "armor" | "magicResist">,
  crit: boolean,
  modifiers: DamageModifiers = {},
): number {
  return resolveDamage(amount, damageType, attacker, defender, crit, modifiers).mitigatedDamage;
}
