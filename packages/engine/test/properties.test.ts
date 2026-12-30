import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("records stay finite and internally consistent across seeds", () => {
  for (let seed = 1; seed <= 25; seed += 1) {
    const input = fixtureInput();
    input.options.seed = seed;
    const record = simulateBattle(fixtureDataset, input);
    assert.ok(record.frames.length > 1);
    assert.ok(record.winner === -1 || record.winner === 0 || record.winner === 1);
    for (const [index, frame] of record.frames.entries()) {
      assert.ok(Math.abs(frame.t - index * record.dt) < 1e-9);
      for (const state of Object.values(frame.u)) {
        if (!state) continue;
        for (const value of state) {
          if (typeof value === "number") assert.ok(Number.isFinite(value));
        }
      }
    }
    for (let index = 1; index < record.ev.length; index += 1) {
      assert.ok(record.ev[index]!.t >= record.ev[index - 1]!.t - 1e-9);
    }
  }
});
