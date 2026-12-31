import { abilityValue } from "../systems/damage.ts";
import { euclideanDistance, sameHex } from "../hex.ts";
import type { HexPosition, Team, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Normal movement covers one hex every 0.42s; Nunu slowly rolls at ~0.5 world
// units/s before any active cast.
const ROLLING_SPEED_FACTOR = 0.5 * 0.42;

interface NunuEngine {
  units?: readonly UnitRuntime[];
  damage?: (
    source: UnitRuntime,
    target: UnitRuntime,
    amount: number,
    damageType: "physical" | "magic" | "true",
    crit: boolean,
    tag: "attack" | "spell" | "ricochet" | "dot" | "passive",
    bounce?: number,
    hit?: ReadonlySet<string>,
    effectTag?: string,
  ) => void;
}

function perimeterRoute(team: Team): HexPosition[] {
  const route: HexPosition[] = [];
  if (team === 0) {
    for (let col = 6; col >= 0; col -= 1) route.push({ col, row: 0 });
    for (let row = 1; row <= 7; row += 1) route.push({ col: 0, row });
    for (let col = 1; col <= 6; col += 1) route.push({ col, row: 7 });
    for (let row = 6; row >= 1; row -= 1) route.push({ col: 6, row });
  } else {
    for (let col = 6; col >= 0; col -= 1) route.push({ col, row: 7 });
    for (let row = 6; row >= 0; row -= 1) route.push({ col: 0, row });
    for (let col = 1; col <= 6; col += 1) route.push({ col, row: 0 });
    for (let row = 1; row <= 6; row += 1) route.push({ col: 6, row });
  }
  return route;
}

// Nunu & Willump — passive Mana Regen and a slowly rolling disco ball that
// damages enemies it passes through. Each active cast adds SizeDamageIncrease
// (30%/30%/200%) to ball size/damage and MoveSpeed to rolling speed for the
// rest of combat; stacks are additive, matching the live behavior.
export const nunuBehavior: ChampionBehavior = {
  canBasicAttack: false,

  onCombatStart(unit) {
    unit.stats.manaRegen += abilityValue(unit, "ManaRegen", [10, 10, 40]);
    unit.championState.nunuActiveStacks = 0;
    unit.championState.nunuWaypoint = 0;
    unit.championState.nunuLastCol = unit.position.col;
    unit.championState.nunuLastRow = unit.position.row;
    unit.championState.nunuLastMovedAt = 0;
    unit.gotoPosition = null;
  },

  onCastStart(unit) {
    unit.championState.nunuActiveStacks = (unit.championState.nunuActiveStacks ?? 0) + 1;
  },

  movementSpeedMultiplier(unit) {
    const stacks = unit.championState.nunuActiveStacks ?? 0;
    const moveSpeed = abilityValue(unit, "MoveSpeed", [75, 75, 150]);
    return ROLLING_SPEED_FACTOR * (1 + stacks * (moveSpeed / 100));
  },

  onUpdate(unit, now) {
    const engine = (unit as unknown as { engineRef?: NunuEngine }).engineRef;
    const units = engine?.units ?? [];
    const route = perimeterRoute(unit.team);
    const occupied = (position: HexPosition) => units.some((other) =>
      other.id !== unit.id && other.deadAt === null && other.hp > 0 && sameHex(other.position, position));

    let waypoint = unit.championState.nunuWaypoint ?? 0;
    const atWaypoint = unit.gotoPosition !== null && sameHex(unit.position, unit.gotoPosition);
    if (atWaypoint) waypoint = (waypoint + 1) % route.length;
    if (unit.gotoPosition === null || atWaypoint || occupied(unit.gotoPosition)) {
      let attempts = 0;
      while (occupied(route[waypoint]!) && attempts < route.length) {
        waypoint = (waypoint + 1) % route.length;
        attempts += 1;
      }
      unit.championState.nunuWaypoint = waypoint;
      unit.gotoPosition = { ...route[waypoint]! };
    }
    const moved = unit.position.col !== unit.championState.nunuLastCol
      || unit.position.row !== unit.championState.nunuLastRow;
    if (moved) {
      unit.championState.nunuLastCol = unit.position.col;
      unit.championState.nunuLastRow = unit.position.row;
      unit.championState.nunuLastMovedAt = now;
    } else if (now - (unit.championState.nunuLastMovedAt ?? 0) > 3.5) {
      unit.championState.nunuWaypoint = (waypoint + 1) % route.length;
      unit.gotoPosition = { ...route[unit.championState.nunuWaypoint]! };
      unit.championState.nunuLastMovedAt = now;
    }

    const stacks = unit.championState.nunuActiveStacks ?? 0;
    const sizeIncrease = abilityValue(unit, "SizeDamageIncrease", [0.3, 0.3, 2]);
    const multiplier = 1 + stacks * sizeIncrease;
    const radius = 1 + stacks * sizeIncrease;
    const cooldown = abilityValue(unit, "DamageCooldown", 1);
    const baseDamage = abilityValue(unit, "Damage", [120, 180, 1500]);
    for (const target of units) {
      if (target.team === unit.team || target.deadAt !== null || target.hp <= 0) continue;
      if (target.cc.untargetable > 0 || target.cc.stealth > 0) continue;
      if (euclideanDistance(unit.position, target.position) > radius + 1e-6) continue;
      const hitKey = `nunuHitAt:${target.id}`;
      const lastHit = unit.championState[hitKey];
      if (lastHit !== undefined && now - lastHit < cooldown - 1e-9) continue;
      unit.championState[hitKey] = now;
      engine?.damage?.(unit, target, baseDamage * multiplier, "magic", false, "spell", 0, new Set(), "disco ball");
    }
  },
};
