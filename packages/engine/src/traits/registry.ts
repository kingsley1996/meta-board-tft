import { activeTraitTier } from "../systems/traits.ts";
import { isAlive } from "../systems/targeting.ts";
import type { EngineDataset, Team, TraitMechanics, UnitRuntime } from "../types.ts";
import { classicalHook } from "./classical.ts";
import { discoHook } from "./disco.ts";
import { juggernautHook } from "./juggernaut.ts";
import { swiftstrikerHook } from "./swiftstriker.ts";

export interface TraitHookContext {
  dataset: EngineDataset;
  units: readonly UnitRuntime[];
  team: Team;
  tier: number;
  time: number;
  state: Map<string, number>;
  activeTier(traitId: string): number;
}

export interface TraitHook {
  damageReduction?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): number;
  outgoingDamageAmp?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): number;
  onUpdate?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): void;
  onCast?(caster: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): void;
}

const TRAIT_HOOKS: Record<string, TraitHook> = {
  juggernaut: juggernautHook,
  classical: classicalHook,
  swiftstriker: swiftstrikerHook,
  disco: discoHook,
};

function mechanicsFor(dataset: EngineDataset, traitId: string): { mechanics: TraitMechanics; hook: TraitHook; tier: number } | null {
  const mechanics = dataset.traits[traitId]?.mechanics;
  if (!mechanics) return null;
  const hook = TRAIT_HOOKS[mechanics.kind];
  if (!hook) return null;
  return { mechanics, hook, tier: -1 };
}

function contextFor(dataset: EngineDataset, units: readonly UnitRuntime[], team: Team, tier: number, time: number, state: Map<string, number>): TraitHookContext {
  return { dataset, units, team, tier, time, state, activeTier: (traitId) => activeTraitTier(dataset, units, team, traitId) };
}

export function traitDamageReduction(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
): number {
  let total = 0;
  for (const traitId of unit.traits) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.damageReduction) continue;
    const tier = activeTraitTier(dataset, units, unit.team, traitId);
    if (tier < 0) continue;
    total += entry.hook.damageReduction(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, 0, new Map()));
  }
  return total;
}

export function traitOutgoingDamageAmp(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
  time: number,
  state: Map<string, number>,
): number {
  let total = 0;
  for (const traitId of unit.traits) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.outgoingDamageAmp) continue;
    const tier = activeTraitTier(dataset, units, unit.team, traitId);
    if (tier < 0) continue;
    total += entry.hook.outgoingDamageAmp(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, time, state));
  }
  return total;
}

export function updateTraitMechanics(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  time: number,
  state: Map<string, number>,
): void {
  for (const unit of units) {
    if (!isAlive(unit)) continue;
    for (const traitId of unit.traits) {
      const entry = mechanicsFor(dataset, traitId);
      if (!entry?.hook.onUpdate) continue;
      const tier = activeTraitTier(dataset, units, unit.team, traitId);
      if (tier < 0) continue;
      entry.hook.onUpdate(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, time, state));
    }
  }
}

export function onTraitCast(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  caster: UnitRuntime,
  time: number,
  state: Map<string, number>,
): void {
  const teamTraits = new Set(units.filter((unit) => unit.team === caster.team).flatMap((unit) => unit.traits));
  for (const traitId of teamTraits) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.onCast) continue;
    const tier = activeTraitTier(dataset, units, caster.team, traitId);
    if (tier < 0) continue;
    entry.hook.onCast(caster, entry.mechanics, tier, contextFor(dataset, units, caster.team, tier, time, state));
  }
}

export function traitIncomingDamagePenalty(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  source: UnitRuntime,
): number {
  if (!source.statuses.some((status) => status.effectType === "Captivate")) return 0;
  const opponents = new Set(units.filter((unit) => unit.team !== source.team).map((unit) => unit.team));
  for (const team of opponents) {
    const trait = dataset.traits.Classical;
    const mechanics = trait?.mechanics;
    if (mechanics?.kind !== "classical") continue;
    const tier = activeTraitTier(dataset, units, team, "Classical");
    if (tier >= 0) return -0.1;
  }
  return 0;
}
