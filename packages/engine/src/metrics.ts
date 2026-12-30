import { FRAME_INDEX } from "./constants.ts";
import type { BattleEvent, BattleRecord } from "./types.ts";

export interface AccuracyMetrics {
  targetMatchRate: number;
  movementMatchRate: number;
  attackTimingError: number;
  damageMatchRate: number;
  manaMatchRate: number;
  deathTimingError: number;
  outcomeMatch: boolean;
}

function ratio(matched: number, total: number): number {
  return total === 0 ? 1 : matched / total;
}

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((total, value) => total + value, 0) / values.length;
}

function eventGroups(record: BattleRecord, kind: BattleEvent["k"]): Map<string, BattleEvent[]> {
  const groups = new Map<string, BattleEvent[]>();
  for (const event of record.ev) {
    if (event.k !== kind || !event.src) continue;
    const group = groups.get(event.src) ?? [];
    group.push(event);
    groups.set(event.src, group);
  }
  return groups;
}

export function compareBattleRecords(actual: BattleRecord, expected: BattleRecord): AccuracyMetrics {
  let targetMatches = 0;
  let movementMatches = 0;
  let manaMatches = 0;
  let comparisons = 0;
  const frameCount = Math.max(actual.frames.length, expected.frames.length);

  for (let index = 0; index < frameCount; index += 1) {
    const actualFrame = actual.frames[index];
    const expectedFrame = expected.frames[index];
    const unitIds = new Set([...Object.keys(actualFrame?.u ?? {}), ...Object.keys(expectedFrame?.u ?? {})]);
    for (const unitId of unitIds) {
      const actualState = actualFrame?.u[unitId];
      const expectedState = expectedFrame?.u[unitId];
      comparisons += 1;
      if ((actualState?.[FRAME_INDEX.target] ?? null) === (expectedState?.[FRAME_INDEX.target] ?? null)) targetMatches += 1;
      if (actualState && expectedState) {
        if (Math.hypot(actualState[0] - expectedState[0], actualState[1] - expectedState[1]) <= 0.05) movementMatches += 1;
        if (Math.abs(actualState[FRAME_INDEX.mana] - expectedState[FRAME_INDEX.mana]) <= 1) manaMatches += 1;
      }
    }
  }

  const actualAttacks = eventGroups(actual, "attack");
  const expectedAttacks = eventGroups(expected, "attack");
  const attackErrors: number[] = [];
  for (const [unitId, expectedEvents] of expectedAttacks) {
    const actualEvents = actualAttacks.get(unitId) ?? [];
    for (let index = 0; index < Math.max(actualEvents.length, expectedEvents.length); index += 1) {
      const actualEvent = actualEvents[index];
      const expectedEvent = expectedEvents[index];
      attackErrors.push(actualEvent && expectedEvent ? Math.abs(actualEvent.t - expectedEvent.t) : actual.end);
    }
  }

  const actualDamage = actual.ev.filter((event) => event.k === "dmg");
  const expectedDamage = expected.ev.filter((event) => event.k === "dmg");
  let damageMatches = 0;
  for (let index = 0; index < Math.max(actualDamage.length, expectedDamage.length); index += 1) {
    const actualEvent = actualDamage[index];
    const expectedEvent = expectedDamage[index];
    if (
      actualEvent &&
      expectedEvent &&
      actualEvent.src === expectedEvent.src &&
      actualEvent.tgt === expectedEvent.tgt &&
      actualEvent.damageType === expectedEvent.damageType &&
      Math.abs((actualEvent.amount ?? 0) - (expectedEvent.amount ?? 0)) <= 5
    ) damageMatches += 1;
  }

  const deathErrors: number[] = [];
  for (const unitId of new Set([...Object.keys(actual.units), ...Object.keys(expected.units)])) {
    const actualDeath = actual.units[unitId]?.deadAt;
    const expectedDeath = expected.units[unitId]?.deadAt;
    if (actualDeath === null || actualDeath === undefined) {
      if (expectedDeath !== null && expectedDeath !== undefined) deathErrors.push(actual.end);
    } else if (expectedDeath === null || expectedDeath === undefined) {
      deathErrors.push(expected.end);
    } else {
      deathErrors.push(Math.abs(actualDeath - expectedDeath));
    }
  }

  return {
    targetMatchRate: ratio(targetMatches, comparisons),
    movementMatchRate: ratio(movementMatches, comparisons),
    attackTimingError: average(attackErrors),
    damageMatchRate: ratio(damageMatches, Math.max(actualDamage.length, expectedDamage.length)),
    manaMatchRate: ratio(manaMatches, comparisons),
    deathTimingError: average(deathErrors),
    outcomeMatch: actual.winner === expected.winner,
  };
}
