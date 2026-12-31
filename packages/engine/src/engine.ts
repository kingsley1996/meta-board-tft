import {
  CC_BITS,
  DEFAULT_MAX_TIME,
  DEFAULT_TICK,
  UNIT_STATES,
} from "./constants.ts";
import { championBehaviorFor } from "./champions/registry.ts";
import { resetTangoBurnedTargets } from "./champions/twisted-fate.ts";
import type { ChampionLethalPassive, ChampionStatusOptions, PassiveFxTrigger, PassiveFxEmit } from "./champions/types.ts";
import { distance, euclideanDistance, inBounds, key, linePositions, neighbors, positionToWorld, rayPositions, sameHex, shortestPath, tilesInRadius } from "./hex.ts";
import { DeterministicRng } from "./rng.ts";
import { getOvertimeState, resolveRules } from "./rules.ts";
import type { GameRules } from "./rules.ts";
import { addDynamicAbilityPower, addDynamicDamage, applyItemStatMultipliers, applyModifier, finalizeStats, initializeUnits } from "./systems/modifiers.ts";
import { absorbShieldDamage, addTimedShield, expireShields } from "./systems/shields.ts";
import { applyStatus, hasStatus, isActionLocked, removedStatuses, syncCcFromStatuses, syncStatusFields } from "./systems/status.ts";
import { abilityCalcValue, resolveDamage, roundDamage, scalingAmount, starValue } from "./systems/damage.ts";
import { augmentHasPrecision, onAugmentCast, onAugmentDamageTaken, onAugmentKill, onAugmentUnitDeath, updateAugmentCombatStart, updateAugmentMechanics } from "./augments/registry.ts";
import { updateDynamicItems } from "./systems/items.ts";
import { activeTraitTier } from "./systems/traits.ts";
import { forcedTarget, isAlive, isTargetable, selectTarget, unitsInRadius, effectiveRange } from "./systems/targeting.ts";
import { BEAT_MASTER_HEAL_INTERVAL, BEAT_MASTER_HEAL_TICKS, beatMasterHealPerTick } from "./traits/beat-master.ts";
import { discoHeals } from "./traits/disco.ts";
import { resolveTrickshotProc } from "./traits/trickshot.ts";
import { traitDamageRedirect } from "./traits/rnb.ts";
import { onTraitCast, onTraitDamage, onTraitDamageTaken, traitAbilityDamageReduction, traitCombatStartEffects, traitDamageReduction, traitHasPrecision, traitIncomingDamagePenalty, traitOutgoingDamageAmp, updateTraitMechanics } from "./traits/registry.ts";
import { resolveEncoreProc } from "./traits/encore.ts";
import { omnivampHeal as omnivampHealAmount } from "./traits/slayer.ts";
import type {
  AbilityEffect,
  AbilityMovementPhase,
  AbilityVisualEffect,
  BattleEvent,
  BattleInput,
  BattleRecord,
  ChampionDefinition,
  CombatStats,
  CcFlag,
  EngineDataset,
  FrameSnapshot,
  HexPosition,
  ItemTrigger,
  RecordedProjectile,
  RecordedUnit,
  UnitFrameTuple,
  UnitRuntime,
  VisualEffect,
  StatScaling,
  StatModifier,
  StarScalar,
} from "./types.ts";

// Mana a victim gains from damage taken is full for auto-attacks but reduced
// for spell/DoT/ricochet/passive damage. The sampled reference accumulates far
// less mana from non-attack sources; at full rate local units hit max mana ~1s
// early and flip 2 of 6 baseline winners. 0.5 matches all 6 winners with the
// controlled first-cast samples still green.
const NON_ATTACK_DAMAGE_MANA_MULTIPLIER = 0.5;

function isStarScalar(value: StarScalar | StatScaling): value is StarScalar {
  return typeof value === "number" || Array.isArray(value);
}

interface ActiveProjectile {
  definition: RecordedProjectile;
  hitAt: number;
  crit: boolean;
  amount: number;
  damageType: "physical" | "magic";
  effectTag?: string;
  abilityDamage?: boolean;
  resolved: boolean;
}

interface PendingAttack {
  sourceId: string;
  targetId: string;
  resolveAt: number;
  crit: boolean;
  cooldownAppliedAtStart: boolean;
  resolved: boolean;
}

interface PendingAbilityImpact {
  sourceId: string;
  targetId: string | null;
  effects: AbilityEffect[];
  resolveAt: number;
  resolved: boolean;
  isEffectPulse?: boolean;
}

interface PendingMovementPhase {
  sourceId: string;
  phaseIndex: number;
  eventTargetId: string | null;
  resolveAt: number;
  resolved: boolean;
}

interface MovementAnimation {
  from: HexPosition;
  to: HexPosition;
  startedAt: number;
  duration: number;
  mode: "walk" | "dash" | "blink";
}

interface MovementContact {
  target: UnitRuntime;
  progress: number;
}

interface ActiveDamageZone {
  sourceId: string;
  center: HexPosition;
  radius: number;
  expiresAt: number;
  nextTickAt: number;
  tickInterval: number;
  damagePerSecond: number;
  damageType: "physical" | "magic" | "true";
  splitAmongTargets: boolean;
  effectTag?: string;
  visuals?: AbilityEffect["zoneVisuals"];
  hitVisuals?: AbilityEffect["visuals"];
  previousTargets?: Map<string, HexPosition>;
}

interface ActiveDamageOverTime {
  key: string;
  sourceId: string;
  targetId: string;
  amount: number;
  duration: number;
  tickInterval: number;
  nextTickAt: number;
  expiresAt: number;
  damageType: "physical" | "magic" | "true";
  effectTag: string;
  statusName: string;
  hitVisuals?: AbilityEffect["visuals"];
  amountMode?: "perTick" | "total";
}

interface ActiveHealOverTime {
  key: string;
  sourceId: string;
  targetId: string;
  amount: number;
  tickInterval: number;
  nextTickAt: number;
  expiresAt: number;
  effectTag: string;
}

interface ActiveAttackSpeedBuff {
  unitId: string;
  multiplier: number;
  expiresAt: number;
}

interface ActiveMaxHealthBuff {
  unitId: string;
  amount: number;
  expiresAt: number;
}

interface PendingDeath {
  targetId: string;
  sourceId: string;
}

interface ActiveLethalPassive extends ChampionLethalPassive {
  startedAt: number;
  recoveryEndsAt: number;
  nextDrainAt: number;
  recovered: boolean;
}

interface EngineState {
  units: UnitRuntime[];
  warnings: string[];
}

function addMana(unit: UnitRuntime, amount: number, rules: GameRules["mana"], dataset?: EngineDataset): void {
  if (unit.cc.manaLock > 0 || unit.cc.stun > 0 || unit.deadAt !== null) return;
  if (amount <= 0) return;
  if (dataset) {
    const bonus = unit.items.reduce((total, itemId) => total + (dataset.items[itemId]?.manaGainMultiplier ?? 0), 0);
    amount *= 1 + bonus;
  }
  unit.mana += amount;
  const manaRules = rules as GameRules["mana"] & { overflow?: "clamp" | "carry" };
  if (manaRules.overflow === "clamp") {
    unit.mana = Math.min(unit.stats.mana, unit.mana);
  }
}



function aliveOnTeam(units: readonly UnitRuntime[], team: 0 | 1): UnitRuntime[] {
  return units.filter((unit) => unit.team === team && isAlive(unit));
}

function healthRatio(units: readonly UnitRuntime[], team: 0 | 1): number {
  const members = units.filter((unit) => unit.team === team);
  const maximum = members.reduce((total, unit) => total + unit.stats.hp, 0);
  if (maximum === 0) return 0;
  const remaining = members.reduce((total, unit) => total + Math.max(0, unit.hp) + unit.shield, 0);
  return remaining / maximum;
}

interface ActiveBeatMasterHeal {
  nextTickAt: number;
  ticksRemaining: number;
}

export class CombatEngine {
  private readonly dataset: EngineDataset;
  private readonly options: BattleInput["options"];
  private readonly rules: GameRules;
  private readonly rng: DeterministicRng;
  private readonly units: UnitRuntime[];
  private readonly unitById = new Map<string, UnitRuntime>();
  private readonly championById = new Map<string, ChampionDefinition>();
  // Hex reservations held by moving units. A reservation only blocks for
  // RESERVATION_TTL seconds so a unit stuck behind an ally that never completes
  // its move cannot deadlock the whole frontline (circular wait).
  private readonly reservations = new Map<string, { id: string; at: number }>();
  private static readonly RESERVATION_TTL = 1.0;
  private readonly movementAnimations = new Map<string, MovementAnimation>();
  private readonly activeProjectiles: ActiveProjectile[] = [];
  private readonly pendingAttacks: PendingAttack[] = [];
  private readonly pendingAbilityImpacts: PendingAbilityImpact[] = [];
  private readonly pendingMovementPhases: PendingMovementPhase[] = [];
  private readonly movementPhaseCooldowns = new Map<string, number>();
  private readonly triggeredMovementPhases = new Set<string>();
  private readonly castOrigins = new Map<string, HexPosition>();
  private readonly activeDamageZones: ActiveDamageZone[] = [];
  private readonly activeDamageOverTime: ActiveDamageOverTime[] = [];
  private readonly activeHealOverTime: ActiveHealOverTime[] = [];
  private readonly activeAttackSpeedBuffs: ActiveAttackSpeedBuff[] = [];
  private readonly activeMaxHealthBuffs: ActiveMaxHealthBuff[] = [];
  private readonly castEffectsByUnit = new Map<string, AbilityEffect[]>();
  private readonly deathQueue: PendingDeath[] = [];
  private readonly nextChampionPassiveTick = new Map<string, number>();
  private readonly activeLethalPassives = new Map<string, ActiveLethalPassive>();
  private readonly activeBeatMasterHeals = new Map<string, ActiveBeatMasterHeal>();
  private readonly triggeredBeatMasterHeals = new Set<string>();
  private readonly traitState = new Map<string, number>();
  private nextDiscoHealAt: number | null = null;
  private readonly projectiles = new Map<string, RecordedProjectile>();
  private readonly events: BattleEvent[] = [];
  private effectStatusSnapshot: Map<string, Set<string>> | null = null;
  private readonly effects: VisualEffect[] = [];
  private readonly logs: BattleRecord["log"] = [];
  private readonly warnings: string[];
  private readonly dt: number;
  private readonly maxTime: number;
  private time = 0;
  private projectileSequence = 0;
  private effectSequence = 0;
  private summonSequence = 0;

  constructor(dataset: EngineDataset, input: BattleInput) {
    this.dataset = dataset;
    this.rules = resolveRules(input.rules);
    this.options = {
      ...input.options,
      tickInterval: input.options.tickInterval ?? DEFAULT_TICK,
      maxTime: input.options.maxTime ?? DEFAULT_MAX_TIME,
    };
    this.dt = this.options.tickInterval ?? DEFAULT_TICK;
    this.maxTime = this.options.maxTime ?? DEFAULT_MAX_TIME;
    if (this.dt < 1 / 240 || this.dt > 1) throw new Error("Tick interval must be between 1/240s and 1s");
    if (this.maxTime <= 0 || this.maxTime > 120) throw new Error("Max time must be between 0 and 120 seconds");
    this.rng = new DeterministicRng(this.options.seed);
    resetTangoBurnedTargets();
    const state = this.initialize(input);
    this.units = state.units;
    this.warnings = state.warnings;
    for (const unit of this.units) {
      this.unitById.set(unit.id, unit);
      (unit as any).engineRef = this;
    }
    for (const [index, setup] of input.setup.entries()) {
      const base = dataset.champions[setup.championId];
      if (!base) continue;
      const variant = setup.variant ? base.variants?.[setup.variant] : undefined;
      this.championById.set(setup.id ?? `u${index + 1}`, { ...base, ...variant });
    }
    for (const unit of this.units) this.emitPassiveFx(unit, "combatStart", undefined);
  }

  run(): BattleRecord {
    this.spawnStartingClones();
    this.applyTraitCombatStart();
    for (const team of [0, 1] as const) {
      updateAugmentCombatStart(this.dataset, this.units, team, this.options.augments[team], this.options.level, this.traitState);
    }
    for (const unit of this.units) {
      if (isAlive(unit)) championBehaviorFor(unit.championId)?.onCombatStart?.(unit);
    }
    this.captureFrame();
    const totalTicks = Math.round(this.maxTime / this.dt);
    let winner: 0 | 1 | -1 = -1;
    let ended = false;

    for (let tick = 0; tick < totalTicks && !ended; tick += 1) {
      this.time = tick * this.dt;
      this.step();
      if (tick > 0) this.captureFrame();
      const blueAlive = aliveOnTeam(this.units, 0).length > 0;
      const redAlive = aliveOnTeam(this.units, 1).length > 0;
      if (!blueAlive || !redAlive) {
        winner = !blueAlive && !redAlive ? -1 : blueAlive ? 0 : 1;
        ended = true;
        if (tick === 0) this.captureFrame();
      }
    }

    if (!ended) {
      const blueRatio = healthRatio(this.units, 0);
      const redRatio = healthRatio(this.units, 1);
      winner = Math.abs(blueRatio - redRatio) < 1e-9 ? -1 : blueRatio > redRatio ? 0 : 1;
      this.warnings.push("Timeout winner is decided by remaining health percentage");
      this.log("system", `Timeout at ${this.time.toFixed(2)}s`);
    }

    const recordedUnits: Record<string, RecordedUnit> = {};
    for (const unit of this.units) {
      recordedUnits[unit.id] = {
        id: unit.id,
        championId: unit.championId,
        name: unit.name,
        label: unit.name,
        team: unit.team,
        star: unit.star,
        items: [...unit.items],
        traits: [...unit.traits],
        summon: unit.id.startsWith("summon-"),
        deadAt: unit.deadAt,
        final: unit.final,
      };
    }

    this.events.push({ k: "battleEnd", t: this.time, src: "system", tgt: "system" });
    return {
      version: 1,
      dataset: { set: this.dataset.set, version: this.dataset.version, source: this.dataset.source },
      seed: this.options.seed,
      dt: this.dt,
      end: this.time,
      winner,
      units: recordedUnits,
      frames: this.frames,
      proj: Object.fromEntries(this.projectiles),
      ev: this.events,
      fx: this.effects,
      log: this.logs,
      warnings: [...new Set(this.warnings)],
    };
  }

  private readonly frames: FrameSnapshot[] = [];

  private initialize(input: BattleInput): EngineState {
    const state = initializeUnits(this.dataset, input.setup, this.options);
    this.log("system", `Battle started with seed ${this.options.seed}`);
    return state;
  }

  private movementMultiplier(): number {
    return getOvertimeState(this.time, this.rules).movementMultiplier;
  }

  private damageMultiplier(): number {
    return getOvertimeState(this.time, this.rules).damageMultiplier;
  }

  private attackSpeedMultiplier(): number {
    return getOvertimeState(this.time, this.rules).attackSpeedMultiplier;
  }

  private effectiveAttackSpeed(baseAttackSpeed: number): number {
    const multiplier = this.attackSpeedMultiplier();
    const maxAS = this.rules.attack.maxAttackSpeed;
    return Math.min(baseAttackSpeed * multiplier, maxAS);
  }

  private healingShieldMultiplier(): number {
    return getOvertimeState(this.time, this.rules).healingShieldMultiplier;
  }

  private ccDurationMultiplier(): number {
    return getOvertimeState(this.time, this.rules).ccDurationMultiplier;
  }

  private isCcImmune(): boolean {
    return getOvertimeState(this.time, this.rules).ccImmune;
  }

  private step(): void {
    for (const unit of this.units) expireShields(unit, this.time);
    this.updateTimedAttackSpeedBuffs();
    this.updateTimedMaxHealthBuffs();
    this.updatePendingAttacks();
    this.updateDamageOverTime();
    this.updateHealOverTime();
    this.updateDiscoHealing();
    this.updateTraitMechanics();
    this.updateAugmentMechanics();
    this.updateBeatMasterHealing();
    this.updateBurn();
    this.updateItemAuras();
    this.updateItemPeriodics();
    this.updateProjectiles();
    this.updateChampionPassiveTicks();
    this.updateLethalPassives();
    for (const unit of [...this.units].sort((a, b) => {
      const melee = Number(a.stats.range > 1) - Number(b.stats.range > 1);
      return melee || b.id.localeCompare(a.id);
    })) this.updateUnit(unit);
    this.updateDynamicItems();
    this.updatePendingMovementPhases();
    this.updatePendingAbilityImpacts();
    this.updateDamageZones();
    for (const unit of this.units) this.updateCc(unit);
    this.processDeathQueue();
  }

  private updatePendingAttacks(): void {
    for (const attack of this.pendingAttacks) {
      if (attack.resolved || attack.resolveAt > this.time + 1e-9) continue;
      attack.resolved = true;
      const source = this.unitById.get(attack.sourceId);
      const target = this.unitById.get(attack.targetId);
      if (!source || (source.deadAt !== null && source.deadAt < this.time - 1e-9)) continue;
      const targetValid = target !== undefined && isAlive(target);
      this.events.push({ k: "attackRelease", t: this.time, src: source.id, ...(target ? { tgt: target.id } : {}) });
      if (!attack.cooldownAppliedAtStart) {
        source.attackCooldown = 1 / Math.max(0.1, this.effectiveAttackSpeed(source.stats.attackSpeed));
      }
      const itemMana = source.items.reduce((total, itemId) => {
        const item = this.dataset.items[itemId];
        return total + (item?.manaPerAttack ?? 0) + (attack.crit ? (item?.manaPerAttackCritBonus ?? 0) : 0);
      }, 0);
      if (targetValid || this.rules.attack.manaOnCancelledAttack === "grant") {
        const champion = this.championById.get(source.id);
        const attackMana = champion?.attackMana ?? 10;
        addMana(source, attackMana + itemMana, this.rules.mana, this.dataset);
      }
      if (!targetValid || !target) continue;
      if (this.rng.chance(target.stats.dodgeChance ?? 0)) {
        this.events.push({ k: "dodge", t: this.time, src: source.id, tgt: target.id });
        continue;
      }
      source.attackCount += 1;
      const attackProfile = championBehaviorFor(source.championId)?.modifyBasicAttack?.(source, {
        amount: source.stats.damage,
        damageType: "physical",
      }) ?? { amount: source.stats.damage, damageType: "physical" as const };
      const crit = attack.crit && attackProfile.canCrit !== false;
      if (attackProfile.procFx) this.emitPassiveFx(source, "attackProc", target);
      if (source.stats.range <= 1) {
        this.damage(source, target, attackProfile.amount, attackProfile.damageType, crit, "attack", 0, new Set(), attackProfile.effectTag, 0, true, attackProfile.abilityDamage === true);
      } else {
        this.createProjectile(source, target, "attack", crit, attackProfile.amount, attackProfile.damageType, attackProfile.effectTag, attackProfile.abilityDamage === true);
      }
    }
  }

  private updateChampionPassiveTicks(): void {
    for (const unit of this.units) {
      if (!isAlive(unit)) continue;
      const behavior = championBehaviorFor(unit.championId);
      if (!behavior?.passiveTickInterval || !behavior.onPassiveTick) continue;
      const interval = behavior.passiveTickInterval;
      let nextTick = this.nextChampionPassiveTick.get(unit.id);
      if (nextTick === undefined) {
        nextTick = behavior.passiveTickOffset ?? Math.max(0, interval - this.dt);
        this.nextChampionPassiveTick.set(unit.id, nextTick);
      }
      while (nextTick <= this.time + 1e-9) {
        const mana = behavior.passiveManaPerTick?.(unit) ?? 0;
        if (mana > 0) addMana(unit, mana, this.rules.mana, this.dataset);
        this.emitPassiveFx(unit, "passiveTick", undefined);
        for (const effect of behavior.onPassiveTick(unit, this.units)) {
          this.damage(unit, effect.target, effect.amount, effect.damageType, false, effect.damageTag ?? "passive", 0, new Set(), effect.effectTag);
        }
        for (const shield of behavior.onPassiveShieldTick?.(unit, this.units) ?? []) {
          this.shield(unit, shield.target, shield.amount, shield.duration);
        }
        nextTick += interval;
      }
      this.nextChampionPassiveTick.set(unit.id, nextTick);
    }
  }

  private updateLethalPassives(): void {
    for (const [unitId, passive] of this.activeLethalPassives) {
      const unit = this.unitById.get(unitId);
      if (!unit || unit.deadAt !== null || this.time <= passive.startedAt + 1e-9) continue;
      if (!passive.recovered && this.time < passive.recoveryEndsAt - 1e-9) {
        const elapsed = this.time - passive.startedAt;
        unit.hp = Math.min(unit.stats.hp, 1 + unit.stats.hp * elapsed / passive.recoveryDuration);
        continue;
      }
      if (!passive.recovered) {
        unit.hp = unit.stats.hp;
        passive.recovered = true;
      }
      while (passive.nextDrainAt <= this.time + 1e-9 && unit.deadAt === null) {
        unit.hp -= unit.stats.hp * passive.healthDrainPercent;
        passive.nextDrainAt += 1;
        if (unit.hp <= 0) this.kill(unit, unit);
      }
    }
  }

  private updateBurn(): void {
    for (const unit of this.units) {
      if (!isAlive(unit) || unit.burnUntil <= this.time || unit.nextBurnAt > this.time + 1e-9) continue;
      const source = unit.burnSourceId ? this.unitById.get(unit.burnSourceId) : undefined;
      if (!source) continue;
      this.damage(source, unit, unit.stats.hp * 0.01, "true", false, "dot", 0, new Set(), "burn");
      unit.nextBurnAt += 1;
    }
  }

  private updateDamageOverTime(): void {
    const epsilon = 1e-9;
    const emittedTicks = new Set<string>();
    for (const effect of this.activeDamageOverTime) {
      const source = this.unitById.get(effect.sourceId);
      const target = this.unitById.get(effect.targetId);
      if (!source || !target || !isAlive(target)) continue;
      while (effect.nextTickAt <= this.time + epsilon && effect.nextTickAt <= effect.expiresAt + epsilon) {
        this.damage(
          source,
          target,
          effect.amountMode === "perTick"
            ? effect.amount
            : effect.amount * effect.tickInterval / effect.duration,
          effect.damageType,
          false,
          "spell",
          0,
          new Set(),
          effect.effectTag,
        );
        if (effect.hitVisuals) {
          const tickKey = `${effect.sourceId}:${effect.nextTickAt.toFixed(6)}`;
          if (!emittedTicks.has(tickKey)) {
            this.emitAbilityVisuals(source, target, effect.hitVisuals);
            emittedTicks.add(tickKey);
          }
        }
        effect.nextTickAt += effect.tickInterval;
      }
    }
    for (let index = this.activeDamageOverTime.length - 1; index >= 0; index -= 1) {
      const effect = this.activeDamageOverTime[index]!;
      if (effect.nextTickAt > effect.expiresAt + epsilon || !this.unitById.has(effect.targetId)) {
        this.activeDamageOverTime.splice(index, 1);
      }
    }
  }

  private updateHealOverTime(): void {
    const epsilon = 1e-9;
    for (const effect of this.activeHealOverTime) {
      const source = this.unitById.get(effect.sourceId);
      const target = this.unitById.get(effect.targetId);
      if (!source || !target || !isAlive(target)) continue;
      while (effect.nextTickAt <= this.time + epsilon && effect.nextTickAt <= effect.expiresAt + epsilon) {
        this.heal(source, target, effect.amount, effect.effectTag);
        effect.nextTickAt += effect.tickInterval;
      }
    }
    for (let index = this.activeHealOverTime.length - 1; index >= 0; index -= 1) {
      const effect = this.activeHealOverTime[index]!;
      const target = this.unitById.get(effect.targetId);
      if (effect.nextTickAt > effect.expiresAt + epsilon || !target || !isAlive(target)) {
        this.activeHealOverTime.splice(index, 1);
      }
    }
  }

  private updateDiscoHealing(): void {
    if (!this.options.traits || !this.units.some((unit) => unit.traits.includes("Disco"))) return;
    let nextTick = this.nextDiscoHealAt ?? 1 + this.dt;
    while (nextTick <= this.time + 1e-9) {
      for (const team of [0, 1] as const) {
        for (const effect of discoHeals(this.dataset, this.units, team, this.rules.damage.roundTo)) {
          this.heal(effect.source, effect.target, effect.amount, "disco");
        }
      }
      nextTick += 1;
    }
    this.nextDiscoHealAt = nextTick;
  }

  private updateBeatMasterHealing(): void {
    for (const [unitId, recovery] of this.activeBeatMasterHeals) {
      const unit = this.unitById.get(unitId);
      if (!unit || !isAlive(unit)) {
        this.activeBeatMasterHeals.delete(unitId);
        continue;
      }
      if (unit.hp >= unit.stats.hp) {
        this.activeBeatMasterHeals.delete(unitId);
        continue;
      }
      while (recovery.ticksRemaining > 0 && recovery.nextTickAt <= this.time + 1e-9) {
        this.heal(unit, unit, beatMasterHealPerTick(unit, this.rules.damage.roundTo), "beat-master");
        recovery.ticksRemaining -= 1;
        recovery.nextTickAt += BEAT_MASTER_HEAL_INTERVAL;
        if (unit.hp >= unit.stats.hp) {
          recovery.ticksRemaining = 0;
          break;
        }
      }
      if (recovery.ticksRemaining === 0) this.activeBeatMasterHeals.delete(unitId);
    }
  }

  private startBeatMasterHealing(unit: UnitRuntime, previousHp: number): void {
    if (!this.options.traits || !unit.traits.includes("Beat Master") || this.triggeredBeatMasterHeals.has(unit.id)) return;
    if (previousHp <= unit.stats.hp * 0.5 || unit.hp > unit.stats.hp * 0.5) return;
    this.triggeredBeatMasterHeals.add(unit.id);
    this.activeBeatMasterHeals.set(unit.id, {
      nextTickAt: this.time + BEAT_MASTER_HEAL_INTERVAL,
      ticksRemaining: BEAT_MASTER_HEAL_TICKS,
    });
    if (!unit.championState.beatMasterManaReduced) {
      unit.championState.beatMasterManaReduced = 1;
      unit.stats.mana = Math.max(0, unit.stats.mana - 45);
      unit.mana = Math.min(unit.mana, unit.stats.mana);
    }
    this.applyStatus(unit, "Mounted", unit.id, null, 1, "refresh");
  }

  private updateTimedAttackSpeedBuffs(): void {
    for (let index = this.activeAttackSpeedBuffs.length - 1; index >= 0; index -= 1) {
      const buff = this.activeAttackSpeedBuffs[index]!;
      if (buff.expiresAt > this.time + 1e-9) continue;
      const unit = this.unitById.get(buff.unitId);
      if (unit) unit.stats.attackSpeed /= buff.multiplier;
      this.activeAttackSpeedBuffs.splice(index, 1);
    }
  }

  private updateTimedMaxHealthBuffs(): void {
    for (let index = this.activeMaxHealthBuffs.length - 1; index >= 0; index -= 1) {
      const buff = this.activeMaxHealthBuffs[index]!;
      if (buff.expiresAt > this.time + 1e-9) continue;
      const unit = this.unitById.get(buff.unitId);
      if (unit) {
        unit.stats.hp -= buff.amount;
        unit.hp = Math.min(unit.hp, unit.stats.hp);
      }
      this.activeMaxHealthBuffs.splice(index, 1);
    }
  }

  private updateTraitMechanics(): void {
    if (!this.options.traits) return;
    updateTraitMechanics(this.dataset, this.units, this.time, this.traitState, {
      addMana: (unit, amount) => addMana(unit, amount, this.rules.mana, this.dataset),
      heal: (source, target, amount, tag) => this.heal(source, target, amount, tag),
      shield: (source, target, amount, duration) => this.shield(source, target, amount, duration),
      damage: (source, target, amount, damageType, tag) =>
        this.damage(source, target, amount, damageType, false, "passive", 0, new Set(), tag),
    });
  }

  private updateAugmentMechanics(): void {
    for (const team of [0, 1] as const) {
      updateAugmentMechanics(this.dataset, this.units, team, this.options.augments[team], this.options.level, this.time, this.traitState, {
        applyStatus: (target, effectType, sourceId, duration, value) =>
          this.applyStatus(target, effectType, sourceId, duration, value, "strongest-or-longest"),
        heal: (source, target, amount, tag) => this.heal(source, target, amount, tag),
        shield: (source, target, amount, duration) => this.shield(source, target, amount, duration),
        damage: (source, target, amount, damageType, tag) =>
          this.damage(source, target, amount, damageType, false, "passive", 0, new Set(), tag),
      });
    }
  }

  private updateDynamicItems(): void {
    updateDynamicItems(this.units, this.dataset, this.time);
  }

  private updateItemAuras(): void {
    for (const source of this.units) {
      if (!isAlive(source)) continue;
      for (const itemId of source.items) {
        const item = this.dataset.items[itemId];
        if (!item || (!item.shredAura && !item.sunderAura)) continue;
        const radius = item.auraRadius ?? 2;
        for (const target of this.units) {
          if (target.team === source.team || !isAlive(target) || !isTargetable(target)) continue;
          if (distance(source.position, target.position) > radius) continue;
          if (item.shredAura) this.applyVoidShred(source, target, item);
          if (item.sunderAura) this.applySunder(source, target, item);
        }
      }
    }
  }

  private updateProjectiles(): void {
    for (const projectile of this.activeProjectiles) {
      if (projectile.resolved || projectile.hitAt > this.time + 1e-9) continue;
      projectile.resolved = true;
      const source = this.unitById.get(projectile.definition.src);
      let target = this.unitById.get(projectile.definition.from);
      if (projectile.definition.behavior === "line") target = this.findLineImpact(source, projectile.definition) ?? target;
      if (!source || !target || !isAlive(target)) continue;
      this.events.push({ k: "projectileImpact", t: this.time, src: source.id, tgt: target.id });
      if (projectile.definition.kind === "attack" && projectile.amount > 0) {
        this.damage(source, target, projectile.amount, projectile.damageType, projectile.crit, "attack", 0, new Set(), projectile.effectTag, 0, true, projectile.abilityDamage === true);
      }
    }
  }

  private updateUnit(unit: UnitRuntime): void {
    if (!isAlive(unit)) return;
    const lethalPassive = this.activeLethalPassives.get(unit.id);
    if (lethalPassive && this.time < lethalPassive.recoveryEndsAt - 1e-9) {
      unit.state = "IDLE";
      return;
    }
    unit.attackCooldown = Math.max(0, unit.attackCooldown - this.dt);
    unit.moveCooldown = Math.max(0, unit.moveCooldown - this.dt);
    addMana(unit, unit.stats.manaRegen * this.dt, this.rules.mana, this.dataset);

    if (unit.castRemaining > 0) {
      unit.castRemaining = Math.max(0, unit.castRemaining - this.dt);
      if (unit.castRemaining <= 1e-9) this.finishCast(unit);
      else unit.state = this.isAbilityDashing(unit) ? "DASH" : "CASTING";
      return;
    }

    if (unit.cc.stun > 0) {
      unit.state = "STUNNED";
      return;
    }

    if (isActionLocked(unit, this.time)) {
      unit.state = "IDLE";
      unit.targetId = null;
      unit.path = [];
      return;
    }

    if (unit.cc.root > 0) {
      unit.state = "ROOTED";
    }
    if (this.isAbilityDashing(unit)) {
      unit.state = "DASH";
      return;
    }

    const target = this.acquireTarget(unit);
    const ability = this.championById.get(unit.id)?.ability;
    const interval = ability?.castInterval;
    const readyToCast = interval !== undefined
      ? this.time + 1e-9 >= (unit.championState.nextCastAt ?? interval)
      : ability?.canCast !== false && unit.mana >= unit.stats.mana;
    const behavior = championBehaviorFor(unit.championId);
    behavior?.onUpdate?.(unit, this.time);
    const canCast = behavior?.canCast?.(unit) ?? true;
    if (readyToCast && canCast && unit.cc.silence <= 0 && (target || this.canCastWithoutTarget(unit))) {
      if (interval !== undefined) unit.championState.nextCastAt = this.time + interval;
      this.startCast(unit, target ?? undefined);
      return;
    }

    if (unit.gotoPosition && !sameHex(unit.position, unit.gotoPosition)) {
      if (unit.cc.root > 0) return;
      this.moveToward(unit, unit.gotoPosition, false);
      return;
    }
    if (unit.gotoPosition && sameHex(unit.position, unit.gotoPosition)) unit.gotoPosition = null;
    if (unit.targetPosition) {
      const forced = forcedTarget(this.units, unit, unit.targetPosition);
      if (forced) unit.targetId = forced.id;
      else if (sameHex(unit.position, unit.targetPosition)) unit.targetPosition = null;
      else {
        this.moveToward(unit, unit.targetPosition, false);
        return;
      }
    }

    if (!target) {
      unit.state = unit.cc.root > 0 ? "ROOTED" : "IDLE";
      return;
    }

    const effectiveRange = unit.stats.range + (unit.stats.range > 1 ? 1 : 0);
    const range = distance(unit.position, target.position);
    if (range <= effectiveRange) {
      unit.path = [];
      if (championBehaviorFor(unit.championId)?.canBasicAttack === false) {
        unit.state = "IDLE";
        return;
      }
      unit.state = "ATTACKING";
      if (unit.cc.disarm <= 0 && unit.attackCooldown <= 0 && !this.hasPendingAttack(unit.id)) this.attack(unit, target);
      return;
    }

    if (unit.cc.root > 0) {
      unit.state = "ROOTED";
      return;
    }
    this.moveToward(unit, target.position, true);
  }

  private unitIsCcImmune(unit: UnitRuntime): boolean {
    if (this.isCcImmune() || championBehaviorFor(unit.championId)?.ccImmune === true) return true;
    if (unit.statuses.some((status) => status.effectType === "unstoppable")) return true;
    return unit.items.some((itemId) => {
      const duration = this.dataset.items[itemId]?.ccImmuneDuration;
      return duration !== undefined && this.time < duration;
    });
  }

  private addItemCombatStacks(source: UnitRuntime, target: UnitRuntime, tag: string): void {
    if (tag === "attack" && isAlive(source)) {
      const kraken = source.items.map((itemId) => this.dataset.items[itemId]).find((item) => item?.krakenStacks)?.krakenStacks;
      if (kraken) {
        const stacks = (source.championState["kraken:stacks"] ?? 0) + 1;
        if (stacks <= kraken.maxStacks) {
          const baseDamage = source.championState["kraken:baseDamage"] ?? source.stats.damage;
          source.championState["kraken:baseDamage"] = baseDamage;
          source.championState["kraken:stacks"] = stacks;
          addDynamicDamage(source, baseDamage * kraken.damagePerStackPercent);
          if (stacks === kraken.maxStacks && !source.championState["kraken:asBonus"]) {
            source.championState["kraken:asBonus"] = 1;
            source.stats.attackSpeed += source.baseAttackSpeed * kraken.bonusAttackSpeedPercent;
          }
        }
      }
    }
    const titanUnits = [source, target].filter((unit, index) => index === 0 || unit.id !== source.id);
    for (const unit of titanUnits) {
      if (tag !== "attack" && unit.id === source.id) continue;
      const titan = unit.items.map((itemId) => this.dataset.items[itemId]).find((item) => item?.titanResolve)?.titanResolve;
      if (!titan || !isAlive(unit)) continue;
      const stacks = unit.championState["titan:stacks"] ?? 0;
      if (stacks >= titan.maxStacks) continue;
      const baseDamage = unit.championState["titan:baseDamage"] ?? unit.stats.damage;
      const baseAp = unit.championState["titan:baseAp"] ?? unit.stats.abilityPower;
      unit.championState["titan:baseDamage"] = baseDamage;
      unit.championState["titan:baseAp"] = baseAp;
      unit.championState["titan:stacks"] = stacks + 1;
      addDynamicDamage(unit, baseDamage * titan.adapPerStackPercent);
      addDynamicAbilityPower(unit, baseAp * titan.adapPerStackPercent);
      if (stacks + 1 === titan.maxStacks) {
        const nextMaxHp = Math.round(unit.stats.hp * titan.maxHealthMultiplier);
        const gain = nextMaxHp - unit.stats.hp;
        unit.stats.hp = nextMaxHp;
        unit.hp += gain;
        this.applyStatus(unit, "unstoppable", unit.id, null, 1, "refresh");
      }
    }
    for (const itemId of target.items) {
      const item = this.dataset.items[itemId];
      const mogul = item?.mogulsMail;
      if (!mogul) continue;
      const key = `item:${itemId}:mogulStacks`;
      const stacks = target.championState[key] ?? 0;
      if (stacks >= mogul.maxStacks) continue;
      target.championState[key] = stacks + 1;
      target.stats.armor += mogul.armor;
      target.stats.magicResist += mogul.magicResist;
      target.stats.hp += mogul.hp;
      target.hp += mogul.hp;
    }
  }

  private triggerAttackItemEffects(source: UnitRuntime, target: UnitRuntime): void {
    for (const itemId of source.items) {
      const item = this.dataset.items[itemId];
      if (!item) continue;
      if (item.attackMaxHealthPercentDamage) {
        this.damage(source, target, source.stats.hp * item.attackMaxHealthPercentDamage, "physical", false, "passive", 1, new Set([source.id]), "item");
      }
      if (item.everyNthAttackMagic) {
        const stackKey = `item:${itemId}:attackCount`;
        const count = (source.championState[stackKey] ?? 0) + 1;
        source.championState[stackKey] = count;
        if (count % item.everyNthAttackMagic.every === 0) {
          const victims = this.units
            .filter((unit) => unit.team !== source.team && isTargetable(unit))
            .sort((a, b) => distance(source.position, a.position) - distance(source.position, b.position) || a.id.localeCompare(b.id))
            .slice(0, item.everyNthAttackMagic.targets);
          const amount = item.everyNthAttackMagic.flat + source.stats.abilityPower * item.everyNthAttackMagic.apPercent;
          for (const victim of victims) {
            this.damage(source, victim, amount, "magic", false, "passive", 1, new Set([source.id]), "Statikk Shiv");
          }
        }
      }
      if (item.attackCleave) {
        const amount = source.stats.hp * item.attackCleave.maxHealthPercent + source.stats.damage * item.attackCleave.damagePercent;
        const victims = [target, ...this.units.filter((unit) =>
          unit.id !== target.id && unit.team !== source.team && isTargetable(unit) && distance(target.position, unit.position) <= 1)];
        for (const victim of victims) {
          this.damage(source, victim, amount, "physical", false, "passive", 1, new Set([source.id]), "Titanic Hydra");
        }
      }
      if (item.flickerblades) {
        const stackKey = `item:${itemId}:attackCount`;
        const count = (source.championState[stackKey] ?? 0) + 1;
        source.championState[stackKey] = count;
        source.stats.attackSpeed += source.baseAttackSpeed * item.flickerblades.attackSpeedPercent;
        if (count % item.flickerblades.every === 0) {
          const baseDamage = source.championState[`item:${itemId}:baseDamage`] ?? source.stats.damage;
          const baseAp = source.championState[`item:${itemId}:baseAp`] ?? source.stats.abilityPower;
          source.championState[`item:${itemId}:baseDamage`] = baseDamage;
          source.championState[`item:${itemId}:baseAp`] = baseAp;
          addDynamicDamage(source, baseDamage * item.flickerblades.adapPercent);
          addDynamicAbilityPower(source, baseAp * item.flickerblades.adapPercent);
        }
      }
    }
  }

  private applyCc(unit: UnitRuntime, flag: CcFlag, duration: number): void {
    if (this.unitIsCcImmune(unit)) return;
    if (flag === "stun" && unit.items.some((itemId) => this.dataset.items[itemId]?.stunImmune)) return;
    this.applyStatus(unit, flag, unit.id, duration, 1, "strongest-or-longest");
    if (flag === "stun") this.interruptCast(unit);
  }

  private interruptCast(unit: UnitRuntime): void {
    if (!unit.castStarted) return;
    unit.castStarted = false;
    unit.castRemaining = 0;
    this.castEffectsByUnit.delete(unit.id);
    for (const impact of this.pendingAbilityImpacts) {
      if (!impact.resolved && !impact.isEffectPulse && impact.sourceId === unit.id) impact.resolved = true;
    }
  }

  private revertStatusDeltas(unit: UnitRuntime, deltas: Partial<CombatStats> | undefined): void {
    if (!deltas) return;
    for (const [key, delta] of Object.entries(deltas)) {
      if (typeof delta !== "number" || delta === 0) continue;
      const stat = key as keyof CombatStats;
      unit.stats[stat] = (unit.stats[stat] ?? 0) - delta;
    }
  }

  private statusDeltasFor(unit: UnitRuntime, modifier: StatModifier): Partial<CombatStats> {
    const deltas: Partial<CombatStats> = {};
    const add = (key: keyof CombatStats, delta: number) => {
      deltas[key] = (deltas[key] ?? 0) + delta;
    };
    for (const [key, value] of Object.entries(modifier)) {
      if (key === "percent") continue;
      if (typeof value === "number" && value !== 0) add(key as keyof CombatStats, value);
    }
    for (const [key, percentage] of Object.entries(modifier.percent ?? {})) {
      if (typeof percentage !== "number" || percentage === 0) continue;
      const stat = key as keyof CombatStats;
      add(stat, (unit.stats[stat] ?? 0) * percentage);
    }
    return deltas;
  }

  private applyStatus(
    unit: UnitRuntime,
    effectType: string,
    sourceId: string | null,
    duration: number | null,
    value: number,
    policy: "strongest-or-longest" | "refresh" | "stack" | "independent" = "strongest-or-longest",
    amount?: number,
    statusOptions?: ChampionStatusOptions,
    displayName?: string,
    stacks = 1,
  ): void {
    const actionLockDuration = statusOptions?.actionLockDuration;
    if (actionLockDuration !== undefined && (!Number.isFinite(actionLockDuration) || actionLockDuration < 0)) {
      throw new Error(`Invalid action lock duration for ${effectType}`);
    }
    const statModifiers = statusOptions?.statModifiers;
    const existing = unit.statuses.find((candidate) => candidate.effectType === effectType);
    const previousModifiers = existing?.statModifiers;
    if (existing?.statDeltas) this.revertStatusDeltas(unit, existing.statDeltas);
    const status = applyStatus(unit, {
      sourceId,
      effectType,
      expiresAt: duration === null ? Number.POSITIVE_INFINITY : this.time + duration,
      stacks: Math.max(1, Math.floor(stacks)),
      params: {
        value,
        ...(amount !== undefined ? { amount } : {}),
        ...(actionLockDuration !== undefined ? { actionLockDuration } : {}),
      },
    }, policy, this.time);
    const effectiveModifiers = statModifiers ?? (status === existing ? previousModifiers : undefined);
    if (effectiveModifiers) {
      const deltas = this.statusDeltasFor(unit, effectiveModifiers);
      for (const [key, delta] of Object.entries(deltas)) {
        if (typeof delta !== "number" || delta === 0) continue;
        const stat = key as keyof CombatStats;
        unit.stats[stat] = (unit.stats[stat] ?? 0) + delta;
      }
      status.statModifiers = effectiveModifiers;
      status.statDeltas = deltas;
    } else if (status.statDeltas) {
      delete status.statDeltas;
      delete status.statModifiers;
    }
    syncCcFromStatuses(unit, this.time);
    syncStatusFields(unit, this.time);
    this.events.push({
      k: "statusApplied",
      t: this.time,
      ...(sourceId ? { src: sourceId } : {}),
      tgt: unit.id,
      name: displayName ?? status.effectType,
      ...(duration !== null ? { duration } : {}),
    });
  }

  private updateCc(unit: UnitRuntime): void {
    const expired = removedStatuses(unit, this.time);
    for (const status of expired) {
      if (status.statDeltas) this.revertStatusDeltas(unit, status.statDeltas);
      if (status.effectType === "shred") unit.stats.magicResist += Number(status.params.amount ?? 0);
      if (status.effectType === "sunder") unit.stats.armor += Number(status.params.amount ?? 0);
      this.events.push({ k: "statusRemoved", t: this.time, ...(status.sourceId ? { src: status.sourceId } : {}), tgt: unit.id, name: status.effectType });
    }
    syncCcFromStatuses(unit, this.time);
    syncStatusFields(unit, this.time);
  }

  private acquireTarget(unit: UnitRuntime): UnitRuntime | null {
    const forced = unit.targetPosition ? forcedTarget(this.units, unit, unit.targetPosition) : null;
    if (forced) {
      unit.targetId = forced.id;
      unit.chaseCount = 0;
      return forced;
    }
    const currentTarget = unit.targetId ? this.units.find((u) => u.id === unit.targetId) : null;
    const trueRange = effectiveRange(unit);

    if (currentTarget && currentTarget.team !== unit.team && isTargetable(currentTarget)) {
      const inRange = distance(unit.position, currentTarget.position) <= trueRange;
      if (inRange) {
        unit.chaseCount = 0;
        return currentTarget;
      }
      const champion = this.championById.get(unit.championId);
      const maxChaseCycles = champion?.maxChaseCycles ?? (this.rules.targeting.reacquireWhenOutOfRange ? 1 : Number.MAX_SAFE_INTEGER);
      if (this.rules.targeting.reacquireWhenOutOfRange || maxChaseCycles > 1) {
        if (unit.chaseCount < maxChaseCycles) {
          unit.chaseCount += 1;
          return currentTarget;
        }
        unit.chaseCount = 0;
      } else {
        unit.chaseCount = 0;
        return currentTarget;
      }
    }

    const target = selectTarget(this.units, unit, this.options.targeting, null, this.rules.targeting);
    const isFirstTarget = unit.targetId === null && target !== null;
    if ((target?.id ?? null) !== unit.targetId) {
      this.events.push({ k: "targetChanged", t: this.time, src: unit.id, ...(target ? { tgt: target.id } : {}) });
    }
    unit.targetId = target?.id ?? null;
    unit.chaseCount = 0;
    if (isFirstTarget && target) {
      championBehaviorFor(unit.championId)?.onFirstTargetAcquired?.(
        unit,
        target,
        (statusTarget, effectType, sourceId, duration, value, options) =>
          this.applyStatus(statusTarget, effectType, sourceId, duration, value, "refresh", undefined, options),
      );
    }
    return target;
  }

  private isOccupied(position: HexPosition, exceptId: string): boolean {
    const positionKey = key(position);
    const reservation = this.reservations.get(positionKey);
    const reservedBy = reservation && this.time - reservation.at < CombatEngine.RESERVATION_TTL
      ? reservation.id
      : undefined;
    return this.units.some((unit) => unit.id !== exceptId && isAlive(unit) && sameHex(unit.position, position)) ||
      (reservedBy !== undefined && reservedBy !== exceptId);
  }

  private isMovingTowardTarget(unit: UnitRuntime, target: UnitRuntime): boolean {
    const currentDist = distance(unit.position, target.position);
    if (unit.previousPosition) {
      const prevDist = distance(unit.previousPosition, target.position);
      return currentDist < prevDist;
    }
    return false;
  }

  private findAttackPosition(unit: UnitRuntime, target: UnitRuntime): HexPosition | null {
    const range = unit.stats.range + (unit.stats.range > 1 ? 1 : 0);
    const blocked = new Set(this.units.filter((other) => other.id !== unit.id && isAlive(other)).map((other) => key(other.position)));
    const candidates = tilesInRadius(target.position, range)
      .filter((position) => !sameHex(position, target.position) && !this.isOccupied(position, unit.id))
      .map((position) => ({ position, path: shortestPath(unit.position, position, blocked) }))
      .filter((candidate) => candidate.path.length > 0)
      .sort((a, b) => a.path.length - b.path.length || distance(a.position, target.position) - distance(b.position, target.position) || key(a.position).localeCompare(key(b.position)));
    return candidates[0]?.position ?? null;
  }

  private moveToward(unit: UnitRuntime, destination: HexPosition, allowAttackPosition: boolean): void {
    if (unit.moveCooldown > 0 || sameHex(unit.position, destination)) return;
    let targetPosition = destination;
    if (allowAttackPosition && this.isOccupied(targetPosition, unit.id)) {
      const target = this.unitById.get(unit.targetId ?? "");
      if (!target) return;
      const attackPosition = this.findAttackPosition(unit, target);
      if (!attackPosition) return;
      targetPosition = attackPosition;
    }
    if (this.isOccupied(targetPosition, unit.id)) return;
    const blocked = new Set(
      this.units
        .filter((other) => other.id !== unit.id && isAlive(other))
        .map((other) => key(other.position)),
    );
    if (unit.path.length === 0 || !unit.pathDestination || !sameHex(unit.pathDestination, targetPosition)) {
      unit.path = shortestPath(unit.position, targetPosition, blocked);
      unit.pathDestination = { ...targetPosition };
    }
    let next = unit.path[1];
    if (next && this.isOccupied(next, unit.id)) {
      unit.path = shortestPath(unit.position, targetPosition, blocked);
      next = unit.path[1];
    }
    if (!next || this.isOccupied(next, unit.id)) {
      unit.state = "IDLE";
      return;
    }
    const previousKey = key(unit.position);
    const previousPosition = { ...unit.position };
    unit.previousPosition = previousPosition;
    const behaviorSpeed = championBehaviorFor(unit.championId)?.movementSpeedMultiplier?.(unit) ?? 1;
    const movementDuration = this.rules.movement.baseInterval / this.movementMultiplier() / Math.max(0.05, behaviorSpeed);
    this.movementAnimations.set(unit.id, {
      from: previousPosition,
      to: { ...next },
      startedAt: this.time,
      duration: movementDuration,
      mode: "walk",
    });
    unit.position = next;
    this.events.push({
      k: "movement",
      t: this.time,
      src: unit.id,
      from: previousPosition,
      to: { ...next },
      duration: movementDuration,
    });
    unit.path = unit.path.slice(1);
    if (unit.path.length <= 1) {
      unit.path = [];
      unit.pathDestination = null;
    }
    if (this.rules.movement.reservations) {
      this.reservations.delete(previousKey);
      this.reservations.set(key(next), { id: unit.id, at: this.time });
    }
    unit.moveCooldown = movementDuration;
    unit.state = "MOVING";
    if (this.rules.targeting.reacquireAfterMove && unit.targetId) {
      const target = this.units.find((u) => u.id === unit.targetId);
      if (target && this.isMovingTowardTarget(unit, target)) {
        this.acquireTarget(unit);
      }
    }
  }

  private hasPendingAttack(unitId: string): boolean {
    return this.pendingAttacks.some((attack) => attack.sourceId === unitId && !attack.resolved);
  }

  private attack(attacker: UnitRuntime, target: UnitRuntime): void {
    const cooldownAppliedAtStart = this.rules.attack.cooldownFrom === "start";
    if (cooldownAppliedAtStart) attacker.attackCooldown = 1 / Math.max(0.1, this.effectiveAttackSpeed(attacker.stats.attackSpeed));
    this.events.push({ k: "attack", t: this.time, src: attacker.id, tgt: target.id });
    this.scheduleMovementPhases(attacker, "attack", target.id);
    this.pendingAttacks.push({
      sourceId: attacker.id,
      targetId: target.id,
      resolveAt: this.time + this.rules.attack.windup,
      crit: this.rollCrit(attacker),
      cooldownAppliedAtStart,
      resolved: false,
    });
  }

  private rollCrit(unit: UnitRuntime): boolean {
    if (this.options.critAvg) return false;
    return this.rng.chance(unit.stats.critChance);
  }

  private createProjectile(
    source: UnitRuntime,
    target: UnitRuntime,
    kind: "attack" | "spell",
    crit = false,
    amount = source.stats.damage,
    damageType: "physical" | "magic" = "physical",
    effectTag?: string,
    abilityDamage = false,
  ): void {
    const from = positionToWorld(source.position);
    const to = positionToWorld(target.position);
    const travel = Math.max(0.08, Math.hypot(to.x - from.x, to.y - from.y) / this.rules.attack.projectileSpeed);
    const id = `p${++this.projectileSequence}`;
    const behavior = this.championById.get(source.id)?.projectileBehavior ?? "homing";
    const definition: RecordedProjectile = {
      id,
      src: source.id,
      from: target.id,
      kind,
      behavior,
      color: source.team === 0 ? "#3987e5" : "#e66767",
      size: kind === "attack" ? 0.08 : 0.14,
      t1: this.time,
      t2: this.time + travel,
      fromPos: [from.x, from.y],
      toPos: [to.x, to.y],
    };
    this.projectiles.set(id, definition);
    this.activeProjectiles.push({
      definition,
      hitAt: definition.t2,
      crit,
      amount,
      damageType,
      ...(effectTag ? { effectTag } : {}),
      ...(abilityDamage ? { abilityDamage: true } : {}),
      resolved: false,
    });
    this.events.push({ k: "projectileLaunch", t: this.time, src: source.id, tgt: target.id });
  }

  private findLineImpact(source: UnitRuntime | undefined, projectile: RecordedProjectile): UnitRuntime | null {
    if (!source) return null;
    const [ax, ay] = projectile.fromPos;
    const [bx, by] = projectile.toPos;
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared <= 0) return null;
    let best: { unit: UnitRuntime; position: number } | null = null;
    for (const unit of this.units) {
      if (unit.team === source.team || !isAlive(unit)) continue;
      const position = positionToWorld(unit.position);
      const t = ((position.x - ax) * dx + (position.y - ay) * dy) / lengthSquared;
      if (t < 0 || t > 1) continue;
      const closestX = ax + t * dx;
      const closestY = ay + t * dy;
      if (Math.hypot(position.x - closestX, position.y - closestY) > 0.55) continue;
      if (!best || t < best.position) best = { unit, position: t };
    }
    return best?.unit ?? null;
  }

  private canCastWithoutTarget(unit: UnitRuntime): boolean {
    if (!this.rules.mana.allowCastWithoutTarget) return false;
    const champion = this.championById.get(unit.id);
    if (!champion) return false;
    const effects = [...(champion.ability.castStartEffects ?? []), ...champion.ability.effects];
    if (effects.length === 0) return false;
    return effects.every((effect) =>
      effect.targets === "self" ||
      effect.targets === "allEnemies" ||
      effect.targets === "allAllies" ||
      effect.targets === "allAlliesExceptSelf" ||
      effect.targets === "nearestEnemies" ||
      effect.kind === "attackSpeed",
    );
  }

  private startCast(unit: UnitRuntime, target?: UnitRuntime): void {
    const champion = this.championById.get(unit.id);
    if (!champion) return;
    if (target) unit.targetId = target.id;
    this.castOrigins.set(unit.id, { ...unit.position });
    unit.castStarted = true;
    unit.castRemaining = champion.ability.castTime;
    unit.state = "CASTING";
    this.events.push({ k: "castStart", t: this.time, src: unit.id, ...(target ? { tgt: target.id } : {}), ability: champion.ability.name });
    this.scheduleMovementPhases(unit, "castStart", target?.id ?? null);
    this.log("cast", `${unit.name} bắt đầu ${champion.ability.name}`);
    championBehaviorFor(unit.championId)?.onCastStart?.(
      unit,
      target,
      (statusTarget, effectType, sourceId, duration, value, options) =>
        this.applyStatus(statusTarget, effectType, sourceId, duration, value, "refresh", undefined, options),
    );
    const castStartEffects = [
      ...(champion.ability.castStartEffects ?? []),
      ...(championBehaviorFor(unit.championId)?.castStartEffectsForCast?.(unit) ?? []),
    ];
    for (const effect of castStartEffects) this.applyEffect(unit, effect);
    const castEffects = [
      ...champion.ability.effects,
      ...(championBehaviorFor(unit.championId)?.abilityEffectsForCast?.(unit) ?? []),
    ];
    this.castEffectsByUnit.set(unit.id, castEffects);
    const delayedEffects = new Map<number, AbilityEffect[]>();
    for (const effect of castEffects) {
      const delay = effect.delay ?? champion.ability.impactDelay;
      if (delay === undefined) continue;
      if (!Number.isFinite(delay) || delay < 0) {
        throw new Error(`Invalid impact delay for ${unit.name}'s ${champion.ability.name}`);
      }
      const effects = delayedEffects.get(delay) ?? [];
      effects.push(effect);
      delayedEffects.set(delay, effects);
    }
    for (const [delay, effects] of delayedEffects) {
      this.pendingAbilityImpacts.push({
        sourceId: unit.id,
        targetId: unit.targetId,
        effects,
        resolveAt: this.time + delay,
        resolved: false,
      });
    }
    if (champion.ability.castTime <= 0) this.finishCast(unit);
  }

  private scheduleMovementPhases(
    unit: UnitRuntime,
    trigger: AbilityMovementPhase["trigger"],
    eventTargetId: string | null,
  ): void {
    const phases = this.championById.get(unit.id)?.ability.movementPhases ?? [];
    phases.forEach((phase, phaseIndex) => {
      if (phase.trigger !== trigger) return;
      const phaseKey = `${unit.id}:${phaseIndex}`;
      if (phase.oncePerBattle && this.triggeredMovementPhases.has(phaseKey)) return;
      if (phase.delay !== undefined && (!Number.isFinite(phase.delay) || phase.delay < 0)) {
        throw new Error(`Invalid movement delay for ${unit.name}`);
      }
      if (phase.speed !== undefined && (!Number.isFinite(phase.speed) || phase.speed <= 0)) {
        throw new Error(`Invalid movement speed for ${unit.name}`);
      }
      if (phase.duration !== undefined && (!Number.isFinite(phase.duration) || phase.duration < 0)) {
        throw new Error(`Invalid movement duration for ${unit.name}`);
      }
      if (phase.maxDistance !== undefined && (!Number.isFinite(phase.maxDistance) || phase.maxDistance <= 0)) {
        throw new Error(`Invalid movement distance for ${unit.name}`);
      }
      if (phase.cooldown !== undefined && (!Number.isFinite(phase.cooldown) || phase.cooldown < 0)) {
        throw new Error(`Invalid movement cooldown for ${unit.name}`);
      }
      const cooldownKey = `${unit.id}:${phase.cooldownGroup ?? phaseIndex}`;
      if ((this.movementPhaseCooldowns.get(cooldownKey) ?? -Infinity) > this.time + 1e-9) return;
      if (phase.oncePerBattle) this.triggeredMovementPhases.add(phaseKey);
      if (phase.cooldown && phase.cooldown > 0) {
        this.movementPhaseCooldowns.set(cooldownKey, this.time + phase.cooldown);
      }
      this.pendingMovementPhases.push({
        sourceId: unit.id,
        phaseIndex,
        eventTargetId,
        resolveAt: this.time + (phase.delay ?? 0),
        resolved: false,
      });
    });
  }

  private finishCast(unit: UnitRuntime): void {
    const champion = this.championById.get(unit.id);
    if (!champion || !isAlive(unit)) return;
    unit.castRemaining = 0;
    unit.castStarted = false;
    const overflow = Math.max(0, unit.mana - unit.stats.mana);
    unit.mana = this.rules.mana.overflow === "carry" ? overflow + this.rules.mana.resetOnCast : this.rules.mana.resetOnCast;
    unit.cc.manaLock = this.rules.mana.manaLockDuration;
    for (const itemId of unit.items) {
      if (!this.dataset.items[itemId]?.firstCastMana) continue;
      const key = `item:${itemId}:cast`;
      if (unit.championState[key]) continue;
      unit.championState[key] = 1;
      unit.championState[`item:${itemId}:start`] = this.time;
    }
    for (const source of this.units) {
      if (source.team === unit.team || !isAlive(source)) continue;
      const percent = source.items.reduce(
        (max, itemId) => Math.max(max, this.dataset.items[itemId]?.enemyCastDamageManaPercent ?? 0),
        0,
      );
      if (percent > 0) {
        this.damage(source, unit, unit.stats.mana * percent, "magic", false, "spell", 0, new Set(), "Ionic Spark");
      }
    }
    championBehaviorFor(unit.championId)?.onCastComplete?.(
      unit,
      (statusTarget, effectType, sourceId, duration, value, options) =>
        this.applyStatus(statusTarget, effectType, sourceId, duration, value, "refresh", undefined, options),
    );
    unit.state = this.isAbilityDashing(unit) ? "DASH" : "IDLE";
    this.events.push({ k: "cast", t: this.time, src: unit.id, ...(unit.targetId ? { tgt: unit.targetId } : {}), ability: champion.ability.name });
    if (this.options.traits) onTraitCast(this.dataset, this.units, unit, this.time, this.traitState);
    onAugmentCast(
      this.dataset,
      this.units,
      unit.team,
      this.options.augments[unit.team],
      this.options.level,
      this.time,
      this.traitState,
      unit,
      { shield: (source, target, amount, duration) => this.shield(source, target, amount, duration) },
    );
    this.scheduleMovementPhases(unit, "castComplete", unit.targetId);
    this.log("cast", `${unit.name} dùng ${champion.ability.name}`);
    const castEffects = this.castEffectsByUnit.get(unit.id) ?? champion.ability.effects;
    for (const effect of castEffects) {
      if (effect.delay === undefined && champion.ability.impactDelay === undefined) this.applyEffect(unit, effect);
    }
    this.castEffectsByUnit.delete(unit.id);
  }

  private applyEffect(source: UnitRuntime, effect: AbilityEffect, immediateFirstTick = false): void {
    if (effect.kind === "summon") {
      this.spawnSummon(source, effect.championId, effect.star ?? 1, effect.position);
      return;
    }
    if (effect.kind === "revive") {
      const target = this.units.find((unit) => unit.team === source.team && unit.deadAt !== null);
      if (target) this.revive(target, effect.hpPercent ?? 0.5);
      return;
    }
    if (effect.kind === "zone") {
      this.createDamageZone(source, effect);
      return;
    }
    if (effect.kind === "visual") {
      const targets = this.effectTargets(source, effect);
      if (targets.length === 0) this.emitAbilityVisuals(source, source, effect.visuals);
      else for (const target of targets) this.emitAbilityVisuals(source, target, effect.visuals);
      return;
    }
    if (effect.kind === "removeStatus") {
      if (!effect.statusName) throw new Error(`Missing status name for ${source.name}'s ability`);
      for (const target of this.effectTargets(source, effect)) this.removeOneStatus(target, effect.statusName);
      return;
    }
    if (effect.kind === "healOverTime") {
      const duration = effect.duration === undefined ? 0 : starValue(effect.duration, source.star);
      const amount = this.effectAmount(source, effect);
      if (duration <= 0 || !effect.tickInterval || !effect.effectTag) {
        throw new Error(`Incomplete healing-over-time effect for ${source.name}'s ${this.championById.get(source.id)?.ability.name ?? "ability"}`);
      }
      for (const target of this.effectTargets(source, effect)) {
        this.createHealOverTime(
          source,
          target,
          amount,
          duration,
          effect.tickInterval,
          effect.effectTag,
          effect.amountMode ?? "perTick",
          immediateFirstTick,
        );
      }
      return;
    }
    if (effect.kind === "status") {
      if (!effect.statusName) {
        throw new Error(`Missing status name for ${source.name}'s ${this.championById.get(source.id)?.ability.name ?? "ability"}`);
      }
      const duration = effect.duration === undefined ? null : starValue(effect.duration, source.star);
      const statusModifiers = Array.isArray(effect.statusModifiers)
        ? effect.statusModifiers[source.star - 1] ?? effect.statusModifiers[0]
        : effect.statusModifiers;
      for (const target of this.effectTargets(source, effect)) {
        this.applyStatus(
          target,
          effect.statusName,
          source.id,
          duration,
          effect.statusValue ?? 1,
          effect.stackStatus ? "stack" : "refresh",
          undefined,
          effect.statusActionLockDuration === undefined && statusModifiers === undefined
            ? undefined
            : {
                ...(effect.statusActionLockDuration !== undefined ? { actionLockDuration: effect.statusActionLockDuration } : {}),
                ...(statusModifiers !== undefined ? { statModifiers: statusModifiers } : {}),
              },
          effect.displayName,
          effect.stacks ?? 1,
        );
      }
      return;
    }
    if (effect.kind === "damageOverTime") {
      const duration = effect.duration === undefined ? 0 : starValue(effect.duration, source.star);
      const amount = this.effectAmount(source, effect);
      if (duration <= 0 || !effect.tickInterval || !effect.effectTag || !effect.statusName) {
        throw new Error(`Incomplete damage-over-time effect for ${source.name}'s ${this.championById.get(source.id)?.ability.name ?? "ability"}`);
      }
      const stacks = Math.max(1, Math.floor(effect.stacks ?? 1));
      for (const target of this.effectTargets(source, effect)) {
        for (let stack = 0; stack < stacks; stack += 1) {
          this.createDamageOverTime(source, target, {
            amount,
            duration,
            tickInterval: effect.tickInterval,
            damageType: effect.damageType ?? "magic",
            effectTag: effect.effectTag,
            statusName: effect.statusName,
            ...(effect.visuals ? { hitVisuals: effect.visuals } : {}),
            ...(effect.amountMode ? { amountMode: effect.amountMode } : {}),
            ...(stacks > 1 ? { keySuffix: String(stack) } : {}),
          });
        }
      }
      return;
    }
    if (effect.kind === "damage" && effect.repeatInterval !== undefined && (effect.repeat ?? 1) > 1) {
      const repeatInterval = effect.repeatInterval;
      const targets = this.effectTargets(source, effect);
      if (targets.length === 0) return;
      const total = effect.repeat ?? 1;
      const multiplier = effect.repeatDamageMultiplier ?? 1;
      if (!Number.isFinite(multiplier) || multiplier < 0) {
        throw new Error(`Invalid repeated damage multiplier for ${source.name}'s ability`);
      }
      const baseAmount = this.effectAmount(source, effect);
      const { repeatInterval: _unused, repeatDamageMultiplier, repeat: _repeat, ...pulseEffect } = effect;
      const originalTargetId = source.targetId;
      for (let index = 0; index < total; index += 1) {
        const target = targets[index % targets.length]!;
        const repeatedEffect: AbilityEffect = {
          ...pulseEffect,
          amount: baseAmount * multiplier ** index,
          targets: "current",
          repeat: 1,
        };
        if (index === 0) {
          source.targetId = target.id;
          this.applyEffect(source, repeatedEffect);
        } else {
          this.pendingAbilityImpacts.push({
            sourceId: source.id,
            targetId: target.id,
            effects: [repeatedEffect],
            resolveAt: this.time + index * repeatInterval,
            resolved: false,
            isEffectPulse: true,
          });
        }
      }
      source.targetId = originalTargetId;
      return;
    }
    const targets = this.effectTargets(source, effect);
    if (effect.kind === "damage" && effect.targets === "bestLine" && effect.lineVisuals?.length && targets.length) {
      this.emitBestLineVisuals(source, effect.lineVisuals, targets);
    }
    if (effect.kind === "dash") {
      this.dash(source, targets[0]);
      return;
    }
    if (effect.kind === "missiles") {
      const total = effect.repeat ?? 1;
      const target = targets[0];
      if (!target || total <= 0) return;
      if (effect.repeatInterval !== undefined) {
        if (!Number.isFinite(effect.repeatInterval) || effect.repeatInterval <= 0) {
          throw new Error(`Invalid repeat interval for ${source.name}'s ability`);
        }
        const primaryCount = Math.min(total, Math.max(0, Math.round(total * (effect.primaryShare ?? 0.6))));
        const hitTargets = Array.from({ length: primaryCount }, () => target);
        const secondaryTargets = targets.slice(1);
        for (let index = primaryCount; index < total; index += 1) {
          if (secondaryTargets.length === 0) hitTargets.push(target);
          else hitTargets.push(secondaryTargets[(index - primaryCount) % secondaryTargets.length]!);
        }
        const { repeatInterval, ...pulseEffect } = effect;
        hitTargets.forEach((hitTarget, index) => {
          if (index === 0) {
            this.applyMissileDamage(source, hitTarget, effect);
            return;
          }
          this.pendingAbilityImpacts.push({
            sourceId: source.id,
            targetId: hitTarget.id,
            effects: [{
              ...pulseEffect,
              targets: "current",
              repeat: 1,
            }],
            resolveAt: this.time + index * repeatInterval,
            resolved: false,
            isEffectPulse: true,
          });
        });
        return;
      }
      const primaryCount = Math.min(total, Math.max(0, Math.round(total * (effect.primaryShare ?? 0.6))));
      const secondaryTargets = targets.slice(1);
      const hitTargets = Array.from({ length: primaryCount }, () => target);
      for (let index = primaryCount; index < total; index += 1) {
        if (secondaryTargets.length === 0) hitTargets.push(target);
        else hitTargets.push(secondaryTargets[(index - primaryCount) % secondaryTargets.length]!);
      }
      for (const hitTarget of hitTargets) this.applyMissileDamage(source, hitTarget, effect);
      return;
    }
    const targetDivisor = effect.splitAmongTargets ? Math.max(1, targets.length) : 1;
    const primaryIds = effect.secondaryAmount !== undefined && effect.primaryTargetCount !== undefined
      ? new Set([...targets]
        .sort((a, b) => b.hp - a.hp || a.id.localeCompare(b.id, undefined, { numeric: true }))
        .slice(0, effect.primaryTargetCount)
        .map((target) => target.id))
      : undefined;
    for (const [targetIndex, target] of targets.entries()) {
      const repeats = effect.repeat ?? 1;
      for (let repeat = 0; repeat < repeats; repeat += 1) {
        if (effect.kind === "attackSpeed") {
          const multiplier = 1 + this.effectAmount(source, effect);
          target.stats.attackSpeed *= multiplier;
          if (effect.duration !== undefined) {
            this.activeAttackSpeedBuffs.push({
              unitId: target.id,
              multiplier,
              expiresAt: this.time + starValue(effect.duration, source.star),
            });
          }
          if (effect.statusName) {
            this.applyStatus(
              target,
              effect.statusName,
              source.id,
              effect.duration === undefined ? null : starValue(effect.duration, source.star),
              effect.statusValue ?? 1,
              "refresh",
            );
          }
          continue;
        }
        if (effect.kind === "maxHealth") {
          const amount = this.effectAmount(source, effect);
          target.stats.hp += amount;
          target.hp += amount;
          if (effect.duration !== undefined) {
            this.activeMaxHealthBuffs.push({
              unitId: target.id,
              amount,
              expiresAt: this.time + starValue(effect.duration, source.star),
            });
          }
          continue;
        }
        if (effect.kind === "damage") {
          const center = effect.center === "target" && source.targetId
            ? this.unitById.get(source.targetId) ?? source
            : source;
          const falloff = Math.max(0, 1 - (effect.falloffPerHex ?? 0) * distance(center.position, target.position));
          const chainFalloff = Math.max(
            effect.minimumFalloff ?? 0,
            1 - (effect.falloffPerTarget ?? 0) * targetIndex,
          );
          const rawAmount = effect.secondaryAmount !== undefined && primaryIds && !primaryIds.has(target.id)
            ? this.effectAmount(source, {
              ...effect,
              amount: effect.secondaryAmount,
              ...(effect.secondaryAmountCalc ? { amountCalc: effect.secondaryAmountCalc } : {}),
            })
            : this.effectAmount(source, effect);
          const base = rawAmount * falloff * chainFalloff / targetDivisor;
          const type = effect.damageType ?? "magic";
          const crit = this.hasPrecision(source) && effect.canCrit !== false ? this.rollCrit(source) : false;
          const targetHpBefore = target.hp;
          const eventCount = this.events.length;
          this.damage(
            source,
            target,
            base,
            type,
            crit,
            "spell",
            0,
            new Set(),
            effect.effectTag,
            effect.armorPenetration,
            effect.emitHitEvent ?? true,
            false,
            effect.magicResistPenetration ?? 0,
          );
          if (effect.targets === "current") this.applyEncoreDamage(source, target, base, effect);
          if (effect.consumesStatus && isAlive(target)) this.removeOneStatus(target, effect.consumesStatus);
          if (this.events.length > eventCount) {
            const hitVisuals = effect.secondaryVisuals && primaryIds && !primaryIds.has(target.id)
              ? effect.secondaryVisuals
              : effect.visuals;
            this.emitAbilityVisuals(source, target, hitVisuals);
          }
          if (effect.healPercentDamage !== undefined && source.hp < source.stats.hp) {
            this.heal(source, source, Math.max(0, targetHpBefore - target.hp) * effect.healPercentDamage, "spell-vamp");
          }
        } else if (effect.kind === "heal") {
          this.heal(source, target, this.effectAmount(source, effect) / targetDivisor, effect.effectTag);
        } else if (effect.kind === "shield") {
          this.shield(source, target, this.effectAmount(source, effect) / targetDivisor, effect.duration ? starValue(effect.duration, source.star) : 4);
        } else if (effect.kind === "stun" || effect.kind === "root" || effect.kind === "silence" || effect.kind === "disarm" || effect.kind === "untargetable") {
          const duration = starValue(effect.duration, source.star) * this.ccDurationMultiplier();
          if (!this.unitIsCcImmune(target)) {
            this.applyCc(target, effect.kind, duration);
            this.events.push({ k: "cc", t: this.time, src: source.id, tgt: target.id, cc: effect.kind, duration });
          }
        }
      }
    }
  }

  private applyMissileDamage(source: UnitRuntime, target: UnitRuntime, effect: AbilityEffect): void {
    const eventCount = this.events.length;
    let amount = this.effectAmount(source, effect);
    if (effect.ampPerStacks && effect.ampStacksPer) {
      const key = effect.ampStackKey ?? effect.effectTag ?? "amp";
      const stacks = target.championState[key] ?? 0;
      amount *= 1 + effect.ampPerStacks * Math.floor(stacks / effect.ampStacksPer);
      target.championState[key] = stacks + 1;
    }
    const baseAmount = amount;
    amount = championBehaviorFor(source.championId)?.modifyMissileDamage?.(source, target, effect, baseAmount) ?? baseAmount;
    const crit = this.hasPrecision(source) && effect.canCrit !== false ? this.rollCrit(source) : false;
    this.damage(
      source,
      target,
      amount,
      effect.damageType ?? "magic",
      crit,
      "spell",
      0,
      new Set(),
      effect.effectTag,
      effect.armorPenetration,
      effect.emitHitEvent ?? true,
      false,
      effect.magicResistPenetration ?? 0,
    );
    this.applyEncoreDamage(source, target, amount, effect);
    if (this.events.length > eventCount) this.emitAbilityVisuals(source, target, effect.visuals);
  }

  private applyEncoreDamage(source: UnitRuntime, target: UnitRuntime, amount: number, effect: AbilityEffect): void {
    if (effect.effectTag === "Encore") return;
    const encore = resolveEncoreProc(source, activeTraitTier(this.dataset, this.units, source.team, "Encore"));
    if (!encore) return;
    for (let index = 0; index < encore.count && isAlive(target); index += 1) {
      this.damage(
        source,
        target,
        amount * encore.fraction,
        effect.damageType ?? "magic",
        this.hasPrecision(source) && this.rollCrit(source),
        "spell",
        0,
        new Set(),
        "Encore",
        effect.armorPenetration,
        effect.emitHitEvent ?? true,
        false,
        effect.magicResistPenetration ?? 0,
      );
    }
  }

  private emitAbilityVisuals(source: UnitRuntime, target: UnitRuntime, visuals: AbilityEffect["visuals"]): void {
    for (const visual of visuals ?? []) {
      const sourcePoint = positionToWorld(source.position);
      const targetPoint = positionToWorld(target.position);
      const anchor = visual.anchor ?? "target";
      const anchorPoint = anchor === "source"
        ? sourcePoint
        : anchor === "midpoint"
          ? { x: (sourcePoint.x + targetPoint.x) / 2, y: (sourcePoint.y + targetPoint.y) / 2 }
          : targetPoint;
      const { anchor: _anchor, duration, ...descriptor } = visual;
      const effect: VisualEffect = {
        ...descriptor,
        id: `fx${++this.effectSequence}`,
        src: source.id,
        tgt: target.id,
        t: this.time,
        duration,
      };
      if (visual.kind === "slash") {
        effect.from = sourcePoint;
        effect.at = targetPoint;
        effect.unit = target.id;
      } else if (visual.kind === "burst" || visual.kind === "circle" || visual.kind === "spin") {
        effect.center ??= anchorPoint;
      } else if (visual.kind === "line") {
        effect.from = sourcePoint;
        effect.to = targetPoint;
      } else if (visual.kind === "beam" || visual.kind === "tether") {
        effect.a = source.id;
        effect.b = target.id;
      } else if (visual.kind === "aura" || visual.kind === "transform" || visual.kind === "text") {
        effect.unit = anchor === "target" ? target.id : source.id;
      } else if (visual.kind === "cone") {
        effect.origin = sourcePoint;
        effect.dir = Math.atan2(targetPoint.y - sourcePoint.y, targetPoint.x - sourcePoint.x);
      } else if (visual.kind === "hexes" || visual.kind === "rain") {
        effect.tiles ??= [anchor === "target" ? target.position : source.position];
      }
      this.effects.push(effect);
    }
  }

  private emitPassiveFx(
    unit: UnitRuntime,
    trigger: PassiveFxTrigger,
    target: UnitRuntime | undefined,
  ): void {
    const behavior = championBehaviorFor(unit.championId);
    if (!behavior?.onPassiveFx) return;
    const emit: PassiveFxEmit = (visual, at) => {
      const anchor = at ?? target ?? unit;
      const effect: AbilityVisualEffect = { ...visual, duration: visual.duration ?? 999 };
      this.emitAbilityVisuals(unit, anchor, [effect]);
    };
    behavior.onPassiveFx(unit, trigger, target, this.units, emit);
  }

  private updatePendingAbilityImpacts(): void {
    for (const impact of this.pendingAbilityImpacts) {
      if (impact.resolved || impact.resolveAt > this.time + 1e-9) continue;
      impact.resolved = true;
      const source = this.unitById.get(impact.sourceId);
      if (!source) continue;
      if (impact.targetId) source.targetId = impact.targetId;
      const champion = this.championById.get(source.id);
      if (!champion) continue;
      if (!impact.isEffectPulse) {
        championBehaviorFor(source.championId)?.onCastImpact?.(
          source,
          impact.targetId ? this.unitById.get(impact.targetId) : undefined,
          (statusTarget, effectType, sourceId, duration, value, options) =>
            this.applyStatus(statusTarget, effectType, sourceId, duration, value, "refresh", undefined, options),
        );
      }
      const needsStatusSnapshot = impact.effects.some((effect) => effect.unlessStatus || effect.consumesStatus);
      if (needsStatusSnapshot) {
        this.effectStatusSnapshot = new Map(this.units.map((unit) => [unit.id, new Set(unit.statuses.map((status) => status.effectType))]));
      }
      try {
        for (const effect of impact.effects) this.applyEffect(source, effect, true);
      } finally {
        if (needsStatusSnapshot) this.effectStatusSnapshot = null;
      }
    }
  }

  private updatePendingMovementPhases(): void {
    for (const pending of this.pendingMovementPhases) {
      if (pending.resolved || pending.resolveAt > this.time + 1e-9) continue;
      pending.resolved = true;
      const source = this.unitById.get(pending.sourceId);
      const phase = this.championById.get(pending.sourceId)?.ability.movementPhases?.[pending.phaseIndex];
      if (!source || !phase || !isAlive(source)) continue;
      if (phase.requiresStatus && !hasStatus(source, phase.requiresStatus)) continue;
      if (phase.trigger === "targetDeath") this.acquireTarget(source);

      const eventTarget = pending.eventTargetId ? this.unitById.get(pending.eventTargetId) : undefined;
      const targets = phase.targetSelector === "eventTarget"
        ? eventTarget && isTargetable(eventTarget) ? [eventTarget] : []
        : this.effectTargets(source, {
          kind: "damage",
          targets: phase.targetSelector ?? "current",
          ...(phase.targetCount === undefined ? {} : { count: phase.targetCount }),
          ...(phase.targetRadius === undefined ? {} : { radius: phase.targetRadius }),
        });
      const target = targets[0];
      const mover = phase.mover === "target" ? target : source;
      if (!mover || !isAlive(mover) || isActionLocked(mover, this.time)) continue;
      if (phase.skipIfTargetWithin !== undefined && target
        && distance(source.position, target.position) <= phase.skipIfTargetWithin) continue;
      const directionTarget = phase.mover === "target" ? source : target;
      const route = this.resolveMovementDestination(source, mover, directionTarget, phase, targets);
      if (!route || sameHex(route.position, mover.position)) continue;
      const duration = phase.mode === "blink"
        ? 0
        : phase.duration ?? euclideanDistance(mover.position, route.position) / (phase.speed ?? 0);
      if (!Number.isFinite(duration) || duration < 0 || (phase.mode === "dash" && duration === 0)) {
        throw new Error(`Invalid movement duration for ${source.name}`);
      }
      this.beginAbilityMovement(source, mover, directionTarget, route.position, phase.mode, duration);

      if (phase.onContact?.length) {
        for (const contact of route.contacts) {
          this.pendingAbilityImpacts.push({
            sourceId: source.id,
            targetId: contact.target.id,
            effects: phase.onContact.map((effect) => ({ ...effect, targets: "current" })),
            resolveAt: this.time + duration * contact.progress,
            resolved: false,
            isEffectPulse: true,
          });
        }
      }
      if (phase.onArrival?.length) {
        const arrivalTarget = directionTarget ?? route.contacts.at(-1)?.target;
        if (arrivalTarget) {
          this.pendingAbilityImpacts.push({
            sourceId: source.id,
            targetId: arrivalTarget.id,
            effects: phase.onArrival.map((effect) => ({ ...effect, targets: effect.targets ?? "current" })),
            resolveAt: this.time + duration,
            resolved: false,
            isEffectPulse: true,
          });
        }
      }
    }
  }

  private resolveMovementDestination(
    source: UnitRuntime,
    mover: UnitRuntime,
    target: UnitRuntime | undefined,
    phase: AbilityMovementPhase,
    targets: UnitRuntime[],
  ): { position: HexPosition; contacts: MovementContact[] } | null {
    const occupied = new Set(
      this.units
        .filter((unit) => isAlive(unit) && unit.id !== mover.id)
        .map((unit) => key(unit.position)),
    );
    const available = (position: HexPosition): boolean => !occupied.has(key(position));
    const pathLength = (position: HexPosition): number => {
      const path = shortestPath(mover.position, position, occupied);
      return path.length > 0 ? path.length : Number.POSITIVE_INFINITY;
    };

    if (phase.destination === "castOrigin") {
      const position = this.castOrigins.get(source.id);
      return position && available(position) ? { position: { ...position }, contacts: [] } : null;
    }
    if (phase.destination === "longestEnemyLine") {
      return this.longestEnemyLine(source);
    }
    if (!target && phase.destination !== "nearestGroup") return null;

    if (phase.destination === "towardTarget") {
      if (!target || phase.maxDistance === undefined) return null;
      const origin = positionToWorld(mover.position);
      const targetPoint = positionToWorld(target.position);
      const dx = targetPoint.x - origin.x;
      const dy = targetPoint.y - origin.y;
      const magnitude = Math.hypot(dx, dy) || 1;
      const candidates = tilesInRadius(mover.position, Math.ceil(phase.maxDistance * 1.5 + 1))
        .filter((position) => !sameHex(position, mover.position) && available(position))
        .map((position) => {
          const point = positionToWorld(position);
          const relativeX = point.x - origin.x;
          const relativeY = point.y - origin.y;
          const projection = (relativeX * dx + relativeY * dy) / magnitude;
          const lateral = Math.abs(relativeX * dy - relativeY * dx) / magnitude;
          return { position, projection, lateral };
        })
        .filter(({ position, projection }) =>
          projection > 0 && euclideanDistance(mover.position, position) <= phase.maxDistance! + 0.2,
        )
        .sort((a, b) =>
          Math.hypot(a.projection - phase.maxDistance!, a.lateral)
          - Math.hypot(b.projection - phase.maxDistance!, b.lateral)
          || key(a.position).localeCompare(key(b.position)),
        );
      const position = candidates[0]?.position;
      return position ? { position, contacts: [] } : null;
    }

    if (phase.destination === "towardTargetColumn") {
      if (!target) return null;
      const steps = Math.max(1, Math.round(phase.maxDistance ?? 3));
      const direction = target.position.col > mover.position.col ? 1 : -1;
      const col = mover.position.col + direction * steps;
      if (!inBounds(col, mover.position.row)) return null;
      const position = { col, row: mover.position.row };
      return available(position) ? { position, contacts: [] } : null;
    }

    if (phase.destination === "adjacentToTarget" || phase.destination === "behindTarget") {
      if (!target) return null;
      const candidates = neighbors(target.position)
        .filter(available)
        .filter((position) => !sameHex(position, mover.position));
      candidates.sort((a, b) => {
        if (phase.destination === "behindTarget") {
          return distance(mover.position, b) - distance(mover.position, a)
            || key(a).localeCompare(key(b));
        }
        return pathLength(a) - pathLength(b) || key(a).localeCompare(key(b));
      });
      const position = candidates[0];
      return position ? { position, contacts: [] } : null;
    }

    if (phase.destination === "awayFromTarget") {
      if (!target) return null;
      const candidates = tilesInRadius(mover.position, Math.max(1, phase.maxDistance ?? 12))
        .filter((position) => !sameHex(position, mover.position) && available(position))
        .filter((position) => phase.maxDistance === undefined
          || euclideanDistance(mover.position, position) <= phase.maxDistance + 0.15);
      candidates.sort((a, b) =>
        euclideanDistance(b, target.position) - euclideanDistance(a, target.position)
        || pathLength(a) - pathLength(b)
        || key(a).localeCompare(key(b)));
      const position = candidates[0];
      return position ? { position, contacts: [] } : null;
    }

    if (phase.destination === "nearestGroup") {
      if (targets.length === 0) return null;
      const center = targets.reduce(
        (sum, unit) => {
          const point = positionToWorld(unit.position);
          return { x: sum.x + point.x / targets.length, y: sum.y + point.y / targets.length };
        },
        { x: 0, y: 0 },
      );
      const candidates = tilesInRadius(mover.position, 12)
        .filter(available)
        .filter((position) => targets.some((unit) => distance(position, unit.position) <= 1));
      candidates.sort((a, b) => {
        const pointA = positionToWorld(a);
        const pointB = positionToWorld(b);
        return Math.hypot(pointA.x - center.x, pointA.y - center.y)
          - Math.hypot(pointB.x - center.x, pointB.y - center.y)
          || pathLength(a) - pathLength(b)
          || key(a).localeCompare(key(b));
      });
      const position = candidates[0];
      return position ? { position, contacts: targets.map((unit) => ({ target: unit, progress: 1 })) } : null;
    }
    return null;
  }

  private longestEnemyLine(source: UnitRuntime): { position: HexPosition; contacts: MovementContact[] } | null {
    const toCube = (position: HexPosition) => {
      const x = position.col - (position.row - (position.row & 1)) / 2;
      return { x, y: -x - position.row, z: position.row };
    };
    const fromCube = (x: number, z: number): HexPosition => ({
      col: x + (z - (z & 1)) / 2,
      row: z,
    });
    const origin = toCube(source.position);
    const directions = [
      [1, -1, 0], [-1, 1, 0], [1, 0, -1],
      [-1, 0, 1], [0, 1, -1], [0, -1, 1],
    ] as const;
    const enemies = this.units.filter((unit) =>
      unit.team !== source.team && isTargetable(unit) && !hasStatus(unit, "Painted"),
    );
    let best: { position: HexPosition; contacts: MovementContact[]; score: number } | null = null;
    for (const [dx, , dz] of directions) {
      const path: HexPosition[] = [];
      for (let step = 1; step <= 14; step += 1) {
        const position = fromCube(origin.x + dx * step, origin.z + dz * step);
        if (!inBounds(position.col, position.row)) break;
        path.push(position);
      }
      let endIndex = -1;
      for (let index = 0; index < path.length; index += 1) {
        if (!this.isOccupied(path[index]!, source.id)) endIndex = index;
      }
      const position = path[endIndex];
      if (!position) continue;
      const contacts = path.slice(0, endIndex + 1).flatMap((tile, index) =>
        enemies.filter((enemy) => sameHex(enemy.position, tile)).map((enemy) => ({
          target: enemy,
          progress: (index + 1) / (endIndex + 1),
        })),
      );
      const score = contacts.length * 100 + path.length;
      if (!best || score > best.score) best = { position, contacts, score };
    }
    return best ? { position: best.position, contacts: best.contacts } : null;
  }

  private beginAbilityMovement(
    _source: UnitRuntime,
    mover: UnitRuntime,
    target: UnitRuntime | undefined,
    destination: HexPosition,
    mode: "dash" | "blink",
    duration: number,
  ): void {
    if (this.isOccupied(destination, mover.id)) return;
    const from = { ...mover.position };
    const previousKey = key(from);
    this.movementAnimations.delete(mover.id);
    if (duration > 0) {
      this.movementAnimations.set(mover.id, {
        from,
        to: { ...destination },
        startedAt: this.time,
        duration,
        mode,
      });
    }
    mover.position = { ...destination };
    mover.moveCooldown = Math.max(mover.moveCooldown, duration);
    mover.state = mode === "dash" ? "DASH" : mover.castRemaining > 0 ? "CASTING" : "IDLE";
    if (this.rules.movement.reservations) {
      this.reservations.delete(previousKey);
      this.reservations.set(key(destination), { id: mover.id, at: this.time });
    }
    this.events.push({
      k: "movement",
      t: this.time,
      src: mover.id,
      ...(target ? { tgt: target.id } : {}),
      from,
      to: { ...destination },
      duration,
      mode,
    });
  }

  private createDamageOverTime(
    source: UnitRuntime,
    target: UnitRuntime,
    effect: {
      amount: number;
      duration: number;
      tickInterval: number;
      damageType: "physical" | "magic" | "true";
      effectTag: string;
      statusName: string;
      hitVisuals?: AbilityEffect["visuals"];
      amountMode?: "perTick" | "total";
      keySuffix?: string;
    },
  ): void {
    if (!Number.isFinite(effect.amount) || effect.amount < 0 || !Number.isFinite(effect.duration) || effect.duration <= 0) {
      throw new Error(`Invalid damage-over-time values for ${source.name}`);
    }
    if (!Number.isFinite(effect.tickInterval) || effect.tickInterval <= 0) {
      throw new Error("Damage-over-time tick interval must be a finite number greater than zero");
    }
    const key = `${source.id}:${target.id}:${effect.effectTag}${effect.keySuffix ? `:${effect.keySuffix}` : ""}`;
    const active = this.activeDamageOverTime.find((candidate) => candidate.key === key);
    const status = target.statuses.find((candidate) => candidate.effectType === effect.statusName);
    if (active) {
      active.amount = effect.amount;
      active.duration = effect.duration;
      active.expiresAt = this.time + effect.duration;
      if (effect.amountMode) active.amountMode = effect.amountMode;
    } else {
      this.activeDamageOverTime.push({
        key,
        sourceId: source.id,
        targetId: target.id,
        amount: effect.amount,
        duration: effect.duration,
        tickInterval: effect.tickInterval,
        nextTickAt: this.time + effect.tickInterval,
        expiresAt: this.time + effect.duration,
        damageType: effect.damageType,
        effectTag: effect.effectTag,
        statusName: effect.statusName,
        ...(effect.hitVisuals ? { hitVisuals: effect.hitVisuals } : {}),
        ...(effect.amountMode ? { amountMode: effect.amountMode } : {}),
      });
    }
    if (status) {
      status.expiresAt = this.time + effect.duration;
      status.sourceId = source.id;
      syncCcFromStatuses(target, this.time);
      syncStatusFields(target, this.time);
    } else {
      this.applyStatus(target, effect.statusName, source.id, effect.duration, 1, "refresh");
    }
  }

  private createHealOverTime(
    source: UnitRuntime,
    target: UnitRuntime,
    amount: number,
    duration: number,
    tickInterval: number,
    effectTag: string,
    amountMode: "perTick" | "total",
    immediateFirstTick = false,
  ): void {
    if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Invalid healing-over-time values for ${source.name}`);
    }
    if (!Number.isFinite(tickInterval) || tickInterval <= 0) {
      throw new Error("Healing-over-time tick interval must be a finite number greater than zero");
    }
    const key = `${source.id}:${target.id}:${effectTag}`;
    const active = this.activeHealOverTime.find((candidate) => candidate.key === key);
    const tickAmount = amountMode === "total" ? amount * tickInterval / duration : amount;
    if (active) {
      active.amount = tickAmount;
      active.expiresAt = this.time + duration;
    } else {
      this.activeHealOverTime.push({
        key,
        sourceId: source.id,
        targetId: target.id,
        amount: tickAmount,
        tickInterval,
        nextTickAt: immediateFirstTick ? this.time : this.time + tickInterval,
        expiresAt: this.time + duration,
        effectTag,
      });
    }
  }

  private createDamageZone(source: UnitRuntime, effect: AbilityEffect): void {
    const target = effect.targets
      ? this.effectTargets(source, effect)[0]
      : effect.center === "target" && source.targetId
        ? this.unitById.get(source.targetId)
        : source;
    if (!target) return;
    if (effect.duration === undefined || effect.tickInterval === undefined || effect.zoneDamagePerSecond === undefined) {
      throw new Error(`Incomplete zone effect for ${source.name}'s ${this.championById.get(source.id)?.ability.name ?? "ability"}`);
    }
    if (!Number.isFinite(effect.tickInterval) || effect.tickInterval <= 0) {
      throw new Error("Zone tick interval must be a finite number greater than zero");
    }
    const duration = starValue(effect.duration, source.star);
    if (duration <= 0) return;
    const damagePerSecond = this.effectAmount(source, {
      ...effect,
      amount: effect.zoneDamagePerSecond,
      ...(effect.zoneDamagePerSecondCalc ? { amountCalc: effect.zoneDamagePerSecondCalc } : {}),
    });
    const radius = effect.radius ?? 1;
    if (!Number.isFinite(duration) || !Number.isFinite(damagePerSecond) || damagePerSecond < 0) {
      throw new Error(`Invalid zone values for ${source.name}'s ${this.championById.get(source.id)?.ability.name ?? "ability"}`);
    }
    if (!Number.isFinite(radius) || radius < 0) throw new Error("Zone radius must be a finite non-negative number");
    if (effect.zoneVisuals?.throw) {
      const v = effect.zoneVisuals.throw;
      this.emitZoneSlash(source, source.position, target.position, target.id, v.size ?? 0.6, v.duration ?? 0.25, v.color ?? "physical");
    }
    this.activeDamageZones.push({
      sourceId: source.id,
      center: { ...target.position },
      radius,
      expiresAt: this.time + duration,
      nextTickAt: this.time + effect.tickInterval,
      tickInterval: effect.tickInterval,
      damagePerSecond,
      damageType: effect.damageType ?? "magic",
      splitAmongTargets: effect.splitAmongTargets ?? false,
      ...(effect.effectTag ? { effectTag: effect.effectTag } : {}),
      ...(effect.zoneVisuals ? { visuals: effect.zoneVisuals } : {}),
      ...(effect.visuals ? { hitVisuals: effect.visuals } : {}),
      previousTargets: new Map([[target.id, { ...target.position }]]),
    });
  }

  private emitZoneSlash(
    source: UnitRuntime,
    from: HexPosition,
    to: HexPosition,
    unitId: string | undefined,
    size: number,
    duration: number,
    color: string,
  ): void {
    this.effects.push({
      kind: "slash",
      color,
      size,
      from: positionToWorld(from),
      at: positionToWorld(to),
      ...(unitId ? { unit: unitId } : {}),
      id: `fx${++this.effectSequence}`,
      src: source.id,
      ...(unitId ? { tgt: unitId } : {}),
      t: this.time,
      duration,
    });
  }

  private updateDamageZones(): void {
    const epsilon = 1e-9;
    for (const zone of this.activeDamageZones) {
      while (zone.nextTickAt <= this.time + epsilon && zone.nextTickAt <= zone.expiresAt + epsilon) {
        const source = this.unitById.get(zone.sourceId);
        if (source) {
          const targets = this.units
            .filter((unit) => unit.team !== source.team && isTargetable(unit) && distance(zone.center, unit.position) <= zone.radius)
            .sort((a, b) => a.id.localeCompare(b.id));
          if (zone.visuals) {
            const tick = zone.visuals.tick;
            if (tick) {
              for (const target of targets) {
                this.emitZoneSlash(source, target.position, target.position, target.id, tick.size ?? 0.4, tick.duration ?? 0.18, tick.color ?? "physical");
              }
            }
            const jump = zone.visuals.jump;
            if (jump && zone.previousTargets) {
              const currentIds = new Set(targets.map((target) => target.id));
              for (const [id, lastPos] of zone.previousTargets) {
                if (currentIds.has(id)) continue;
                const nearest = targets[0];
                const to = nearest ? nearest.position : zone.center;
                this.emitZoneSlash(source, lastPos, to, nearest?.id, jump.size ?? 0.4, jump.duration ?? 0.18, jump.color ?? "physical");
              }
              zone.previousTargets = new Map(targets.map((target) => [target.id, { ...target.position }]));
            }
          }
          const divisor = zone.splitAmongTargets ? Math.max(1, targets.length) : 1;
          const amount = zone.damagePerSecond * zone.tickInterval / divisor;
          for (const target of targets) {
            this.damage(source, target, amount, zone.damageType, false, "spell", 0, new Set(), zone.effectTag);
            if (zone.hitVisuals) this.emitAbilityVisuals(source, target, zone.hitVisuals);
          }
        }
        zone.nextTickAt += zone.tickInterval;
      }
    }
    for (let index = this.activeDamageZones.length - 1; index >= 0; index -= 1) {
      const zone = this.activeDamageZones[index]!;
      if (zone.nextTickAt > zone.expiresAt + epsilon) this.activeDamageZones.splice(index, 1);
    }
  }

  private effectTargets(source: UnitRuntime, effect: AbilityEffect): UnitRuntime[] {
    if (effect.targetId && (effect.targets === undefined || effect.targets === "current")) {
      const locked = this.unitById.get(effect.targetId);
      return locked && locked.team !== source.team && isTargetable(locked) ? [locked] : [];
    }
    const targets = this.selectEffectTargets(source, effect);
    if (!effect.requiresStatus && !effect.unlessStatus) return targets;
    const carries = (target: UnitRuntime, statusName: string) =>
      this.effectStatusSnapshot?.get(target.id)?.has(statusName) ?? hasStatus(target, statusName);
    return targets.filter((target) =>
      (!effect.requiresStatus || carries(target, effect.requiresStatus))
      && (!effect.unlessStatus || !carries(target, effect.unlessStatus)),
    );
  }

  private removeOneStatus(target: UnitRuntime, statusName: string): void {
    const index = target.statuses.findIndex((status) => status.effectType === statusName);
    if (index < 0) return;
    const [status] = target.statuses.splice(index, 1);
    if (!status) return;
    if (status.statDeltas) this.revertStatusDeltas(target, status.statDeltas);
    if (status.effectType === "shred") target.stats.magicResist += Number(status.params.amount ?? 0);
    if (status.effectType === "sunder") target.stats.armor += Number(status.params.amount ?? 0);
    this.events.push({
      k: "statusRemoved",
      t: this.time,
      ...(status.sourceId ? { src: status.sourceId } : {}),
      tgt: target.id,
      name: status.effectType,
    });
    syncCcFromStatuses(target, this.time);
    syncStatusFields(target, this.time);
  }

  private bestLineDirection(source: UnitRuntime): number | undefined {
    const enemies = this.units.filter((unit) => unit.team !== source.team && isTargetable(unit));
    let bestDirection: number | undefined;
    let bestCount = -1;
    for (let direction = 0; direction < 6; direction += 1) {
      const tiles = new Set<string>();
      for (const position of rayPositions(source.position, direction)) {
        tiles.add(key(position));
        for (const adjacent of neighbors(position)) tiles.add(key(adjacent));
      }
      const count = enemies.filter((unit) => tiles.has(key(unit.position))).length;
      if (count > bestCount) {
        bestCount = count;
        bestDirection = direction;
      }
    }
    return bestCount > 0 ? bestDirection : undefined;
  }

  private emitBestLineVisuals(source: UnitRuntime, visuals: AbilityVisualEffect[], targets: readonly UnitRuntime[]): void {
    const direction = this.bestLineDirection(source);
    if (direction === undefined) return;
    const ray = rayPositions(source.position, direction);
    const end = ray.at(-1);
    if (!end) return;
    const from = positionToWorld(source.position);
    const endPoint = positionToWorld(end);
    const dx = endPoint.x - from.x;
    const dy = endPoint.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    let maxProjection = length;
    let maxPerpendicular = 0;
    for (const target of targets) {
      const point = positionToWorld(target.position);
      const rx = point.x - from.x;
      const ry = point.y - from.y;
      const projection = rx * ux + ry * uy;
      const perpendicular = Math.abs(rx * uy - ry * ux);
      if (projection > maxProjection) maxProjection = projection;
      if (perpendicular > maxPerpendicular) maxPerpendicular = perpendicular;
    }
    // Extend past the last tile center to the outer edge of the board hexes
    // (viewer hex radius is 0.545), while still reaching any off-axis target.
    const endDistance = Math.max(maxProjection + 0.35, length + 0.6);
    const halfWidth = Math.max(0.5, maxPerpendicular + 0.35);
    const to = { x: from.x + ux * endDistance, y: from.y + uy * endDistance };
    for (const visual of visuals) {
      const { anchor: _anchor, ...descriptor } = visual;
      this.effects.push({
        ...descriptor,
        ...(visual.kind === "line" ? { width: Math.max(Number(visual.width ?? 0), halfWidth) } : {}),
        id: `fx${++this.effectSequence}`,
        src: source.id,
        t: this.time,
        duration: visual.duration,
        from,
        to,
      });
    }
  }

  private selectEffectTargets(source: UnitRuntime, effect: AbilityEffect): UnitRuntime[] {
    const selector = effect.targets ?? "current";
    const current = effect.targetId
      ? this.unitById.get(effect.targetId)
      : source.targetId ? this.unitById.get(source.targetId) : undefined;
    const withinRadius = (unit: UnitRuntime) =>
      effect.radius === undefined || distance(source.position, unit.position) <= effect.radius;
    if (selector === "self") return [source];
    if (selector === "allEnemies") {
      let targets = this.units.filter((unit) => unit.team !== source.team && isTargetable(unit) && withinRadius(unit));
      if (effect.excludeHighestHpCount) {
        const excluded = new Set([...targets]
          .sort((a, b) => b.stats.hp - a.stats.hp || a.id.localeCompare(b.id))
          .slice(0, effect.excludeHighestHpCount)
          .map((unit) => unit.id));
        targets = targets.filter((unit) => !excluded.has(unit.id));
      }
      return targets;
    }
    if (selector === "allAllies") {
      return this.units.filter((unit) => unit.team === source.team && isAlive(unit) && withinRadius(unit));
    }
    if (selector === "allAlliesExceptSelf") {
      return this.units.filter((unit) =>
        unit.team === source.team && unit.id !== source.id && isAlive(unit) && withinRadius(unit),
      );
    }
    if (selector === "adjacentAllies") {
      const targets = unitsInRadius(this.units, source, effect.radius ?? 1, true)
        .filter((unit) => unit.team === source.team && isAlive(unit) && unit.id !== source.id)
      return effect.count === undefined ? targets : targets.slice(0, effect.count);
    }
    if (selector === "adjacentEnemies") {
      const center = effect.center === "target" && current && current.team !== source.team ? current : source;
      const targets = this.units
        .filter((unit) => unit.team !== source.team && isTargetable(unit) && distance(center.position, unit.position) <= (effect.radius ?? 1))
        .filter((unit) => effect.includeCenter || unit.id !== center.id)
        .sort((a, b) => distance(center.position, a.position) - distance(center.position, b.position) || a.id.localeCompare(b.id));
      if (effect.includeCenter && center.team !== source.team && isTargetable(center) && !targets.includes(center)) {
        targets.unshift(center);
      }
      return effect.count === undefined ? targets : targets.slice(0, effect.count);
    }
    if (selector === "nearestEnemies") {
      return this.units
        .filter((unit) => unit.team !== source.team && isTargetable(unit) && withinRadius(unit))
        .sort((a, b) => euclideanDistance(source.position, a.position) - euclideanDistance(source.position, b.position) || a.id.localeCompare(b.id))
        .slice(0, effect.count ?? 1);
    }
    if (selector === "furthestEnemies" || selector === "farthestEnemy") {
      const distanceFn = effect.radius !== undefined ? distance : euclideanDistance;
      const targets = this.units
      .filter((unit) => unit.team !== source.team && isTargetable(unit) && withinRadius(unit))
      .sort((a, b) => distanceFn(source.position, b.position) - distanceFn(source.position, a.position) || a.id.localeCompare(b.id, undefined, { numeric: true }));
      return targets.slice(0, selector === "farthestEnemy" ? 1 : effect.count ?? 1);
    }
    if (selector === "bestLine") {
      const enemies = this.units.filter((unit) => unit.team !== source.team && isTargetable(unit));
      const direction = this.bestLineDirection(source);
      if (direction === undefined) return [];
      const tiles = new Set<string>();
      for (const position of rayPositions(source.position, direction)) {
        tiles.add(key(position));
        for (const adjacent of neighbors(position)) tiles.add(key(adjacent));
      }
      const best = enemies.filter((unit) => tiles.has(key(unit.position)));
      const sorted = [...best].sort((a, b) => b.hp - a.hp || a.id.localeCompare(b.id));
      if (effect.includeHighestHpCount !== undefined) return sorted.slice(0, effect.includeHighestHpCount);
      if (effect.excludeHighestHpCount !== undefined) return sorted.slice(effect.excludeHighestHpCount);
      return sorted;
    }
    if (selector === "nearestToCurrent" && current) {
      return this.units
        .filter((unit) => unit.team !== source.team && isTargetable(unit) && unit.id !== current.id)
        .sort((a, b) => distance(current.position, a.position) - distance(current.position, b.position) || a.id.localeCompare(b.id))
        .slice(0, effect.count ?? 1);
    }
    if (selector === "lowestHpEnemies" || selector === "highestHpEnemies") {
      const targets = this.units.filter((unit) => unit.team !== source.team && isTargetable(unit) && withinRadius(unit));
      targets.sort((a, b) => selector === "lowestHpEnemies"
      ? a.hp / a.stats.hp - b.hp / b.stats.hp || a.id.localeCompare(b.id)
      : b.hp / b.stats.hp - a.hp / a.stats.hp || a.id.localeCompare(b.id));
      return targets.slice(0, effect.count ?? 1);
    }
    if (selector === "lowestHpDamagedAlly") {
      const targets = this.units.filter((unit) =>
        unit.team === source.team && isAlive(unit) && unit.id !== source.id && unit.hp < unit.stats.hp
        && withinRadius(unit));
      targets.sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.id.localeCompare(b.id));
      return targets.slice(0, 1);
    }
    if (selector === "line") {
      const target = current && current.team !== source.team && isTargetable(current)
        ? current
        : this.units
          .filter((unit) => unit.team !== source.team && isTargetable(unit))
          .sort((a, b) => distance(source.position, a.position) - distance(source.position, b.position) || a.id.localeCompare(b.id))[0];
      if (!target) return [];
      const tiles = new Set(linePositions(source.position, target.position, effect.lineLength ?? 2).map(key));
      return this.units
        .filter((unit) => unit.team !== source.team && isTargetable(unit) && tiles.has(key(unit.position)))
        .sort((a, b) => Number(b.id === target.id) - Number(a.id === target.id)
          || distance(source.position, a.position) - distance(source.position, b.position)
          || a.id.localeCompare(b.id));
    }
    if (selector === "nearestAllies" || selector === "lowestHpAlly") {
      const targets = this.units.filter((unit) => unit.team === source.team && isAlive(unit) && unit.id !== source.id);
      targets.sort((a, b) => selector === "lowestHpAlly"
      ? a.hp / a.stats.hp - b.hp / b.stats.hp || a.id.localeCompare(b.id)
      : distance(source.position, a.position) - distance(source.position, b.position) || a.id.localeCompare(b.id));
      return targets.slice(0, selector === "lowestHpAlly" ? 1 : effect.count ?? 1);
    }
    if (selector === "current" && current && current.team !== source.team && isTargetable(current)) return [current];
    const candidates = this.units.filter((unit) => unit.team !== source.team && isTargetable(unit));
    if (selector === "lowestHp") candidates.sort((a, b) => a.hp - b.hp || a.id.localeCompare(b.id));
    else candidates.sort((a, b) => distance(source.position, a.position) - distance(source.position, b.position) || a.id.localeCompare(b.id));
    return candidates[0] ? [candidates[0]] : [];
  }

  private effectAmount(source: UnitRuntime, effect: AbilityEffect): number {
    const amount = effect.amount;
    if (effect.amountCalc) {
      const dynamic = abilityCalcValue(source, effect.amountCalc);
      if (dynamic !== undefined && Number.isFinite(dynamic)) return dynamic;
    }
    if (amount === undefined) return 0;
    if (isStarScalar(amount)) return starValue(amount, source.star);
    return scalingAmount(amount, source.stats);
  }

  private dash(source: UnitRuntime, target: UnitRuntime | undefined): void {
    if (!target) return;
    const path = shortestPath(source.position, target.position);
    const steps = Math.max(1, Math.min(path.length - 1, 2));
    const destination = path[steps];
    if (!destination || this.isOccupied(destination, source.id)) return;
    const previousKey = key(source.position);
    this.movementAnimations.delete(source.id);
    source.position = destination;
    if (this.rules.movement.reservations) {
      this.reservations.delete(previousKey);
      this.reservations.set(key(destination), { id: source.id, at: this.time });
    }
    source.state = "DASH";
  }

  private itemTriggers(unit: UnitRuntime, type: ItemTrigger["type"]): { itemId: string; trigger: ItemTrigger; index: number }[] {
    const found: { itemId: string; trigger: ItemTrigger; index: number }[] = [];
    for (const itemId of unit.items) {
      const triggers = this.dataset.items[itemId]?.triggers;
      if (!triggers) continue;
      triggers.forEach((trigger, index) => {
        if (trigger.type === type) found.push({ itemId, trigger, index });
      });
    }
    return found;
  }

  private hasItemTrigger(unit: UnitRuntime, type: ItemTrigger["type"]): boolean {
    return this.itemTriggers(unit, type).length > 0;
  }

  private hasPrecision(unit: UnitRuntime): boolean {
    return this.hasItemTrigger(unit, "precision")
      || augmentHasPrecision(this.dataset, this.units, unit, this.options.augments[unit.team])
      || (this.options.traits && traitHasPrecision(this.dataset, this.units, unit));
  }

  private applyBurnWound(source: UnitRuntime, target: UnitRuntime, duration: number, percentMaxHealth = 0.01, woundPercent = 0.33): void {
    if (!isAlive(target)) return;
    const existingBurn = target.statuses.find((status) => status.effectType === "burn");
    if (existingBurn) existingBurn.expiresAt = Math.max(existingBurn.expiresAt, this.time + duration);
    else this.applyStatus(target, "burn", source.id, duration, percentMaxHealth, "refresh");
    const existingWound = target.statuses.find((status) => status.effectType === "wound");
    if (existingWound) existingWound.expiresAt = Math.max(existingWound.expiresAt, this.time + duration);
    else this.applyStatus(target, "wound", source.id, duration, woundPercent, "refresh");
    syncStatusFields(target, this.time);
  }

  private triggerLowHealthItems(unit: UnitRuntime, previousHp: number): void {
    const ratio = unit.stats.hp > 0 ? unit.hp / unit.stats.hp : 0;
    for (const { itemId, trigger, index } of this.itemTriggers(unit, "lowHealth")) {
      const threshold = trigger.hpRatio ?? 0.4;
      if (previousHp > unit.stats.hp * threshold + 1e-9 && ratio <= threshold) {
        const key = `item:${itemId}:${index}:used`;
        if (trigger.oncePerCombat && unit.championState[key]) continue;
        if (trigger.oncePerCombat) unit.championState[key] = 1;
        if (trigger.cleanse) {
          const negative = new Set(["stun", "root", "silence", "disarm", "burn", "wound", "shred", "sunder", "Slow", "Weaken", "Shred", "Shred", "Vulnerable"]);
          for (const status of unit.statuses) if (negative.has(status.effectType)) {
            if (status.statDeltas) this.revertStatusDeltas(unit, status.statDeltas);
          }
          unit.statuses = unit.statuses.filter((status) => !negative.has(status.effectType));
          syncCcFromStatuses(unit, this.time);
          syncStatusFields(unit, this.time);
        }
        if (trigger.untargetableDuration) this.applyStatus(unit, "untargetable", unit.id, trigger.untargetableDuration, 1, "refresh");
        if (trigger.invulnerableDuration) this.applyStatus(unit, "invulnerable", unit.id, trigger.invulnerableDuration, 1, "refresh");
        if (trigger.healMissingPercent) this.heal(unit, unit, Math.max(0, unit.stats.hp - unit.hp) * trigger.healMissingPercent, "item");
        if (trigger.mana) addMana(unit, trigger.mana, this.rules.mana, this.dataset);
        if (trigger.omnivamp) unit.stats.omnivamp = (unit.stats.omnivamp ?? 0) + trigger.omnivamp;
        if (trigger.shieldPercentMaxHealth) {
          this.shield(unit, unit, unit.stats.hp * trigger.shieldPercentMaxHealth, trigger.shieldDuration ?? Number.POSITIVE_INFINITY);
        }
      }
    }
  }

  private updateItemPeriodics(): void {
    for (const unit of this.units) {
      if (!isAlive(unit)) continue;
      for (const itemId of unit.items) {
        const item = this.dataset.items[itemId];
        const firstCast = item?.firstCastMana;
        if (firstCast && unit.championState[`item:${itemId}:cast`]) {
          if (unit.championState[`item:${itemId}:granted`] === undefined) unit.championState[`item:${itemId}:granted`] = 0;
          const start = unit.championState[`item:${itemId}:start`] ?? this.time;
          const elapsed = Math.max(0, Math.min(firstCast.duration, this.time - start));
          const target = firstCast.total * (elapsed / Math.max(0.1, firstCast.duration));
          const granted = unit.championState[`item:${itemId}:granted`] ?? 0;
          if (target > granted + 1e-9) {
            unit.mana = Math.min(unit.stats.mana, unit.mana + (target - granted));
            unit.championState[`item:${itemId}:granted`] = target;
          }
          continue;
        }
        const pct = item?.periodicAllyShieldResistPercent;
        if (!pct) continue;
        const interval = item.periodicAllyShieldInterval ?? 3;
        const key = `item:${itemId}:allyShieldNext`;
        let next = unit.championState[key];
        if (next === undefined) { next = interval; unit.championState[key] = next; }
        while (next <= this.time + 1e-9) {
          const ally = this.units
            .filter((candidate) => candidate.team === unit.team && isAlive(candidate))
            .sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.id.localeCompare(b.id))[0];
          if (ally) this.shield(unit, ally, (unit.stats.armor + unit.stats.magicResist) * pct, item.periodicAllyShieldDuration ?? 5);
          next += interval;
        }
        unit.championState[key] = next;
      }
      for (const { itemId, trigger, index } of this.itemTriggers(unit, "critAmpStack")) {
        const stackKey = `item:${itemId}:${index}:stacks`;
        const expiresKey = `item:${itemId}:${index}:expires`;
        const expires = unit.championState[expiresKey];
        if (expires !== undefined && expires <= this.time + 1e-9) {
          const stacks = unit.championState[stackKey] ?? 0;
          unit.stats.damageAmp = (unit.stats.damageAmp ?? 0) - stacks * (trigger.amount ?? 0.05);
          unit.championState[stackKey] = 0;
          unit.championState[expiresKey] = Number.POSITIVE_INFINITY;
        }
      }
      for (const { itemId, trigger, index } of [...this.itemTriggers(unit, "periodicHeal"), ...this.itemTriggers(unit, "periodicBurn")]) {
        if (!trigger.interval || trigger.interval <= 0) continue;
        const key = `item:${itemId}:${index}:next`;
        let next = unit.championState[key];
        if (next === undefined) { next = trigger.interval; unit.championState[key] = next; }
        while (next <= this.time + 1e-9) {
          if (trigger.type === "periodicHeal") {
            const healAmount = trigger.missingHealthPercent !== undefined
              ? Math.max(0, unit.stats.hp - unit.hp) * trigger.missingHealthPercent
              : unit.stats.hp * (trigger.percentMaxHealth ?? 0.03);
            this.heal(unit, unit, healAmount, "item");
          } else {
            const radius = trigger.radius ?? 2;
            const target = this.units
              .filter((candidate) => candidate.team !== unit.team && isTargetable(candidate) && distance(unit.position, candidate.position) <= radius)
              .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position) || a.id.localeCompare(b.id))[0];
            if (target) this.applyBurnWound(unit, target, trigger.duration ?? 10, trigger.percentMaxHealth ?? 0.01, trigger.woundPercent ?? 0.33);
          }
          next += trigger.interval;
        }
        unit.championState[key] = next;
      }
    }
  }

  private damage(
    source: UnitRuntime,
    target: UnitRuntime,
    rawAmount: number,
    damageType: "physical" | "magic" | "true",
    crit: boolean,
    tag: "attack" | "spell" | "ricochet" | "dot" | "passive",
    bounce = 0,
    hit: ReadonlySet<string> = new Set(),
    effectTag?: string,
    armorPenetration = 0,
    emitHitEvent = true,
    abilityDamage = false,
    magicResistPenetration = 0,
  ): void {
    if (!isAlive(target) || target.cc.invulnerable > 0 || this.isInLethalRecovery(target) || rawAmount <= 0) return;
    const critApplied = this.options.critAvg ? false : crit;
    const behavior = championBehaviorFor(source.championId);
    const hitEffect = tag === "attack" && bounce === 0
      ? behavior?.onBasicAttackHit?.(source, target, effectTag)
      : undefined;
    if (tag === "attack" && bounce === 0) this.emitPassiveFx(source, "attackHit", target);
    if (hitEffect?.healAmount) {
      this.heal(source, source, roundDamage(hitEffect.healAmount, this.rules.damage.roundTo), "on-hit");
    }
    const tankAmp = /Tank/i.test(target.role)
      ? this.itemTriggers(source, "tankDamageAmp").reduce((total, entry) => total + (entry.trigger.amount ?? 0), 0)
      : 0;
    const traitAmp = this.options.traits
      ? traitOutgoingDamageAmp(this.dataset, this.units, source, this.time, this.traitState)
        + traitIncomingDamagePenalty(this.dataset, this.units, source)
      : 0;
    const distanceAmp = source.items.reduce((total, itemId) => {
      const spec = this.dataset.items[itemId]?.distanceDamageAmp;
      return spec && distance(source.position, target.position) >= spec.minDistance ? total + spec.amp : total;
    }, 0);
    const behaviorAmp = behavior?.damageAmp?.(source, target) ?? 0;
    const attackDamageReduction = tag === "attack"
      ? target.items.reduce((total, itemId) => total + (this.dataset.items[itemId]?.attackDamageReduction ?? 0), 0)
      : 0;
    const abilityReduction = (tag === "spell" || abilityDamage) && this.options.traits
      ? traitAbilityDamageReduction(this.dataset, this.units, target)
      : 0;
    const resolved = resolveDamage(rawAmount, damageType, source.stats, target.stats, critApplied, {
      damageAmp: (source.stats.damageAmp ?? 0) + tankAmp + traitAmp + distanceAmp + behaviorAmp,
      damageReductionSources: [
        target.stats.damageReduction ?? 0,
        ...(this.options.traits ? [traitDamageReduction(this.dataset, this.units, target)] : []),
        ...(attackDamageReduction > 0 ? [attackDamageReduction] : []),
        ...(abilityReduction > 0 ? [abilityReduction] : []),
        ...target.damageReductionSources,
      ],
      flatDamageReduction: championBehaviorFor(target.championId)?.flatDamageReduction?.(target) ?? 0,
      vulnerable: target.stats.vulnerable ?? 0,
      armorPenetration,
      magicResistPenetration,
      ampEligible: tag === "attack" || tag === "spell",
      roundTo: this.rules.damage.roundTo,
      negativeResistance: this.rules.damage.negativeResistance,
    });
    const damage = roundDamage(resolved.mitigatedDamage * this.damageMultiplier(), this.rules.damage.roundTo);
    const visited = new Set(hit);
    visited.add(target.id);
    const additionalDamage = hitEffect?.additionalDamage ?? [];
    this.applyDirectDamage(
      source,
      target,
      damage,
      damageType,
      critApplied,
      tag,
      bounce,
      visited,
      resolved.rawDamage,
      effectTag,
      emitHitEvent && additionalDamage.length === 0,
      abilityDamage,
    );
    if (hitEffect?.damageOverTime && isAlive(target)) {
      this.createDamageOverTime(source, target, hitEffect.damageOverTime);
    }
    if (hitEffect?.bonusDamage && isAlive(target)) {
      const bonus = hitEffect.bonusDamage;
      this.damage(source, target, bonus.amount, bonus.damageType, false, "passive", 0, new Set(), bonus.effectTag, 0, true, bonus.abilityDamage === true);
    }
    for (let index = 0; index < additionalDamage.length && isAlive(target); index += 1) {
      const extra = additionalDamage[index]!;
      this.damage(
        source,
        target,
        extra.amount,
        extra.damageType,
        extra.canCrit === false ? false : this.rollCrit(source),
        "attack",
        1,
        new Set(),
        extra.effectTag,
        0,
        index === additionalDamage.length - 1,
      );
    }
    if (hitEffect?.status && isAlive(target)) {
      this.applyStatus(target, hitEffect.status.name, source.id, hitEffect.status.duration, 1, "refresh");
    }
    if (tag === "attack" && bounce === 0) {
      const area = behavior?.onBasicAttackArea?.(source, target, this.units, rawAmount) ?? [];
      for (const extra of area) {
        if (!isAlive(extra.target)) continue;
        const areaTag = extra.abilityDamage === true ? "spell" : "attack";
        const areaCrit = extra.abilityDamage === true
          ? this.hasPrecision(source) && extra.canCrit !== false ? this.rollCrit(source) : false
          : extra.canCrit === false ? false : this.rollCrit(source);
        this.damage(source, extra.target, extra.amount, extra.damageType, areaCrit, areaTag, 1, new Set([target.id]), extra.effectTag, 0, true, extra.abilityDamage === true);
      }
    }
    if (tag === "attack" && isAlive(target)) {
      const whimsy = source.statuses.find((status) => status.effectType === "Whimsy");
      const whimsyDamage = Number(whimsy?.params.value ?? 0);
      if (whimsy && whimsyDamage > 0) {
        this.damage(
          source,
          target,
          whimsyDamage,
          "magic",
          false,
          "spell",
          0,
          new Set(),
          "Whimsy",
        );
      }
    }
  }

  private applyDirectDamage(
    source: UnitRuntime,
    target: UnitRuntime,
    damage: number,
    damageType: "physical" | "magic" | "true",
    crit: boolean,
    tag: "attack" | "spell" | "ricochet" | "dot" | "passive",
    bounce: number,
    hit: ReadonlySet<string>,
    rawDamage: number,
    effectTag?: string,
    emitHitEvent = true,
    abilityDamage = false,
  ): void {
    if (!isAlive(target) || target.cc.invulnerable > 0 || damage <= 0) return;
    if (this.options.traits) {
      const redirect = traitDamageRedirect(this.dataset, this.units, target);
      if (redirect && redirect.ally.id !== source.id) {
        const portion = damage * redirect.percent;
        this.damage(source, redirect.ally, portion, damageType, false, "passive", 0, new Set(), "R&B");
        damage -= portion;
        if (damage <= 0) return;
      }
    }
    const targetChampion = this.championById.get(target.id);
    const takenManaRate = targetChampion?.damageTakenManaRate ?? this.rules.mana.defaultDamageTakenRate;
    const rate = takenManaRate * (tag === "attack" ? 1 : NON_ATTACK_DAMAGE_MANA_MULTIPLIER);
    if (rate > 0) addMana(target, Math.round(damage * rate), this.rules.mana, this.dataset);
    const previousHp = target.hp;
    const absorbed = absorbShieldDamage(target, damage);
    let healthDamage = Math.min(target.hp, damage - absorbed);
    target.hp -= healthDamage;
    let killed = target.hp <= 0;
    source.championState.lastOverkill = killed && (tag === "spell" || abilityDamage)
      ? Math.max(0, damage - absorbed - previousHp)
      : 0;
    if (!killed) {
      const executeThreshold = Math.max(
        source.items.reduce((max, itemId) => Math.max(max, this.dataset.items[itemId]?.executeThreshold ?? 0), 0),
        championBehaviorFor(source.championId)?.executeThreshold?.(source) ?? 0,
      );
      if (executeThreshold > 0 && target.hp <= target.stats.hp * executeThreshold) {
        healthDamage += target.hp;
        target.hp = 0;
        killed = true;
        source.championState.lastOverkill = 0;
      }
    }
    let lethalPassive: ChampionLethalPassive | undefined;
    if (killed && !this.activeLethalPassives.has(target.id)) {
      lethalPassive = championBehaviorFor(target.championId)?.onLethalDamage?.(target);
      if (lethalPassive) {
        target.hp = 1;
        target.stats.attackSpeed *= lethalPassive.attackSpeedMultiplier;
        const startedAt = this.time;
        this.activeLethalPassives.set(target.id, {
          ...lethalPassive,
          startedAt,
          recoveryEndsAt: startedAt + lethalPassive.recoveryDuration,
          nextDrainAt: startedAt + lethalPassive.recoveryDuration + 1,
          recovered: false,
        });
        this.emitPassiveFx(target, "lethal", undefined);
        killed = false;
        source.championState.lastOverkill = 0;
      }
    }
    this.events.push({
      k: "dmg",
      t: this.time,
      src: source.id,
      tgt: target.id,
      amount: damage,
      rawDamage,
      actualHpDamage: healthDamage,
      ...(emitHitEvent ? {} : { emitHitEvent: false }),
      ...(effectTag ? { effectTag } : {}),
      killed,
      absorbed,
      damageType,
      crit,
      tag,
      ...(abilityDamage ? { abilityDamage: true } : {}),
    });
    if (damageType === "magic" && damage > 0) this.applyBlightingJewel(source, target, tag);
    if (healthDamage > 0) {
      championBehaviorFor(source.championId)?.postDamage?.(source, target, healthDamage, tag);
      const targetBehavior = championBehaviorFor(target.championId);
      targetBehavior?.onDamageTaken?.(target, source, healthDamage, tag === "spell" || abilityDamage, this.time);
      if (isAlive(target)) {
        onAugmentDamageTaken(
          this.dataset,
          this.units,
          target.team,
          this.options.augments[target.team],
          this.options.level,
          this.time,
          this.traitState,
          target,
          source,
          healthDamage,
          tag === "attack",
          {
            damage: (damageSource, damageTarget, amount, damageType, damageTag) =>
              this.damage(damageSource, damageTarget, amount, damageType, false, "passive", 0, new Set(), damageTag),
          },
        );
      }
      const allyHealRate = source.items.reduce(
        (max, itemId) => Math.max(max, this.dataset.items[itemId]?.healLowestAllyPercentDamage ?? 0),
        0,
      );
      if (allyHealRate > 0 && isAlive(source)) {
        const ally = this.units
          .filter((candidate) => candidate.team === source.team && isAlive(candidate))
          .sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.id.localeCompare(b.id))[0];
        if (ally) this.heal(source, ally, healthDamage * allyHealRate, "item");
      }
    }
    if (crit && bounce === 0 && isAlive(source) && isAlive(target)) {
      championBehaviorFor(source.championId)?.onCrit?.(source, target, (statusTarget: UnitRuntime, effectType: string, sourceId: string | null, duration: number | null, value: number, options?: ChampionStatusOptions) =>
        this.applyStatus(statusTarget, effectType, sourceId, duration, value, "refresh", undefined, options));
    }
    if (bounce === 0) this.addItemCombatStacks(source, target, tag);
    if (bounce === 0 && tag === "attack" && isAlive(source) && isAlive(target)) {
      this.triggerAttackItemEffects(source, target);
      const stunDuration = source.items.reduce((max, itemId) => Math.max(max, this.dataset.items[itemId]?.attackStunDuration ?? 0), 0);
      if (stunDuration > 0 && isAlive(target)) this.applyCc(target, "stun", stunDuration);
    }
    if (bounce === 0 && (tag === "attack" || tag === "spell")) {
      this.applyVoidShred(source, target);
      this.applySunder(source, target);
      this.applyChampionTeamDamage(source, target);
      if (isAlive(target)) {
        for (const { trigger } of this.itemTriggers(source, "burnOnDamage")) {
          this.applyBurnWound(source, target, trigger.duration ?? 5, trigger.percentMaxHealth ?? 0.01, trigger.woundPercent ?? 0.33);
        }
      }
    }
    if (crit && bounce === 0 && isAlive(source)) {
      for (const { itemId, trigger, index } of this.itemTriggers(source, "critAmpStack")) {
        const stackKey = `item:${itemId}:${index}:stacks`;
        const expiresKey = `item:${itemId}:${index}:expires`;
        const amount = trigger.amount ?? 0.05;
        const maxStacks = trigger.maxStacks ?? 4;
        const currentStacks = source.championState[stackKey] ?? 0;
        if (currentStacks < maxStacks) {
          source.championState[stackKey] = currentStacks + 1;
          source.stats.damageAmp = (source.stats.damageAmp ?? 0) + amount;
        }
        source.championState[expiresKey] = this.time + (trigger.duration ?? 5);
      }
    }
    if (tag === "attack" && bounce === 0 && !killed) {
      for (const { itemId, trigger, index } of this.itemTriggers(target, "thorns")) {
        const key = `item:${itemId}:${index}:cooldown`;
        if ((target.championState[key] ?? -Infinity) > this.time + 1e-9) continue;
        target.championState[key] = this.time + (trigger.cooldown ?? 2);
        const victims = this.units.filter((candidate) =>
          candidate.team !== target.team && isTargetable(candidate) && distance(target.position, candidate.position) <= (trigger.radius ?? 1));
        for (const victim of victims) {
          this.damage(target, victim, trigger.damage ?? 100, "magic", false, "passive", 1, new Set([target.id]));
        }
      }
    }
const omnivamp = omnivampHealAmount(source, healthDamage);
    if (omnivamp > 0 && isAlive(source)) {
      this.heal(source, source, omnivamp, "omnivamp");
    }
    if (lethalPassive) {
      this.applyStatus(target, lethalPassive.recoveryStatusName, target.id, lethalPassive.recoveryDuration, 1, "refresh");
      this.applyStatus(target, lethalPassive.statusName, target.id, null, 1, "refresh");
    }
    if (!killed && healthDamage > 0 && this.options.traits) {
      const callbacks = {
        damage: (damageSource: UnitRuntime, damageTarget: UnitRuntime, amount: number, damageType: "physical" | "magic" | "true", tag?: string) =>
          this.damage(damageSource, damageTarget, amount, damageType, false, "passive", 0, new Set(), tag),
        heal: (healSource: UnitRuntime, healTarget: UnitRuntime, amount: number, tag?: string) => this.heal(healSource, healTarget, amount, tag),
      };
      onTraitDamage(this.dataset, this.units, source, target, healthDamage, tag, this.time, this.traitState, callbacks);
      onTraitDamageTaken(this.dataset, this.units, target, source, healthDamage, tag, this.time, this.traitState, callbacks);
    }
    if (!killed && healthDamage > 0) this.triggerLowHealthItems(target, previousHp);
    if (!killed && healthDamage > 0) this.scheduleMovementPhases(target, "damageTaken", source.id);
    if (!killed && healthDamage > 0) this.startBeatMasterHealing(target, previousHp);
    if (killed) {
      this.kill(target, source);
      onAugmentKill(
        this.dataset,
        this.units,
        source.team,
        this.options.augments[source.team],
        this.options.level,
        this.time,
        this.traitState,
        source,
        target,
      );
      const killEffects = championBehaviorFor(source.championId)?.onKill?.(source, target) ?? [];
      for (const effect of killEffects) {
        if (!isAlive(source)) break;
        this.applyEffect(source, effect);
      }
    }
    if (bounce > 0 || (tag !== "attack" && tag !== "spell")) return;
    const proc = resolveTrickshotProc(
      source,
      target,
      this.units,
      this.dataset,
      activeTraitTier(this.dataset, this.units, source.team, "Trickshot"),
      damage,
      bounce,
      hit,
    );
    if (proc) this.applyDirectDamage(source, proc.target, proc.amount, damageType, false, "ricochet", bounce + 1, proc.hit, proc.amount);
  }

  private isInLethalRecovery(unit: UnitRuntime): boolean {
    const passive = this.activeLethalPassives.get(unit.id);
    return passive !== undefined && this.time < passive.recoveryEndsAt - 1e-9;
  }

  private applyChampionTeamDamage(source: UnitRuntime, target: UnitRuntime): void {
    const teammates = this.units.filter((unit) => unit.team === source.team);
    const leader = teammates.find((unit) => championBehaviorFor(unit.championId)?.onTeamAllyDamage);
    if (!leader) return;
    championBehaviorFor(leader.championId)?.onTeamAllyDamage?.(
      leader,
      source,
      target,
      teammates,
      (statusTarget, effectType, sourceId, duration, value, options) =>
        this.applyStatus(statusTarget, effectType, sourceId, duration, value, "strongest-or-longest", undefined, options),
      this.time,
    );
  }

  private applyVoidShred(source: UnitRuntime, target: UnitRuntime, itemOverride?: EngineDataset["items"][string]): void {
    const item = itemOverride ?? source.items.map((itemId) => this.dataset.items[itemId]).find((candidate) => candidate?.shredPercent);
    if (!item?.shredPercent) return;
    const currentShred = target.mrdShredAmount;
    const desired = (target.stats.magicResist + currentShred) * item.shredPercent;
    target.stats.magicResist = Math.max(0, target.stats.magicResist + currentShred - desired);
    const existing = target.statuses.find((status) => status.effectType === "shred");
    if (existing) {
      existing.expiresAt = Math.max(existing.expiresAt, this.time + (item.shredDuration ?? 5));
      existing.params.amount = desired;
    } else this.applyStatus(target, "shred", source.id, item.shredDuration ?? 5, item.shredPercent, "strongest-or-longest", desired);
    target.mrdShredAmount = desired;
    target.mrdShredUntil = this.time + (item.shredDuration ?? 5);
  }

  private applyBlightingJewel(source: UnitRuntime, target: UnitRuntime, tag: string): void {
    const item = source.items
      .map((itemId) => this.dataset.items[itemId])
      .find((candidate) => (candidate?.magicResistShredPerHit ?? 0) > 0);
    if (!item || !isAlive(target)) return;
    if (tag === "dot") {
      const key = `item:${item.id}:dot:${target.id}`;
      if ((source.championState[key] ?? -Infinity) > this.time + 1e-9) return;
      source.championState[key] = this.time + (item.magicResistShredDotCooldown ?? 0.5);
    }
    if (target.stats.magicResist <= 0) {
      addMana(source, item.magicResistShredManaGain ?? 0, this.rules.mana, this.dataset);
    } else {
      target.stats.magicResist = Math.max(0, target.stats.magicResist - (item.magicResistShredPerHit ?? 0));
    }
  }

  private applySunder(source: UnitRuntime, target: UnitRuntime, itemOverride?: EngineDataset["items"][string]): void {
    const item = itemOverride ?? source.items.map((itemId) => this.dataset.items[itemId]).find((candidate) => candidate?.sunderPercent);
    if (!item?.sunderPercent) return;
    const current = target.championState.sunderAmount ?? 0;
    const desired = (target.stats.armor + current) * item.sunderPercent;
    target.stats.armor = Math.max(0, target.stats.armor + current - desired);
    const existing = target.statuses.find((status) => status.effectType === "sunder");
    if (existing) existing.expiresAt = Math.max(existing.expiresAt, this.time + (item.sunderDuration ?? 3));
    else this.applyStatus(target, "sunder", source.id, item.sunderDuration ?? 3, item.sunderPercent, "strongest-or-longest", desired);
    target.championState.sunderAmount = desired;
  }

  private heal(source: UnitRuntime, target: UnitRuntime, amount: number, tag?: string): void {
    if (!isAlive(target) || amount <= 0) return;
    const woundMultiplier = hasStatus(target, "wound") ? 0.67 : 1;
    const itemMultiplier = target.items.reduce((total, itemId) => total + (this.dataset.items[itemId]?.healingShieldingMultiplier ?? 0), 0);
    // Sample heal values are always multiples of 5.
    const healed = Math.min(
      target.stats.hp - target.hp,
      roundDamage(amount * woundMultiplier * (1 + itemMultiplier) * this.healingShieldMultiplier()),
    );
    if (healed <= 0) {
      this.applyOverhealShield(source, target, amount * woundMultiplier * (1 + itemMultiplier) * this.healingShieldMultiplier());
      return;
    }
    target.hp += healed;
    target.championState.healingShieldReceived = (target.championState.healingShieldReceived ?? 0) + healed;
    this.events.push({ k: "heal", t: this.time, src: source.id, tgt: target.id, amount: healed, ...(tag ? { tag } : {}) });
    this.applyOverhealShield(source, target, amount * woundMultiplier * (1 + itemMultiplier) * this.healingShieldMultiplier() - healed);
  }

  private applyOverhealShield(source: UnitRuntime, target: UnitRuntime, excess: number): void {
    if (!this.options.traits && !this.options.augments[target.team]?.length) return;
    if (excess <= 0) return;
    const augment = this.options.augments[target.team]
      .map((id) => this.dataset.augments[id])
      .find((entry) => entry?.mechanics?.kind === "celestialBlessing");
    if (!augment) return;
    const cap = Number(augment.mechanics?.healOverflowShieldCap ?? 200);
    const used = target.championState["celestial:shieldUsed"] ?? 0;
    const add = Math.min(Math.max(1e-9, cap - used), excess);
    if (add <= 1e-9) return;
    target.championState["celestial:shieldUsed"] = used + add;
    this.shield(source, target, add, 5);
  }

  private shield(source: UnitRuntime, target: UnitRuntime, amount: number, duration = 4): void {
    if (!isAlive(target) || amount <= 0) return;
    const multiplier = target.items.reduce((total, itemId) => total + (this.dataset.items[itemId]?.healingShieldingMultiplier ?? 0), 0);
    const shielded = amount * (1 + multiplier) * this.healingShieldMultiplier();
    addTimedShield(target, source.id, shielded, this.time + duration);
    target.championState.healingShieldReceived = (target.championState.healingShieldReceived ?? 0) + shielded;
    this.events.push({ k: "shield", t: this.time, src: source.id, tgt: target.id, amount: shielded, duration });
  }

  private processDeathQueue(): void {
    while (this.deathQueue.length > 0) {
      const death = this.deathQueue.shift();
      if (!death) continue;
      const target = this.unitById.get(death.targetId);
      if (!target) continue;
      for (const team of [0, 1] as const) {
        onAugmentUnitDeath(this.dataset, this.units, target, team, this.options.augments[team], this.options.level, this.traitState, {
          applyStatus: (statusTarget, effectType, sourceId, duration, value) =>
            this.applyStatus(statusTarget, effectType, sourceId, duration, value, "strongest-or-longest"),
          heal: (source, healTarget, amount, tag) => this.heal(source, healTarget, amount, tag),
          damage: (source, damageTarget, amount, damageType, tag) =>
            this.damage(source, damageTarget, amount, damageType, false, "passive", 0, new Set(), tag),
        });
      }
      for (const unit of this.units) {
        if (isAlive(unit) && unit.team !== target.team && unit.targetId === target.id) {
          this.scheduleMovementPhases(unit, "targetDeath", target.id);
        }
      }
      for (const itemId of target.items) {
        const pct = this.dataset.items[itemId]?.onDeathAllyShieldResistPercent;
        if (!pct) continue;
        for (const ally of this.units) {
          if (ally.team !== target.team || !isAlive(ally)) continue;
          this.shield(target, ally, (target.stats.armor + target.stats.magicResist) * pct, 5);
        }
      }
      const champion = this.championById.get(target.id);
      const effects = [
        ...(champion?.onDeath ?? []),
        ...target.items.flatMap((itemId) => this.dataset.items[itemId]?.onDeath ?? []),
      ];
      for (const effect of effects) {
        if (effect.kind === "revive") this.revive(target, effect.hpPercent ?? 0.5);
        else if (effect.kind === "summon") this.spawnSummon(target, effect.championId, effect.star ?? 1, effect.position);
        else this.applyEffect(target, effect);
      }
    }
  }

  private revive(target: UnitRuntime, hpPercent: number): void {
    target.hp = Math.max(1, target.stats.hp * Math.max(0, Math.min(1, hpPercent)));
    target.mana = target.stats.initialMana;
    target.shield = 0;
    target.shields = [];
    for (const status of target.statuses) if (status.statDeltas) this.revertStatusDeltas(target, status.statDeltas);
    target.statuses = [];
    target.deadAt = null;
    target.final = null;
    target.state = "IDLE";
    target.castRemaining = 0;
    target.attackCooldown = 0;
    for (const flag of Object.keys(target.cc) as CcFlag[]) target.cc[flag] = 0;
    this.events.push({ k: "revive", t: this.time, src: target.id, tgt: target.id });
    this.log("system", `${target.name} hồi sinh`);
  }

  private spawnSummon(
    source: UnitRuntime,
    championId: string | undefined,
    star: 1 | 2 | 3,
    position?: HexPosition,
    overrides: { hpFromSource?: number; damageAmp?: number; silent?: boolean; items?: string[] } = {},
  ): void {
    if (!championId) return;
    const champion = this.dataset.champions[championId];
    if (!champion) return;
    const hpMultiplier = [1, 1.8, 3.24][star - 1]!;
    const damage = typeof champion.damageByStar === "number"
      ? champion.damageByStar
      : (champion.damageByStar?.[star - 1] ?? champion.stats.damage);
    const stats = {
      ...champion.stats,
      hp: overrides.hpFromSource === undefined ? champion.stats.hp * hpMultiplier : source.stats.hp * overrides.hpFromSource,
      damage,
      abilityPower: champion.stats.abilityPower,
      manaRegen: champion.stats.manaRegen + (champion.manaRegenOverride ?? 0),
      ...(overrides.damageAmp === undefined ? {} : { damageAmp: overrides.damageAmp }),
    };
    const percent: Partial<CombatStats> = {};
    for (const itemId of overrides.items ?? []) {
      const item = this.dataset.items[itemId];
      if (!item) continue;
      applyModifier(stats, item.stats, percent);
      if (item.adaptiveRoleBonus) {
        const bonus = item.adaptiveRoleBonus;
        if (/Tank|Fighter/i.test(champion.role)) {
          stats.armor += bonus.tankFighter.armor;
          stats.magicResist += bonus.tankFighter.magicResist;
        } else {
          percent.damage = (percent.damage ?? 0) + bonus.other.damage;
          percent.abilityPower = (percent.abilityPower ?? 0) + bonus.other.abilityPower;
        }
      }
    }
    finalizeStats(stats, percent);
    const multipliers = applyItemStatMultipliers(stats, overrides.items ?? [], this.dataset);
    if (overrides.hpFromSource !== undefined) stats.hp = source.stats.hp * overrides.hpFromSource;
    let spawnPosition = position ? { ...position } : { ...source.position };
    // A summon cannot share a hex with anyone, including its source. Passing an
    // empty exceptId makes the source's own occupied tile count as blocked.
    if (this.isOccupied(spawnPosition, "")) {
      const free = [1, 2, 3, 7].flatMap((radius) => tilesInRadius(source.position, radius))
        .find((candidate) => !this.isOccupied(candidate, ""));
      if (!free) return;
      spawnPosition = free;
    }
    const traits = new Set(champion.traits);
    for (const itemId of overrides.items ?? []) {
      for (const trait of this.dataset.items[itemId]?.traits ?? []) traits.add(trait);
    }
    const id = `summon-${++this.summonSequence}`;
    const summon: UnitRuntime = {
      id,
      championId,
      name: champion.name,
      role: champion.role,
      team: source.team,
      star,
      position: spawnPosition,
      items: [...(overrides.items ?? [])],
      traits: [...traits],
      stats,
      baseDamage: damage,
      baseAttackSpeed: stats.attackSpeed,
      adMultiplier: multipliers.adMultiplier,
      apMultiplier: multipliers.apMultiplier,
      baseMagicResist: stats.magicResist,
      damageReductionSources: [],
      hp: stats.hp,
      mana: stats.initialMana,
      shield: 0,
      shields: [],
      gargoyleTargets: 0,
      guinsooStacks: 0,
      mrdShredAmount: 0,
      mrdShredUntil: 0,
      burnUntil: 0,
      burnSourceId: null,
      nextBurnAt: 0,
      woundUntil: 0,
      statuses: [],
      championState: {},
      abilityAttributes: champion.ability.attributes ?? {},
      ...(champion.ability.calcs ? { abilityCalcs: champion.ability.calcs } : {}),
      state: "IDLE",
      targetId: null,
      targetPosition: null,
      gotoPosition: null,
      path: [],
      pathDestination: null,
      attackCooldown: 0,
      attackCount: 0,
      cardAttacks: 0,
      moveCooldown: 0,
      castRemaining: 0,
      castStarted: false,
      cc: {
        stun: 0,
        root: 0,
        disarm: 0,
        silence: 0,
        untargetable: 0,
        invulnerable: 0,
        stealth: 0,
        unstoppable: 0,
        channel: 0,
        manaLock: 0,
      },
      deadAt: null,
      final: null,
      chaseCount: 0,
    };
    this.units.push(summon);
    this.unitById.set(id, summon);
    this.championById.set(id, champion);
    if (!overrides.silent) {
      this.events.push({ k: "summon", t: this.time, src: source.id, tgt: id });
      this.log("system", `${source.name} triệu hồi ${champion.name}`);
    }
  }

  private applyTraitCombatStart(): void {
    if (!this.options.traits) return;
    for (const effect of traitCombatStartEffects(this.dataset, this.units)) {
      if (effect.kind === "shield") {
        this.shield(effect.target, effect.target, effect.amount ?? 0, effect.duration);
      } else if (effect.effectType) {
        this.applyStatus(
          effect.target,
          effect.effectType,
          effect.target.id,
          effect.duration,
          effect.value ?? 1,
          "refresh",
          undefined,
          effect.statModifiers ? { statModifiers: effect.statModifiers } : undefined,
        );
      }
    }
  }

  private spawnStartingClones(): void {
    for (const unit of [...this.units]) {
      for (const traitName of unit.traits) {
        const spec = this.dataset.traits[traitName]?.startClones;
        if (!spec) continue;
        const count = spec.counts?.[unit.star - 1] ?? spec.count ?? 0;
        const items = (spec.copyItemCategories ?? []).length
          ? unit.items.filter((itemId) => {
            const category = this.dataset.items[itemId]?.category;
            return category !== undefined && spec.copyItemCategories!.includes(category);
          })
          : [];
        for (let index = 0; index < count; index += 1) {
          this.spawnSummon(unit, unit.championId, unit.star, undefined, {
            hpFromSource: spec.hpPercent,
            ...(spec.damageAmp === undefined ? {} : { damageAmp: spec.damageAmp }),
            ...(items.length ? { items: [...items] } : {}),
            silent: true,
          });
        }
      }
    }
  }

  private kill(target: UnitRuntime, source: UnitRuntime): void {
    this.interruptCast(target);
    target.hp = 0;
    target.deadAt = this.time;
    target.state = "DEAD";
    if (this.rules.movement.reservations) this.reservations.delete(key(target.position));
    target.final = this.unitTuple(target);
    this.events.push({ k: "death", t: this.time, src: source.id, tgt: target.id });
    this.deathQueue.push({ targetId: target.id, sourceId: source.id });
    this.log("death", `${target.name} đã chết`);
  }

  private isAbilityDashing(unit: UnitRuntime): boolean {
    const movement = this.movementAnimations.get(unit.id);
    return movement?.mode === "dash"
      && this.time < movement.startedAt + movement.duration - 1e-9;
  }

  private unitTuple(unit: UnitRuntime): UnitFrameTuple {
    const movement = this.movementAnimations.get(unit.id);
    let world = positionToWorld(unit.position);
    if (movement) {
      const progress = Math.max(0, Math.min(1, (this.time - movement.startedAt) / movement.duration));
      const from = positionToWorld(movement.from);
      const to = positionToWorld(movement.to);
      world = {
        x: from.x + (to.x - from.x) * progress,
        y: from.y + (to.y - from.y) * progress,
      };
    }
    const flags = (Object.keys(CC_BITS) as CcFlag[]).reduce((bits, flag) => bits + (unit.cc[flag] > 0 ? CC_BITS[flag] : 0), 0);
    return [
      world.x,
      world.y,
      Math.max(0, unit.hp),
      unit.stats.hp,
      unit.mana,
      unit.stats.mana,
      unit.shield,
      flags,
      UNIT_STATES.indexOf(unit.state),
      unit.targetId,
      unit.stats.damage,
      unit.stats.abilityPower,
      unit.stats.attackSpeed,
      unit.stats.armor,
      unit.stats.magicResist,
    ];
  }

  private captureFrame(): void {
    const unitFrames: FrameSnapshot["u"] = {};
    for (const unit of this.units) unitFrames[unit.id] = unit.deadAt === null ? this.unitTuple(unit) : null;
    const projectileFrames: FrameSnapshot["p"] = [];
    for (const projectile of this.activeProjectiles) {
      if (projectile.resolved || projectile.definition.t2 <= this.time + 1e-9) continue;
      const amount = Math.max(0, Math.min(1, (this.time - projectile.definition.t1) / (projectile.definition.t2 - projectile.definition.t1)));
      const x = projectile.definition.fromPos[0] + (projectile.definition.toPos[0] - projectile.definition.fromPos[0]) * amount;
      const y = projectile.definition.fromPos[1] + (projectile.definition.toPos[1] - projectile.definition.fromPos[1]) * amount;
      projectileFrames.push([projectile.definition.id, x, y]);
    }
    this.frames.push({ t: this.time, u: unitFrames, p: projectileFrames });
  }

  private log(cat: "combat" | "cast" | "death" | "system", message: string): void {
    this.logs.push({ t: this.time, cat, msg: message });
  }
}

export function simulateBattle(dataset: EngineDataset, input: BattleInput): BattleRecord {
  return new CombatEngine(dataset, input).run();
}
