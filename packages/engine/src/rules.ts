export interface GameRules {
  version: string;
  setId: string;
  patch: string;
  targeting: {
    reacquireAfterMove: boolean;
    reacquireWhenOutOfRange: boolean;
    rangeMargin: number;
    actualDistanceEpsilon: number;
    tankPriority: number;
    assassinPriority: number;
    adjacentTankRecheck: boolean;
    pathDistance: boolean;
    legacyPathTargeting: boolean;
  };
  movement: {
    baseInterval: number;
    reservations: boolean;
    meleePriority: boolean;
    moveContestByAttackSpeed: boolean;
  };
  attack: {
    windup: number;
    projectileSpeed: number;
    cooldownFrom: "start" | "release";
    manaOnCancelledAttack: "grant" | "deny";
    maxAttackSpeed: number;
  };
  mana: {
    overflow: "clamp" | "carry";
    resetOnCast: number;
    defaultDamageTakenRate: number;
    allowCastWithoutTarget: boolean;
    manaLockDuration: number;
    manaPerAttackByRole: Record<string, number>;
    manaPerDamageTaken: { preMitigation: number; postMitigation: number; cap: number };
  };
  damage: {
    roundTo: number;
    negativeResistance: "full-damage" | "increased-damage";
    critMultiplier: number;
  };
  overtime: {
    enabled: boolean;
    startAt: number;
    duration: number;
    movementBonus: number;
    damagePerSecond: number;
    attackSpeedPerSecond: number;
    healingShieldReductionPerSecond: number;
    healingShieldReductionCap: number;
    ccReductionPerSecond: number;
    ccReductionCap: number;
    ccImmuneAt: number;
  };
}

export interface OvertimeState {
  active: boolean;
  seconds: number;
  damageMultiplier: number;
  attackSpeedMultiplier: number;
  healingShieldMultiplier: number;
  ccDurationMultiplier: number;
  ccImmune: boolean;
  movementMultiplier: number;
}

export function getOvertimeState(time: number, rules: GameRules): OvertimeState {
  const overtime = rules.overtime;
  const active = overtime.enabled && time >= overtime.startAt;
  const seconds = active ? Math.min(overtime.duration, time - overtime.startAt) : 0;
  const wholeSeconds = Math.floor(seconds + 1e-9);
  return {
    active,
    seconds,
    damageMultiplier: Math.pow(overtime.damagePerSecond, wholeSeconds),
    attackSpeedMultiplier: Math.pow(overtime.attackSpeedPerSecond, wholeSeconds),
    healingShieldMultiplier: Math.max(1 - overtime.healingShieldReductionCap, 1 - wholeSeconds * overtime.healingShieldReductionPerSecond),
    ccDurationMultiplier: Math.max(1 - overtime.ccReductionCap, 1 - wholeSeconds * overtime.ccReductionPerSecond),
    ccImmune: seconds >= overtime.ccImmuneAt,
    movementMultiplier: active ? (500 + overtime.movementBonus) / 500 : 1,
  };
}

export const SET19_RULES: GameRules = {
  version: "19.1-pbe",
  setId: "TFTSet19",
  patch: "19.1",
  targeting: {
    reacquireAfterMove: true,
    reacquireWhenOutOfRange: true,
    rangeMargin: 0,
    actualDistanceEpsilon: 0.05,
    tankPriority: 2,
    assassinPriority: -1,
    adjacentTankRecheck: true,
    pathDistance: true,
    legacyPathTargeting: false,
  },
  movement: {
    baseInterval: 0.42,
    reservations: true,
    meleePriority: true,
    moveContestByAttackSpeed: true,
  },
  attack: {
    windup: 0.26666666666666666,
    projectileSpeed: 8.88888888888889,
    cooldownFrom: "start",
    manaOnCancelledAttack: "grant",
    maxAttackSpeed: 5.0,
  },
  mana: {
    overflow: "carry",
    resetOnCast: 0,
    defaultDamageTakenRate: 0.05,
    allowCastWithoutTarget: true,
    manaLockDuration: 1.0,
    manaPerAttackByRole: {
      Assassin: 10,
      Marksman: 10,
      Fighter: 10,
      Caster: 7,
      Mage: 7,
      Tank: 5,
      Frontline: 5,
    },
    manaPerDamageTaken: { preMitigation: 0.01, postMitigation: 0.03, cap: 42.5 },
  },
  damage: {
    roundTo: 5,
    negativeResistance: "full-damage",
    critMultiplier: 1.4,
  },
  overtime: {
    enabled: true,
    startAt: 30,
    duration: 15,
    movementBonus: 700,
    damagePerSecond: 1.1,
    attackSpeedPerSecond: 1.1,
    healingShieldReductionPerSecond: 0.1,
    healingShieldReductionCap: 0.7,
    ccReductionPerSecond: 0.1,
    ccReductionCap: 0.7,
    ccImmuneAt: 8,
  },
};

export function resolveRules(rules?: GameRules): GameRules {
  if (!rules) return structuredClone(SET19_RULES);
  return {
    ...structuredClone(SET19_RULES),
    ...rules,
    targeting: { ...SET19_RULES.targeting, ...rules.targeting },
    movement: { ...SET19_RULES.movement, ...rules.movement },
    attack: { ...SET19_RULES.attack, ...rules.attack },
    mana: { ...SET19_RULES.mana, ...rules.mana },
    damage: { ...SET19_RULES.damage, ...rules.damage },
    overtime: { ...SET19_RULES.overtime, ...rules.overtime },
  };
}