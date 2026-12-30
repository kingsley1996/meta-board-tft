import type { CcFlag, UnitState } from "./types.ts";

export const DEFAULT_TICK = 1 / 30;
export const DEFAULT_MAX_TIME = 45;
export const ATTACK_MANA_GAIN = 10;
export const DAMAGE_TAKEN_MANA_RATE = 0.05;
export const ATTACK_WINDUP = 0.26666666666666666;
export const PROJECTILE_SPEED = 8.88888888888889;
export const BASE_MOVE_INTERVAL = 0.42;
export const BASE_CAST_MANA_RESET = 0;

export const CC_BITS: Record<CcFlag, number> = {
  stun: 1,
  root: 2,
  disarm: 4,
  silence: 8,
  untargetable: 16,
  invulnerable: 32,
  stealth: 64,
  unstoppable: 128,
  channel: 256,
  manaLock: 512,
};

export const UNIT_STATES: readonly UnitState[] = [
  "IDLE",
  "MOVING",
  "DASH",
  "ATTACKING",
  "CASTING",
  "STUNNED",
  "ROOTED",
  "BLOCKED",
  "DEAD",
];

export const FRAME_INDEX = {
  x: 0,
  y: 1,
  hp: 2,
  maxHp: 3,
  mana: 4,
  maxMana: 5,
  shield: 6,
  flags: 7,
  state: 8,
  target: 9,
  ad: 10,
  ap: 11,
  as: 12,
  armor: 13,
  mr: 14,
} as const;
