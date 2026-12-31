import type { AbilityEffect, AbilityVisualEffect, StatModifier, UnitRuntime } from "../types.ts";

export type PassiveFxTrigger = "combatStart" | "attackProc" | "attackHit" | "passiveTick" | "lethal";
export type PassiveFxEmit = (visual: AbilityVisualEffect, at?: UnitRuntime) => void;

export interface BasicAttack {
  amount: number;
  damageType: "physical" | "magic";
  canCrit?: boolean;
  effectTag?: string;
  // Sample records flag attack-driven passive damage such as Gnar's rock or Yunara's orb as ability damage.
  abilityDamage?: boolean;
  // Set when this attack is a passive proc that should also emit passive fx (e.g. Gnar's 3rd hit, Jhin's 4th).
  procFx?: boolean;
}

export interface ChampionAttackHit {
  bonusDamage?: BasicAttack;
  additionalDamage?: BasicAttack[];
  damageOverTime?: {
    amount: number;
    duration: number;
    tickInterval: number;
    damageType: "physical" | "magic" | "true";
    effectTag: string;
    statusName: string;
  };
  healAmount?: number;
  status?: {
    name: string;
    duration: number;
  };
}

export interface ChampionPassiveDamage {
  target: UnitRuntime;
  amount: number;
  damageType: "physical" | "magic" | "true";
  damageTag?: "passive" | "spell";
  effectTag?: string;
}

export interface ChampionPassiveShield {
  target: UnitRuntime;
  amount: number;
  duration: number;
}

export interface ChampionLethalPassive {
  recoveryDuration: number;
  attackSpeedMultiplier: number;
  healthDrainPercent: number;
  recoveryStatusName: string;
  statusName: string;
}

export interface ChampionStatusOptions {
  actionLockDuration?: number;
  statModifiers?: StatModifier;
}

export type ChampionStatusApplier = (
  target: UnitRuntime,
  effectType: string,
  sourceId: string | null,
  duration: number | null,
  value: number,
  options?: ChampionStatusOptions,
) => void;

export interface ChampionAreaDamage {
  target: UnitRuntime;
  amount: number;
  damageType: "physical" | "magic" | "true";
  effectTag?: string;
  canCrit?: boolean;
  abilityDamage?: boolean;
}

export interface ChampionUpdateApi {
  units: readonly UnitRuntime[];
  applyStatus: ChampionStatusApplier;
}

export interface ChampionBehavior {
  canBasicAttack?: boolean;
  // Multiplier on normal movement speed while this champion uses gotoPosition patrols.
  movementSpeedMultiplier?(unit: UnitRuntime): number;
  onCombatStart?(unit: UnitRuntime): void;
  ccImmune?: boolean;
  canCast?(unit: UnitRuntime): boolean;
  modifyBasicAttack?(unit: UnitRuntime, attack: BasicAttack): BasicAttack;
  onBasicAttackHit?(unit: UnitRuntime, target: UnitRuntime, effectTag?: string): ChampionAttackHit | undefined;
  // Extra area damage applied after a basic attack resolves (e.g. Mordekaiser's slam circle).
  onBasicAttackArea?(unit: UnitRuntime, target: UnitRuntime, units: readonly UnitRuntime[], attackAmount?: number): ChampionAreaDamage[];
  // Adjust a missile's damage before it is applied (e.g. Mel's Blues stack amp).
  modifyMissileDamage?(source: UnitRuntime, target: UnitRuntime, effect: AbilityEffect, amount: number): number;
  onCastStart?(unit: UnitRuntime, target: UnitRuntime | undefined, applyStatus: ChampionStatusApplier): void;
  onCastImpact?(unit: UnitRuntime, target: UnitRuntime | undefined, applyStatus: ChampionStatusApplier): void;
  onCastComplete?(unit: UnitRuntime, applyStatus: ChampionStatusApplier): void;
  // Emit visual-only passive fx (no gameplay effect) on triggers that have no cast, e.g. Gnar/Jhin procs,
  // Kennen's permanent aura + per-tick beam, Olaf's lethal transform.
  onPassiveFx?(unit: UnitRuntime, trigger: PassiveFxTrigger, target: UnitRuntime | undefined, units: readonly UnitRuntime[], emit: PassiveFxEmit): void;
  abilityEffectsForCast?(unit: UnitRuntime): AbilityEffect[];
  castStartEffectsForCast?(unit: UnitRuntime): AbilityEffect[];
  passiveTickInterval?: number;
  passiveTickOffset?: number;
  onPassiveTick?(unit: UnitRuntime, units: readonly UnitRuntime[]): ChampionPassiveDamage[];
  passiveManaPerTick?(unit: UnitRuntime): number;
  onPassiveShieldTick?(unit: UnitRuntime, units: readonly UnitRuntime[]): ChampionPassiveShield[];
  flatDamageReduction?(unit: UnitRuntime): number;
  onLethalDamage?(unit: UnitRuntime): ChampionLethalPassive | undefined;
  onTeamAllyDamage?(
    leader: UnitRuntime,
    source: UnitRuntime,
    target: UnitRuntime,
    teammates: readonly UnitRuntime[],
    applyStatus: ChampionStatusApplier,
    now: number,
  ): void;
  onFirstTargetAcquired?(unit: UnitRuntime, target: UnitRuntime, applyStatus: ChampionStatusApplier): void;
  onDamageTaken?(unit: UnitRuntime, source: UnitRuntime, damage: number, isAbility: boolean, now?: number): void;
  onKill?(unit: UnitRuntime, victim: UnitRuntime): AbilityEffect[] | void;
  executeThreshold?(unit: UnitRuntime): number;
  damageAmp?(unit: UnitRuntime, target: UnitRuntime): number;
  postDamage?(unit: UnitRuntime, target: UnitRuntime, healthDamage: number, tag: string): void;
  onCrit?(unit: UnitRuntime, target: UnitRuntime, applyStatus: ChampionStatusApplier): void;
  onUpdate?(unit: UnitRuntime, now: number, api?: ChampionUpdateApi): void;
}
