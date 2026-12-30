import assert from "node:assert/strict";
import test from "node:test";
import { simulateRequest, type CombatRecord, type SimulateRequest } from "../src/contracts.ts";
import { evaluateParity, PARITY_THRESHOLDS } from "../src/parity.ts";
import { fixtureDataset } from "./fixtures.ts";

const request: SimulateRequest = {
  setup: [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 2 },
    { name: "Ranger", team: 1, col: 3, row: 4, star: 2 },
  ],
  opts: { seed: 7, traits: false, critAvg: false, targeting: "euclidean", level: 8 },
};

test("parity evaluator passes threshold-complete reference samples", () => {
  const reference = simulateRequest(fixtureDataset, request).rec;
  const report = evaluateParity(fixtureDataset, [{ id: "fixture", request, reference }]);
  assert.equal(report.passed, true);
  assert.deepEqual(report.failures, []);
  assert.equal(report.metrics.sampleCount, 1);
  assert.equal(report.metrics.winnerAccuracy, 1);
  assert.equal(report.metrics.durationMaeSeconds, 0);
  assert.equal(report.metrics.castCountRelativeError, 0);
  assert.equal(report.metrics.healthMaeFirst10s, 0);
});

test("parity evaluator reports winner, duration, cast and health regressions", () => {
  const local = simulateRequest(fixtureDataset, request).rec;
  const reference: CombatRecord = structuredClone(local);
  reference.winner = local.winner === 0 ? 1 : 0;
  reference.end += 3;
  reference.ev = reference.ev.filter((event) => event.k !== "cast");
  for (const frame of reference.frames) {
    for (const tuple of Object.values(frame.u)) {
      if (tuple) tuple[2] += 200;
    }
  }
  const report = evaluateParity(fixtureDataset, [{ id: "regressed", request, reference }]);
  assert.equal(report.passed, false);
  assert.ok(report.failures.some((failure) => failure.includes("winner accuracy")));
  assert.ok(report.failures.some((failure) => failure.includes("duration MAE")));
  assert.ok(report.failures.some((failure) => failure.includes("cast count error")));
  assert.ok(report.failures.some((failure) => failure.includes("health MAE")));
  assert.deepEqual(PARITY_THRESHOLDS, {
    minimumWinnerAccuracy: 0.9,
    maximumDurationMaeSeconds: 2,
    maximumCastCountRelativeError: 0.1,
    maximumHealthMaeFirst10s: 100,
  });
});

test("parity evaluator rejects an empty reference set", () => {
  const report = evaluateParity(fixtureDataset, []);
  assert.equal(report.passed, false);
  assert.deepEqual(report.failures, ["No parity samples loaded"]);
});
