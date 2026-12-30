import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { sampleReplay, stateLabel, validateBattleRecord } from "../src/replay.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("replay clamps time and returns a valid frame", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  const snapshot = sampleReplay(record, -10);
  assert.equal(snapshot.time, 0);
  assert.equal(snapshot.frameIndex, 0);
  assert.ok(snapshot.units.blue);
  assert.ok(snapshot.units.red);
});

test("replay interpolates unit positions between frames", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  const movingFrameIndex = record.frames.findIndex((frame, index) => {
    if (index === 0) return false;
    const previous = record.frames[index - 1]!.u.blue;
    const current = frame.u.blue;
    return previous && current && previous[0] !== current[0];
  });
  assert.ok(movingFrameIndex > 0);
  const before = record.frames[movingFrameIndex - 1]!.u.blue!;
  const after = record.frames[movingFrameIndex]!.u.blue!;
  const midpoint = sampleReplay(record, (record.frames[movingFrameIndex - 1]!.t + record.frames[movingFrameIndex]!.t) / 2);
  assert.ok(midpoint.units.blue!.x >= Math.min(before[0], after[0]));
  assert.ok(midpoint.units.blue!.x <= Math.max(before[0], after[0]));
});

test("state labels map recorded state indexes", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  const state = record.frames[0]!.u.blue!;
  assert.equal(stateLabel(state), "IDLE");
});

test("malformed records are rejected at the replay boundary", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  record.dt = 0;
  assert.throws(() => validateBattleRecord(record), /invalid tick interval/);
});
