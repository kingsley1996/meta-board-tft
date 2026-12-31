import { distance, euclideanDistance, key, neighbors, sameHex, tileNumber, tilesInRadius } from "../hex.ts";
import type { GameRules } from "../rules.ts";
import type { HexPosition, TargetPolicy, UnitRuntime } from "../types.ts";

export function isAlive(unit: UnitRuntime): boolean {
  return unit.deadAt === null && unit.hp > 0;
}

export function isTargetable(unit: UnitRuntime): boolean {
  return isAlive(unit) && unit.cc.untargetable <= 0 && unit.cc.stealth <= 0;
}

export function effectiveRange(unit: UnitRuntime): number {
  return unit.stats.range + (unit.stats.range > 1 ? 1 : 0);
}

export function targetingPriority(unit: UnitRuntime, rules: GameRules["targeting"]): number {
  if (/Tank/i.test(unit.role)) return rules.tankPriority;
  if (/Assassin/i.test(unit.role)) return rules.assassinPriority;
  return 0;
}

type MovementContext = { blocked: Set<string>; distances: Map<string, number> };

function movementContext(attacker: UnitRuntime, units: readonly UnitRuntime[]): MovementContext {
  const blocked = new Set(units.filter((unit) => unit.id !== attacker.id && isAlive(unit)).map((unit) => key(unit.position)));
  const distances = new Map<string, number>([[key(attacker.position), 0]]);
  const queue: HexPosition[] = [attacker.position];
  for (let head = 0; head < queue.length; head += 1) {
    const position = queue[head]!;
    const step = distances.get(key(position))! + 1;
    for (const next of neighbors(position)) {
      const nextKey = key(next);
      if (blocked.has(nextKey) || distances.has(nextKey)) continue;
      distances.set(nextKey, step);
      queue.push(next);
    }
  }
  return { blocked, distances };
}

function movementStepsWithContext(attacker: UnitRuntime, target: UnitRuntime, context: MovementContext): number {
  const range = effectiveRange(attacker);
  if (distance(attacker.position, target.position) <= range) return 0;
  let best = Number.POSITIVE_INFINITY;
  for (const position of tilesInRadius(target.position, range)) {
    const positionKey = key(position);
    if (positionKey === key(target.position) || context.blocked.has(positionKey)) continue;
    const steps = context.distances.get(positionKey);
    if (steps !== undefined && steps < best) best = steps;
  }
  return best;
}

export function movementStepsToAttack(attacker: UnitRuntime, target: UnitRuntime, units: readonly UnitRuntime[]): number {
  if (distance(attacker.position, target.position) <= effectiveRange(attacker)) return 0;
  return movementStepsWithContext(attacker, target, movementContext(attacker, units));
}

function actualDistance(a: UnitRuntime, b: UnitRuntime): number {
  return euclideanDistance(a.position, b.position);
}

function threatScore(target: UnitRuntime): number {
  const role = target.role || "";
  if (/Tank/i.test(role)) return 0;
  if (/Assassin/i.test(role)) return 1;
  if (/Marksman|Caster/i.test(role)) return 2;
  if (/Fighter|Specialist/i.test(role)) return 0;
  return 0;
}

function backlineScore(attacker: UnitRuntime, target: UnitRuntime): number {
  return attacker.team === 0 ? target.position.row : -target.position.row;
}

function compareTargets(
  a: UnitRuntime,
  b: UnitRuntime,
  attacker: UnitRuntime,
  units: readonly UnitRuntime[],
  policy: TargetPolicy,
  rules: GameRules["targeting"],
  previousTargetId?: string | null,
  pathOf?: (target: UnitRuntime) => number,
): number {
  const hexA = distance(attacker.position, a.position);
  const hexB = distance(attacker.position, b.position);
  const actualA = actualDistance(attacker, a);
  const actualB = actualDistance(attacker, b);
  const pathA = rules.pathDistance ? (pathOf ? pathOf(a) : movementStepsToAttack(attacker, a, units)) : hexA;
  const pathB = rules.pathDistance ? (pathOf ? pathOf(b) : movementStepsToAttack(attacker, b, units)) : hexB;

  if (policy === "euclidean") {
    if (Math.abs(actualA - actualB) >= rules.actualDistanceEpsilon) return actualA - actualB;
  } else if (policy === "hex-order") {
    if (hexA !== hexB) return hexA - hexB;
    const tileA = tileNumber(a.position.col, a.position.row);
    const tileB = tileNumber(b.position.col, b.position.row);
    if (tileA !== tileB) return tileA - tileB;
  } else {
    if (pathA !== pathB) return pathA - pathB;
    if (hexA !== hexB) return hexA - hexB;
  }

  if (Math.abs(actualA - actualB) >= rules.actualDistanceEpsilon) return actualA - actualB;
  const priorityA = targetingPriority(a, rules);
  const priorityB = targetingPriority(b, rules);
  if (priorityA !== priorityB) return priorityB - priorityA;

  const threatA = threatScore(a);
  const threatB = threatScore(b);
  if (threatA !== threatB) return threatB - threatA;

  const backA = backlineScore(attacker, a);
  const backB = backlineScore(attacker, b);
  if (backA !== backB) return backB - backA;

  if (a.id === previousTargetId && b.id !== previousTargetId) return -1;
  if (b.id === previousTargetId && a.id !== previousTargetId) return 1;
  return a.id.localeCompare(b.id);
}

export function selectTarget(
  units: readonly UnitRuntime[],
  attacker: UnitRuntime,
  policy: TargetPolicy,
  currentTargetId?: string | null,
  rules: GameRules["targeting"] = {
    reacquireAfterMove: false,
    reacquireWhenOutOfRange: false,
    rangeMargin: 0,
    actualDistanceEpsilon: 0.05,
    tankPriority: 2,
    assassinPriority: -1,
    adjacentTankRecheck: false,
    pathDistance: true,
    legacyPathTargeting: false,
  },
): UnitRuntime | null {
  const current = currentTargetId ? units.find((unit) => unit.id === currentTargetId) : undefined;
  const trueRange = effectiveRange(attacker);

  if (current && current.team !== attacker.team && isTargetable(current)) {
    const inTrueRange = distance(attacker.position, current.position) <= trueRange;
    if (inTrueRange) {
      return current;
    }
    if (rules.reacquireWhenOutOfRange) {
    } else {
      return current;
    }
  }

  const candidates = units.filter((unit) => unit.team !== attacker.team && isTargetable(unit));
  if (candidates.length === 0) return null;

  const useLegacyPath = policy === "path" && (rules.pathDistance || rules.legacyPathTargeting);
  const range = effectiveRange(attacker);
  const inRange = candidates.filter((c) => distance(attacker.position, c.position) <= range);
  let pathContext: MovementContext | undefined;
  const pathCache = new Map<string, number>();
  const pathOf = (target: UnitRuntime): number => {
    const cached = pathCache.get(target.id);
    if (cached !== undefined) return cached;
    pathContext ??= movementContext(attacker, units);
    const value = movementStepsWithContext(attacker, target, pathContext);
    pathCache.set(target.id, value);
    return value;
  };
  const cachedPathOf = rules.pathDistance ? pathOf : undefined;

  let pool: UnitRuntime[];
  if (useLegacyPath) {
    pool = [...(inRange.length > 0 ? inRange : candidates)];
    pool.sort((a, b) => compareTargets(a, b, attacker, units, policy, rules, currentTargetId, cachedPathOf));
  } else {
    pool = inRange.length > 0 ? inRange : candidates;
    pool.sort((a, b) => compareTargets(a, b, attacker, units, policy, rules, currentTargetId, cachedPathOf));
  }

  let selected = pool[0] ?? null;
  if (selected && rules.adjacentTankRecheck) {
    const adjacent = candidates
      .filter((candidate) => distance(candidate.position, selected!.position) <= 1)
      .sort((a, b) => {
        const priority = targetingPriority(b, rules) - targetingPriority(a, rules);
        if (priority !== 0) return priority;
        const threatA = threatScore(a);
        const threatB = threatScore(b);
        if (threatA !== threatB) return threatB - threatA;
        return compareTargets(a, b, attacker, units, policy, rules, currentTargetId, cachedPathOf);
      });
    if (adjacent[0] && targetingPriority(adjacent[0], rules) > targetingPriority(selected, rules)) selected = adjacent[0];
  }
  return selected;
}

export function forcedTarget(units: readonly UnitRuntime[], unit: UnitRuntime, position?: HexPosition): UnitRuntime | null {
  if (!position) return null;
  return units.find((candidate) => candidate.team !== unit.team && isTargetable(candidate) && sameHex(candidate.position, position)) ?? null;
}

export function unitsInRadius(units: readonly UnitRuntime[], center: UnitRuntime, radius: number, sameTeam: boolean): UnitRuntime[] {
  return units.filter(
    (unit) =>
      isTargetable(unit) &&
      (sameTeam ? unit.team === center.team : unit.team !== center.team) &&
      distance(center.position, unit.position) <= radius,
  );
}