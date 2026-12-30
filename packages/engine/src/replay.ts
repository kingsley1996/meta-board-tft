import { FRAME_INDEX, UNIT_STATES } from "./constants.ts";
import type { BattleRecord, ReplaySnapshot, UnitFrameTuple } from "./types.ts";

function frameIndexAt(record: BattleRecord, time: number): number {
  if (record.frames.length === 0) throw new Error("Battle record has no frames");
  return Math.max(0, Math.min(record.frames.length - 1, Math.floor(time / record.dt + 1e-6)));
}

export function validateBattleRecord(record: BattleRecord): void {
  if (record.version !== 1) throw new Error("Unsupported battle record version");
  if (!Number.isFinite(record.dt) || record.dt <= 0) throw new Error("Battle record has an invalid tick interval");
  if (!Number.isFinite(record.end) || record.end < 0) throw new Error("Battle record has an invalid end time");
  if (record.frames.length === 0) throw new Error("Battle record has no frames");
  if (record.winner !== -1 && record.winner !== 0 && record.winner !== 1) throw new Error("Battle record has an invalid winner");
  for (const unit of Object.values(record.units)) {
    if (!record.frames[0]?.u[unit.id]) throw new Error(`Battle record is missing initial state for ${unit.id}`);
  }
}

function stateAt(record: BattleRecord, unitId: string, index: number): UnitFrameTuple | null {
  const frame = record.frames[index];
  if (!frame) return null;
  const direct = frame.u[unitId];
  if (direct) return direct;
  const unit = record.units[unitId];
  if (unit?.deadAt !== null && unit?.deadAt !== undefined && unit.deadAt <= frame.t + 1e-9) return unit.final;
  return null;
}

function lerp(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

export function sampleReplay(record: BattleRecord, requestedTime: number): ReplaySnapshot {
  const time = Math.max(0, Math.min(record.end, requestedTime));
  const index = frameIndexAt(record, time);
  const frame = record.frames[index];
  const next = record.frames[Math.min(index + 1, record.frames.length - 1)];
  if (!frame || !next) throw new Error("Battle record has incomplete frames");
  const amount = Math.max(0, Math.min(1, time / record.dt - index));
  const units: ReplaySnapshot["units"] = {};

  for (const unitId of Object.keys(record.units)) {
    const current = stateAt(record, unitId, index);
    const following = stateAt(record, unitId, Math.min(index + 1, record.frames.length - 1)) ?? current;
    if (!current || !following) continue;
    units[unitId] = {
      id: unitId,
      x: lerp(current[FRAME_INDEX.x], following[FRAME_INDEX.x], amount),
      y: lerp(current[FRAME_INDEX.y], following[FRAME_INDEX.y], amount),
      state: current,
    };
  }

  const projectilePositions = new Map<string, [number, number]>();
  for (const [id, x, y] of frame.p) projectilePositions.set(id, [x, y]);
  const nextProjectilePositions = new Map<string, [number, number]>();
  for (const [id, x, y] of next.p) nextProjectilePositions.set(id, [x, y]);
  const projectiles: ReplaySnapshot["projectiles"] = [];
  for (const [id, position] of projectilePositions) {
    const nextPosition = nextProjectilePositions.get(id) ?? position;
    projectiles.push({ id, x: lerp(position[0], nextPosition[0], amount), y: lerp(position[1], nextPosition[1], amount) });
  }

  return { time, frameIndex: index, units, projectiles };
}

export function stateLabel(state: UnitFrameTuple): string {
  return UNIT_STATES[state[FRAME_INDEX.state]] ?? "UNKNOWN";
}

export function eventsAt(record: BattleRecord, time: number) {
  return record.ev.filter((event) => event.t <= time + 1e-9);
}
