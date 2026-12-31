export type Team = 0 | 1;
export type StarLevel = 1 | 2 | 3;
export type DamageType = "physical" | "magic" | "true";
export type TargetPolicy = "path" | "hex-euclid" | "euclidean" | "hex-order";
export type UnitState =
  | "IDLE"
  | "MOVING"
  | "DASH"
  | "ATTACKING"
  | "CASTING"
  | "STUNNED"
  | "ROOTED"
  | "BLOCKED"
  | "DEAD";

export type StarScalar = number | readonly [number, number, number];

export interface AbilityCalcTerm {
  op?: "add" | "multiply" | "divide" | "override";
  type: "flat" | "scaled" | "runtime";
  scaling?: string;
  coefficient?: readonly number[] | null;
  values?: readonly number[] | null;
}

export interface AbilityCalc {
  terms?: AbilityCalcTerm[];
  values?: readonly number[] | null;
}

export interface HexPosition {
  col: number;
  row: number;
}

export interface CombatStats {
  hp: number;
  damage: number;
  attackSpeed: number;
  armor: number;
  magicResist: number;
  range: number;
  critChance: number;
  critMultiplier: number;
  initialMana: number;
  mana: number;
  abilityPower: number;
  manaRegen: number;
  damageAmp?: number;
  damageReduction?: number;
  vulnerable?: number;
  omnivamp?: number;
  dodgeChance?: number;
}

export type StatModifier = Partial<CombatStats> & { traits?: string[]; percent?: Partial<CombatStats> };

export interface ZoneSlashVisual {
  size?: number;
  duration?: number;
  color?: string;
}

export interface AbilityEffect {
  kind: "damage" | "damageOverTime" | "healOverTime" | "heal" | "shield" | "status" | "removeStatus" | "stun" | "root" | "silence" | "disarm" | "untargetable" | "dash" | "attackSpeed" | "maxHealth" | "missiles" | "summon" | "revive" | "zone" | "visual";
  amount?: StarScalar | StatScaling;
  amountCalc?: string;
  amountMode?: "perTick" | "total";
  // Secondary damage for targets outside the top `primaryTargetCount` health pool.
  secondaryAmount?: StarScalar | StatScaling;
  secondaryAmountCalc?: string;
  primaryTargetCount?: number;
  zoneDamagePerSecond?: StarScalar | StatScaling;
  zoneDamagePerSecondCalc?: string;
  duration?: StarScalar;
  delay?: number;
  repeatInterval?: number;
  damageType?: DamageType;
  targets?: "self" | "current" | "lowestHp" | "lowestHpEnemies" | "highestHpEnemies" | "nearestEnemies" | "nearestToCurrent" | "farthestEnemy" | "furthestEnemies" | "adjacentEnemies" | "nearestAllies" | "lowestHpAlly" | "lowestHpDamagedAlly" | "adjacentAllies" | "allEnemies" | "allAllies" | "allAlliesExceptSelf" | "line" | "bestLine";
  radius?: number;
  lineLength?: number;
  // Locks the effect to a specific target chosen when the cast starts (e.g. Tristana bombs).
  targetId?: string;
  // Applies only to targets that currently carry this status (e.g. Lee Sin's marked punch).
  requiresStatus?: string;
  // Applies only to targets that do not carry this status (e.g. marking an unmarked target).
  unlessStatus?: string;
  // Consumes this status from hit targets (e.g. Lee Sin's punch core).
  consumesStatus?: string;
  tickInterval?: number;
  splitAmongTargets?: boolean;
  effectTag?: string;
  statusName?: string;
  statusValue?: number;
  statusActionLockDuration?: number;
  // Stat changes granted while this status is active; removed/reverted when it expires.
  // An array supplies per-star values.
  statusModifiers?: StatModifier | StatModifier[];
  // Stack repeated applications of the same status instead of refreshing it.
  stackStatus?: boolean;
  armorPenetration?: number;
  magicResistPenetration?: number;
  falloffPerHex?: number;
  falloffPerTarget?: number;
  minimumFalloff?: number;
  canCrit?: boolean;
  healPercentDamage?: number;
  includeCenter?: boolean;
  excludeHighestHpCount?: number;
  includeHighestHpCount?: number;
  count?: number;
  repeat?: number;
  // Separate simultaneous instances of a damage-over-time effect (e.g. Renata's 2 Toxin stacks).
  stacks?: number;
  center?: "source" | "target";
  primaryShare?: number;
  repeatDamageMultiplier?: number;
  // Data-driven stacking amp: every `ampStacksPer` stacks of `ampStackKey`
  // (defaults to effectTag) adds `ampPerStacks` more damage (additive).
  ampPerStacks?: number;
  ampStacksPer?: number;
  ampStackKey?: string;
  displayName?: string;
  emitHitEvent?: boolean;
  visuals?: AbilityVisualEffect[];
  secondaryVisuals?: AbilityVisualEffect[];
  lineVisuals?: AbilityVisualEffect[];
  zoneVisuals?: {
    throw?: ZoneSlashVisual;
    tick?: ZoneSlashVisual;
    jump?: ZoneSlashVisual;
  };
  championId?: string;
  star?: StarLevel;
  hpPercent?: number;
  position?: HexPosition;
}

export interface AbilityMovementPhase {
  trigger: "castStart" | "castComplete" | "attack" | "damageTaken" | "targetDeath";
  delay?: number;
  targetSelector?: AbilityEffect["targets"] | "eventTarget";
  targetCount?: number;
  targetRadius?: number;
  mover?: "source" | "target";
  mode: "dash" | "blink";
  destination: "adjacentToTarget" | "behindTarget" | "towardTarget" | "towardTargetColumn" | "awayFromTarget" | "castOrigin" | "longestEnemyLine" | "nearestGroup";
  speed?: number;
  duration?: number;
  maxDistance?: number;
  skipIfTargetWithin?: number;
  oncePerBattle?: boolean;
  cooldown?: number;
  cooldownGroup?: string;
  requiresStatus?: string;
  onArrival?: AbilityEffect[];
  onContact?: AbilityEffect[];
}

export interface StatScaling {
  ad?: number;
  ap?: number;
  maxHealth?: number;
  armor?: number;
  magicResist?: number;
}

export interface AbilityDefinition {
  name: string;
  description: string;
  // Raw MetaTFT curve/attribute rows preserved so champion hooks can read
  // patch-sensitive numbers without hard-coding them.
  attributes?: Record<string, readonly number[]>;
  calcs?: Record<string, AbilityCalc>;
  castTime: number;
  canCast?: boolean;
  // Some champions cast on a fixed cooldown instead of mana (Smeech: "every 4 seconds, cast").
  castInterval?: number;
  sampleCoverage?: "first-cast-observed";
  castStartEffects?: AbilityEffect[];
  movementPhases?: AbilityMovementPhase[];
  impactDelay?: number;
  effects: AbilityEffect[];
  status?: "implemented" | "partial" | "unsupported";
}

export interface ChampionDefinition {
  id: string;
  name: string;
  cost: 1 | 2 | 3 | 4 | 5 | 7;
  traits: string[];
  role: string;
  stats: CombatStats;
  damageByStar?: StarScalar;
  attackMana?: number;
  damageTakenManaRate?: number;
  manaRegenOverride?: number;
  projectileBehavior?: "homing" | "line" | "fixed-target";
  ability: AbilityDefinition;
  onDeath?: AbilityEffect[];
  variants?: Record<string, Partial<ChampionDefinition>>;
  maxChaseCycles?: number;
}

export interface TraitLevel {
  modifiers?: StatModifier;
  memberModifiers?: StatModifier;
  effects?: AbilityEffect[];
}

export interface TraitMechanics {
  kind: string;
  tiers?: number[] | number[][];
  [key: string]: unknown;
}

export interface TraitDefinition {
  id: string;
  name: string;
  description: string;
  breakpoints: number[];
  levels: Record<number, TraitLevel>;
  unique?: boolean;
  // Traits that place permanent clones of the holder on the board at combat start (Boy Band).
  startClones?: {
    count?: number;
    counts?: readonly number[];
    hpPercent: number;
    damageAmp?: number;
    copyItemCategories?: readonly ItemCategory[];
  };
  countMode?: "units" | "stars" | "activeTraits";
  status?: "implemented" | "partial" | "unsupported";
  mechanics?: TraitMechanics;
}

export type ItemCategory = "component" | "core" | "radiant" | "artifact" | "emblem";

export interface ItemTrigger {
  type: "burnOnDamage" | "lowHealth" | "periodicHeal" | "periodicBurn" | "thorns" | "precision" | "tankDamageAmp" | "critAmpStack";
  interval?: number;
  cooldown?: number;
  hpRatio?: number;
  oncePerCombat?: boolean;
  duration?: number;
  radius?: number;
  percentMaxHealth?: number;
  woundPercent?: number;
  shieldPercentMaxHealth?: number;
  shieldDuration?: number;
  mana?: number;
  healMissingPercent?: number;
  missingHealthPercent?: number;
  cleanse?: boolean;
  untargetableDuration?: number;
  invulnerableDuration?: number;
  omnivamp?: number;
  damage?: number;
  amount?: number;
  maxStacks?: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  composition?: string[];
  slots?: number;
  stats?: StatModifier;
  adMultiplier?: number;
  apMultiplier?: number;
  traits?: string[];
  unique?: boolean;
  manaPerAttack?: number;
  attackSpeedPerSecondPercent?: number;
  shieldPercent?: number;
  shieldDuration?: number;
  healingShieldingMultiplier?: number;
  armorPerTargetingEnemy?: number;
  magicResistPerTargetingEnemy?: number;
  attackDamageReduction?: number;
  manaGainMultiplier?: number;
  ccImmuneDuration?: number;
  adaptiveRoleBonus?: { tankFighter: { armor: number; magicResist: number }; other: { damage: number; abilityPower: number } };
  shredAura?: boolean;
  sunderAura?: boolean;
  auraRadius?: number;
  timedResistBuff?: { armor: number; magicResist: number; duration: number };
  enemyCastDamageManaPercent?: number;
  executeThreshold?: number;
  stunImmune?: boolean;
  attackStunDuration?: number;
  attackSpeedCap?: number;
  firstCastMana?: { total: number; duration: number };
  attackMaxHealthPercentDamage?: number;
  missingHealthAttackSpeedScale?: number;
  isolatedBonus?: { hp: number; damagePercent: number; abilityPowerPercent: number };
  periodicAllyShieldResistPercent?: number;
  periodicAllyShieldInterval?: number;
  periodicAllyShieldDuration?: number;
  onDeathAllyShieldResistPercent?: number;
  everyNthAttackMagic?: { every: number; flat: number; apPercent: number; targets: number };
  attackCleave?: { maxHealthPercent: number; damagePercent: number };
  flickerblades?: { attackSpeedPercent: number; every: number; adapPercent: number };
  distanceDamageAmp?: { minDistance: number; amp: number };
  mogulsMail?: { maxStacks: number; armor: number; magicResist: number; hp: number };
  krakenStacks?: { maxStacks: number; damagePerStackPercent: number; bonusAttackSpeedPercent: number };
  titanResolve?: { maxStacks: number; adapPerStackPercent: number; maxHealthMultiplier: number };
  aura?: { radius: number; sameRow?: boolean; includeHolder?: boolean; modifier: StatModifier };
  abilityPowerPercentPerInterval?: number;
  abilityPowerInterval?: number;
  healLowestAllyPercentDamage?: number;
  manaPerAttackCritBonus?: number;
  durabilityThreshold?: { hpRatio: number; low: number; high: number };
  handOfJusticeBonus?: { damage: number; abilityPower: number; omnivamp: number };
  shredPercent?: number;
  shredDuration?: number;
  sunderPercent?: number;
  sunderDuration?: number;
  magicResistShredPerHit?: number;
  magicResistShredManaGain?: number;
  magicResistShredDotCooldown?: number;
  onDeath?: AbilityEffect[];
  triggers?: ItemTrigger[];
  status?: "implemented" | "partial" | "not-simulated";
}

export interface AugmentDefinition {
  id: string;
  name: string;
  tier: "Silver" | "Gold" | "Prismatic";
  description: string;
  modifiers?: StatModifier;
  mechanics?: TraitMechanics;
  status: "implemented" | "partial" | "empty";
}

export interface EngineDataset {
  set: string;
  version: string;
  source: string;
  champions: Record<string, ChampionDefinition>;
  traits: Record<string, TraitDefinition>;
  items: Record<string, ItemDefinition>;
  augments: Record<string, AugmentDefinition>;
}

export interface UnitSetup {
  id?: string;
  championId: string;
  team: Team;
  position: HexPosition;
  star?: StarLevel;
  items?: string[];
  variant?: string;
  target?: HexPosition;
  goto?: HexPosition;
}

export interface SimulationOptions {
  seed: number;
  traits: boolean;
  critAvg: boolean;
  targeting: TargetPolicy;
  hype: number;
  level: number;
  collab: string[];
  augments: [string[], string[]];
  tickInterval?: number;
  maxTime?: number;
}

export interface BattleInput {
  setup: UnitSetup[];
  options: SimulationOptions;
  rules?: import("./rules.ts").GameRules;
}

export type CcFlag =
  | "stun"
  | "root"
  | "disarm"
  | "silence"
  | "untargetable"
  | "invulnerable"
  | "stealth"
  | "unstoppable"
  | "channel"
  | "manaLock";

export interface ActiveStatus {
  id: string;
  sourceId: string | null;
  targetId: string;
  effectType: string;
  startedAt: number;
  expiresAt: number;
  stacks: number;
  params: Record<string, number | string | boolean>;
  // Internal runtime bookkeeping for statusModifiers; never serialized.
  statModifiers?: StatModifier;
  statDeltas?: Partial<CombatStats>;
}

export interface ActiveShield {
  id: string;
  sourceId: string;
  remaining: number;
  expiresAt: number;
}

export interface UnitRuntime {
  id: string;
  championId: string;
  name: string;
  role: string;
  team: Team;
  star: StarLevel;
  position: HexPosition;
  previousPosition?: HexPosition;
  items: string[];
  traits: string[];
  stats: CombatStats;
  baseAttackSpeed: number;
  baseMagicResist: number;
  baseDamage?: number;
  adMultiplier?: number;
  apMultiplier?: number;
  damageReductionSources: number[];
  hp: number;
  mana: number;
  shield: number;
  shields: ActiveShield[];
  gargoyleTargets: number;
  guinsooStacks: number;
  mrdShredAmount: number;
  mrdShredUntil: number;
  burnUntil: number;
  burnSourceId: string | null;
  nextBurnAt: number;
  woundUntil: number;
  statuses: ActiveStatus[];
  championState: Record<string, number>;
  abilityAttributes?: Record<string, readonly number[]>;
  abilityCalcs?: Record<string, AbilityCalc>;
  state: UnitState;
  targetId: string | null;
  targetPosition: HexPosition | null;
  gotoPosition: HexPosition | null;
  path: HexPosition[];
  pathDestination: HexPosition | null;
  attackCooldown: number;
  attackCount: number;
  cardAttacks: number;
  moveCooldown: number;
  castRemaining: number;
  castStarted: boolean;
  cc: Record<CcFlag, number>;
  deadAt: number | null;
  final: UnitFrameTuple | null;
  chaseCount: number;
  partnerId?: string;
}

export type UnitFrameTuple = [
  x: number,
  y: number,
  hp: number,
  maxHp: number,
  mana: number,
  maxMana: number,
  shield: number,
  flags: number,
  state: number,
  target: string | null,
  ad: number,
  ap: number,
  as: number,
  armor: number,
  mr: number,
];

export interface RecordedUnit {
  id: string;
  championId: string;
  name: string;
  label: string;
  team: Team;
  star: StarLevel;
  items: string[];
  traits: string[];
  summon: boolean;
  deadAt: number | null;
  final: UnitFrameTuple | null;
}

export interface RecordedProjectile {
  id: string;
  src: string;
  from: string;
  kind: "attack" | "spell";
  behavior: "homing" | "line" | "fixed-target";
  color: string;
  size: number;
  t1: number;
  t2: number;
  fromPos: [number, number];
  toPos: [number, number];
}

export interface BattleEvent {
  k: "attack" | "attackRelease" | "projectileLaunch" | "projectileImpact" | "castStart" | "cast" | "dmg" | "heal" | "shield" | "death" | "cc" | "dodge" | "revive" | "summon" | "statusApplied" | "statusRemoved" | "targetChanged" | "movement" | "battleEnd";
  t: number;
  src?: string;
  tgt?: string;
  amount?: number;
  rawDamage?: number;
  actualHpDamage?: number;
  effectTag?: string;
  emitHitEvent?: boolean;
  killed?: boolean;
  absorbed?: number;
  damageType?: DamageType;
  crit?: boolean;
  abilityDamage?: boolean;
  ability?: string;
  name?: string;
  cc?: CcFlag;
  duration?: number;
  tag?: string;
  mode?: "dash" | "blink";
  from?: HexPosition;
  to?: HexPosition;
}

export interface FrameSnapshot {
  t: number;
  u: Record<string, UnitFrameTuple | null>;
  p: Array<[projectileId: string, x: number, y: number]>;
}

export interface BattleLog {
  t: number;
  cat: "combat" | "cast" | "death" | "system";
  msg: string;
}

export interface VisualEffectPoint {
  x: number;
  y: number;
}

export interface VisualEffectDescriptor {
  kind: string;
  color: string;
  radius?: number;
  ttl?: number | null;
  center?: VisualEffectPoint;
  tiles?: HexPosition[];
  alpha?: number;
  hold?: boolean;
  unit?: string | number;
  text?: string;
  at?: VisualEffectPoint;
  from?: VisualEffectPoint;
  to?: VisualEffectPoint;
  size?: number;
  orbs?: number;
  origin?: VisualEffectPoint;
  dir?: number;
  half?: number;
  range?: number;
  width?: number;
  a?: string | number;
  b?: string | number;
  style?: string;
  count?: number;
  rps?: number;
  blades?: number;
  tick?: number;
  [key: string]: unknown;
}

export type AbilityVisualKind =
  | "aura"
  | "beam"
  | "burst"
  | "circle"
  | "cone"
  | "hexes"
  | "line"
  | "rain"
  | "slash"
  | "spin"
  | "text"
  | "tether"
  | "transform";

export type AbilityVisualEffect = Omit<VisualEffectDescriptor, "kind"> & {
  kind: AbilityVisualKind;
  color: string;
  duration: number;
  anchor?: "source" | "target" | "midpoint";
};

export interface VisualEffect extends VisualEffectDescriptor {
  id: string;
  src: string;
  tgt?: string;
  t: number;
  duration: number;
}

export interface BattleRecord {
  version: 1;
  dataset: { set: string; version: string; source: string };
  seed: number;
  dt: number;
  end: number;
  winner: Team | -1;
  units: Record<string, RecordedUnit>;
  frames: FrameSnapshot[];
  proj: Record<string, RecordedProjectile>;
  ev: BattleEvent[];
  fx: VisualEffect[];
  log: BattleLog[];
  warnings: string[];
}

export interface ReplayUnit {
  id: string;
  x: number;
  y: number;
  state: UnitFrameTuple;
}

export interface ReplaySnapshot {
  time: number;
  frameIndex: number;
  units: Record<string, ReplayUnit>;
  projectiles: Array<{ id: string; x: number; y: number }>;
}
