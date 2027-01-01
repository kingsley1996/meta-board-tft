import { activeTraitTier } from "../systems/traits.ts";
import { isAlive } from "../systems/targeting.ts";
import type { EngineDataset, StatModifier, Team, TraitMechanics, UnitRuntime } from "../types.ts";
import { beachPopHook } from "./beach-pop.ts";
import { bodyguardHook } from "./bodyguard.ts";
import { collabHook } from "./collab.ts";
import { choreographerHook } from "./choreographer.ts";
import { classicalHook } from "./classical.ts";
import { countryHook } from "./country.ts";
import { discoHook } from "./disco.ts";
import { emoHook } from "./emo.ts";
import { frontmanHook } from "./frontman.ts";
import { gothHook } from "./goth.ts";
import { guFengHook } from "./gufeng.ts";
import { heartsteelHook } from "./heartsteel.ts";
import { hitmakerHook } from "./hitmaker.ts";
import { ionicSparkHook } from "./ionic-spark.ts";
import { juggernautHook } from "./juggernaut.ts";
import { kdaHook } from "./kda.ts";
import { melodicHeartHook } from "./melodic-heart.ts";
import { managerHook } from "./manager.ts";
import { oneMonsterBandHook } from "./one-monster-band.ts";
import { pentakillHook } from "./pentakill.ts";
import { renegadeHook } from "./renegade.ts";
import { rnbHook } from "./rnb.ts";
import { rockHook } from "./rock.ts";
import { slayerHook } from "./slayer.ts";
import { synthwaveHook } from "./synthwave.ts";
import { trueDamageHook } from "./true-damage.ts";
import { windblessedHook } from "./windblessed.ts";
import { swiftstrikerHook } from "./swiftstriker.ts";

export interface TraitHookContext {
  dataset: EngineDataset;
  units: readonly UnitRuntime[];
  team: Team;
  tier: number;
  time: number;
  state: Map<string, number>;
  playerLevel: number;
  mechanics?: TraitMechanics;
  activeTier(traitId: string): number;
  damage?(source: UnitRuntime, target: UnitRuntime, amount: number, damageType: "physical" | "magic" | "true", tag?: string): void;
  addMana?(unit: UnitRuntime, amount: number): void;
  heal?(source: UnitRuntime, target: UnitRuntime, amount: number, tag?: string): void;
  shield?(source: UnitRuntime, target: UnitRuntime, amount: number, duration: number): void;
}

export interface TraitCombatStartEffect {
  kind: "shield" | "status";
  target: UnitRuntime;
  amount?: number;
  duration: number;
  effectType?: string;
  value?: number;
  statModifiers?: StatModifier;
}

export interface TraitStatModifierGrant {
  unit: UnitRuntime;
  modifier: StatModifier;
}

export interface TraitHook {
  damageReduction?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): number;
  outgoingDamageAmp?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): number;
  onUpdate?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): void;
  onCast?(caster: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): void;
  combatStartEffects?(mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): TraitCombatStartEffect[];
  statModifiers?(mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): TraitStatModifierGrant[];
  precision?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): boolean;
  onTeamUpdate?(mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): void;
  abilityDamageReduction?(unit: UnitRuntime, mechanics: TraitMechanics, tier: number, ctx: TraitHookContext): number;
  postDamage?(source: UnitRuntime, target: UnitRuntime, healthDamage: number, tag: string, ctx: TraitHookContext): void;
  postDamageTaken?(target: UnitRuntime, source: UnitRuntime, healthDamage: number, tag: string, ctx: TraitHookContext): void;
}

const TRAIT_HOOKS: Record<string, TraitHook> = {
  juggernaut: juggernautHook,
  classical: classicalHook,
  swiftstriker: swiftstrikerHook,
  disco: discoHook,
  heartsteel: heartsteelHook,
  choreographer: choreographerHook,
  kda: kdaHook,
  emo: emoHook,
  bodyguard: bodyguardHook,
  pentakill: pentakillHook,
  trueDamage: trueDamageHook,
  manager: managerHook,
  collab: collabHook,
  beachPop: beachPopHook,
  rock: rockHook,
  rnb: rnbHook,
  goth: gothHook,
  synthwave: synthwaveHook,
  melodicHeart: melodicHeartHook,
  windblessed: windblessedHook,
  oneMonsterBand: oneMonsterBandHook,
  ionicSpark: ionicSparkHook,
  country: countryHook,
  renegade: renegadeHook,
  gufeng: guFengHook,
  slayer: slayerHook,
  frontman: frontmanHook,
  hitmaker: hitmakerHook,
};

type MechanicsEntry = { mechanics: TraitMechanics; hook: TraitHook; tier: number };
const mechanicsCache = new WeakMap<EngineDataset, Map<string, MechanicsEntry | null>>();

function mechanicsFor(dataset: EngineDataset, traitId: string): MechanicsEntry | null {
  let byTrait = mechanicsCache.get(dataset);
  if (!byTrait) {
    byTrait = new Map();
    mechanicsCache.set(dataset, byTrait);
  }
  const cached = byTrait.get(traitId);
  if (cached !== undefined) return cached;
  const mechanics = dataset.traits[traitId]?.mechanics;
  const hook = mechanics ? TRAIT_HOOKS[mechanics.kind] : undefined;
  const entry = mechanics && hook ? { mechanics, hook, tier: -1 } : null;
  byTrait.set(traitId, entry);
  return entry;
}

function contextFor(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  tier: number,
  time: number,
  state: Map<string, number>,
  playerLevel = 1,
  mechanics?: TraitMechanics,
  damage?: TraitHookContext["damage"],
  addMana?: TraitHookContext["addMana"],
  heal?: TraitHookContext["heal"],
  shield?: TraitHookContext["shield"],
): TraitHookContext {
  return {
    dataset,
    units,
    team,
    tier,
    time,
    state,
    playerLevel,
    ...(mechanics ? { mechanics } : {}),
    ...(damage ? { damage } : {}),
    ...(addMana ? { addMana } : {}),
    ...(heal ? { heal } : {}),
    ...(shield ? { shield } : {}),
    activeTier: (traitId) => activeTraitTier(dataset, units, team, traitId),
  };
}

type TeamTraitCache = { length: number; sets: [Set<string> | undefined, Set<string> | undefined] };
const teamTraitCaches = new WeakMap<readonly UnitRuntime[], TeamTraitCache>();

function teamTraitIds(units: readonly UnitRuntime[], team: Team): ReadonlySet<string> {
  let cache = teamTraitCaches.get(units);
  if (!cache || cache.length !== units.length) {
    cache = { length: units.length, sets: [undefined, undefined] };
    teamTraitCaches.set(units, cache);
  }
  let ids = cache.sets[team];
  if (!ids) {
    ids = new Set<string>();
    for (const unit of units) {
      if (unit.team !== team) continue;
      for (const trait of unit.traits) ids.add(trait);
    }
    cache.sets[team] = ids;
  }
  return ids;
}

export function traitDamageReduction(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
): number {
  let total = 0;
  for (const traitId of teamTraitIds(units, unit.team)) {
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
  for (const traitId of teamTraitIds(units, unit.team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.outgoingDamageAmp) continue;
    const tier = activeTraitTier(dataset, units, unit.team, traitId);
    if (tier < 0) continue;
    total += entry.hook.outgoingDamageAmp(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, time, state));
  }
  return total;
}

export function traitCombatStartEffects(dataset: EngineDataset, units: readonly UnitRuntime[]): TraitCombatStartEffect[] {
  const effects: TraitCombatStartEffect[] = [];
  for (const team of [0, 1] as const) {
    for (const traitId of teamTraitIds(units, team)) {
      const entry = mechanicsFor(dataset, traitId);
      if (!entry?.hook.combatStartEffects) continue;
      const tier = activeTraitTier(dataset, units, team, traitId);
      if (tier < 0) continue;
      effects.push(...entry.hook.combatStartEffects(entry.mechanics, tier, contextFor(dataset, units, team, tier, 0, new Map())));
    }
  }
  return effects;
}

export function traitStatModifiers(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  playerLevel = 1,
): TraitStatModifierGrant[] {
  const grants: TraitStatModifierGrant[] = [];
  for (const traitId of teamTraitIds(units, team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.statModifiers) continue;
    const tier = activeTraitTier(dataset, units, team, traitId);
    if (tier < 0) continue;
    grants.push(...entry.hook.statModifiers(entry.mechanics, tier, contextFor(dataset, units, team, tier, 0, new Map(), playerLevel)));
  }
  return grants;
}

export function traitHasPrecision(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
): boolean {
  for (const traitId of teamTraitIds(units, unit.team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.precision) continue;
    const tier = activeTraitTier(dataset, units, unit.team, traitId);
    if (tier < 0) continue;
    if (entry.hook.precision(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, 0, new Map()))) return true;
  }
  return false;
}

export function updateTraitMechanics(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  time: number,
  state: Map<string, number>,
  callbacks: { addMana?: TraitHookContext["addMana"]; damage?: TraitHookContext["damage"]; heal?: TraitHookContext["heal"]; shield?: TraitHookContext["shield"] } = {},
): void {
  for (const unit of units) {
    if (!isAlive(unit)) continue;
    for (const traitId of teamTraitIds(units, unit.team)) {
      const entry = mechanicsFor(dataset, traitId);
      if (!entry?.hook.onUpdate) continue;
      const tier = activeTraitTier(dataset, units, unit.team, traitId);
      if (tier < 0) continue;
      entry.hook.onUpdate(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, time, state, 1, undefined, callbacks.damage, callbacks.addMana, callbacks.heal, callbacks.shield));
    }
  }
  for (const team of [0, 1] as const) {
    for (const traitId of teamTraitIds(units, team)) {
      const entry = mechanicsFor(dataset, traitId);
      if (!entry?.hook.onTeamUpdate) continue;
      const tier = activeTraitTier(dataset, units, team, traitId);
      if (tier < 0) continue;
      entry.hook.onTeamUpdate(entry.mechanics, tier, contextFor(dataset, units, team, tier, time, state, 1, entry.mechanics, callbacks.damage, callbacks.addMana, callbacks.heal, callbacks.shield));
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
  const teamTraits = teamTraitIds(units, caster.team);
  for (const traitId of teamTraits) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.onCast) continue;
    const tier = activeTraitTier(dataset, units, caster.team, traitId);
    if (tier < 0) continue;
    entry.hook.onCast(caster, entry.mechanics, tier, contextFor(dataset, units, caster.team, tier, time, state));
  }
}

export function onTraitDamage(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  source: UnitRuntime,
  target: UnitRuntime,
  healthDamage: number,
  tag: string,
  time: number,
  state: Map<string, number>,
  callbacks: { damage: NonNullable<TraitHookContext["damage"]>; heal?: TraitHookContext["heal"] },
): void {
  for (const traitId of teamTraitIds(units, source.team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.postDamage) continue;
    const tier = activeTraitTier(dataset, units, source.team, traitId);
    if (tier < 0) continue;
    entry.hook.postDamage(source, target, healthDamage, tag, contextFor(dataset, units, source.team, tier, time, state, 1, entry.mechanics, callbacks.damage, undefined, callbacks.heal));
  }
}

export function onTraitDamageTaken(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  target: UnitRuntime,
  source: UnitRuntime,
  healthDamage: number,
  tag: string,
  time: number,
  state: Map<string, number>,
  callbacks: { damage: NonNullable<TraitHookContext["damage"]>; heal?: TraitHookContext["heal"] },
): void {
  for (const traitId of teamTraitIds(units, target.team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.postDamageTaken) continue;
    const tier = activeTraitTier(dataset, units, target.team, traitId);
    if (tier < 0) continue;
    entry.hook.postDamageTaken(target, source, healthDamage, tag, contextFor(dataset, units, target.team, tier, time, state, 1, entry.mechanics, callbacks.damage, undefined, callbacks.heal));
  }
}

export function traitAbilityDamageReduction(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
): number {
  let total = 0;
  for (const traitId of teamTraitIds(units, unit.team)) {
    const entry = mechanicsFor(dataset, traitId);
    if (!entry?.hook.abilityDamageReduction) continue;
    const tier = activeTraitTier(dataset, units, unit.team, traitId);
    if (tier < 0) continue;
    total += entry.hook.abilityDamageReduction(unit, entry.mechanics, tier, contextFor(dataset, units, unit.team, tier, 0, new Map()));
  }
  return total;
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
