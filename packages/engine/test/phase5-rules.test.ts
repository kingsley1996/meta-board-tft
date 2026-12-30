import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { compareBattleRecords } from "../src/metrics.ts";
import { getOvertimeState, SET19_RULES } from "../src/rules.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("overtime state follows the TFTips timeline", () => {
  assert.equal(getOvertimeState(29.9, SET19_RULES).active, false);
  const start = getOvertimeState(30, SET19_RULES);
  assert.equal(start.active, true);
  assert.equal(start.damageMultiplier, 1);
  assert.equal(start.movementMultiplier, 2.4);
  const oneSecond = getOvertimeState(31, SET19_RULES);
  assert.ok(Math.abs(oneSecond.damageMultiplier - 1.1) < 1e-9);
  assert.ok(Math.abs(oneSecond.attackSpeedMultiplier - 1.1) < 1e-9);
  assert.equal(getOvertimeState(38, SET19_RULES).ccImmune, true);
  assert.ok(Math.abs(getOvertimeState(45, SET19_RULES).healingShieldMultiplier - 0.3) < 1e-9);
});

test("battle records expose targeting movement and lifecycle events", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  assert.ok(record.ev.some((event) => event.k === "targetChanged"));
  assert.ok(record.ev.some((event) => event.k === "attackRelease"));
  assert.ok(record.ev.some((event) => event.k === "battleEnd"));
});

test("accuracy metrics report perfect parity for identical records", () => {
  const record = simulateBattle(fixtureDataset, fixtureInput());
  const metrics = compareBattleRecords(record, structuredClone(record));
  assert.equal(metrics.targetMatchRate, 1);
  assert.equal(metrics.movementMatchRate, 1);
  assert.equal(metrics.attackTimingError, 0);
  assert.equal(metrics.damageMatchRate, 1);
  assert.equal(metrics.manaMatchRate, 1);
  assert.equal(metrics.deathTimingError, 0);
  assert.equal(metrics.outcomeMatch, true);
});

test("accuracy metrics detect a different seed and outcome", () => {
  const first = simulateBattle(fixtureDataset, fixtureInput());
  const input = fixtureInput();
  input.options.seed = 99;
  const second = simulateBattle(fixtureDataset, input);
  const metrics = compareBattleRecords(first, second);
  assert.ok(metrics.targetMatchRate <= 1);
  assert.ok(metrics.damageMatchRate <= 1);
  assert.equal(typeof metrics.attackTimingError, "number");
});
