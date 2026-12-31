import type { AbilityCalc, CombatStats, DamageType, StatScaling, StarLevel, StarScalar, UnitRuntime } from "../types.ts";

export function starValue(value: StarScalar | undefined, star: StarLevel, fallback = 0): number {
  if (value === undefined) return fallback;
  return typeof value === "number" ? value : value[star - 1] ?? fallback;
}

type CalcUnit = Pick<UnitRuntime, "star"> & Partial<Pick<UnitRuntime, "abilityAttributes" | "abilityCalcs" | "stats" | "baseDamage" | "baseAttackSpeed">>;

function calcEntry(unit: CalcUnit, key: string): [string, AbilityCalc] | undefined {
  const calcs = unit.abilityCalcs;
  if (!calcs) return undefined;
  const fullKey = key.includes(".") ? key : `TFTCalculationAttributes.${key}`;
  if (calcs[fullKey]) return [fullKey, calcs[fullKey]];
  if (key.includes(".")) {
    const short = key.replace(/^TFTCalculationAttributes\./, "");
    if (calcs[short]) return [short, calcs[short]];
  }
  return undefined;
}

function evalAbilityCalc(
  unit: CalcUnit,
  key: string,
  memo: Map<string, number | undefined>,
  visiting: Set<string>,
): number | undefined {
  const entry = calcEntry(unit, key);
  if (!entry) return undefined;
  const [resolvedKey, calc] = entry;
  if (memo.has(resolvedKey)) return memo.get(resolvedKey);
  if (visiting.has(resolvedKey)) return undefined;
  const terms = calc.terms;
  if (!terms?.length) {
    memo.set(resolvedKey, undefined);
    return undefined;
  }
  visiting.add(resolvedKey);
  const starIndex = Math.max(0, Math.min(2, unit.star - 1));
  let acc = 0;
  let failed = false;
  for (const term of terms) {
    let termValue: number | undefined;
    if (term.type === "runtime") {
      termValue = undefined;
    } else if (term.type === "flat") {
      const values = term.values;
      termValue = values ? (values[starIndex] ?? values[0]) : undefined;
    } else {
      const coefficient = term.coefficient?.[starIndex] ?? term.coefficient?.[0];
      const scaling = term.scaling;
      if (coefficient === undefined || !Number.isFinite(coefficient) || !scaling) {
        termValue = undefined;
      } else if (calcEntry(unit, scaling)) {
        const nested = evalAbilityCalc(unit, scaling, memo, visiting);
        termValue = nested === undefined ? undefined : coefficient * nested;
      } else {
        const stats = unit.stats;
        if (scaling === "AttackDamage") {
          const base = unit.baseDamage && unit.baseDamage > 0 ? unit.baseDamage : stats?.damage;
          termValue = stats && base && base > 0 ? coefficient * stats.damage / base : undefined;
        } else if (scaling === "AbilityPower") {
          termValue = stats ? coefficient * stats.abilityPower / 100 : undefined;
        } else if (scaling === "HealthMax" || scaling === "Health") {
          termValue = stats ? coefficient * stats.hp : undefined;
        } else if (scaling === "Armor") {
          termValue = stats ? coefficient * stats.armor : undefined;
        } else if (scaling === "MagicResist") {
          termValue = stats ? coefficient * stats.magicResist : undefined;
        } else if (scaling === "AttackSpeed") {
          termValue = stats ? coefficient * stats.attackSpeed : undefined;
        } else {
          termValue = undefined;
        }
      }
    }
    if (termValue === undefined || !Number.isFinite(termValue)) {
      failed = true;
      break;
    }
    const op = term.op ?? "add";
    if (op === "override") acc = termValue;
    else if (op === "multiply") acc *= termValue;
    else if (op === "divide") {
      if (termValue === 0) {
        failed = true;
        break;
      }
      acc /= termValue;
    } else acc += termValue;
  }
  visiting.delete(resolvedKey);
  const result = failed ? undefined : acc;
  memo.set(resolvedKey, result);
  return result;
}

export function abilityCalcValue(unit: CalcUnit, key: string): number | undefined {
  if (!unit.abilityCalcs || !unit.stats) return undefined;
  return evalAbilityCalc(unit, key, new Map(), new Set());
}

export function abilityValue(
  unit: CalcUnit,
  key: string,
  fallback: StarScalar,
): number {
  const dynamic = abilityCalcValue(unit, key);
  if (dynamic !== undefined && Number.isFinite(dynamic)) return dynamic;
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
