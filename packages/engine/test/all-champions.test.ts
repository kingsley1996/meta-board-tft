import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

const championIds = Object.keys(dataset.champions).sort();

test("all 94 champions complete a deterministic 1v1 combat without invalid values", () => {
  assert.equal(championIds.length, 94);
  for (const championId of championIds) {
    const request: SimulateRequest = {
      setup: [
        { name: dataset.champions[championId]!.name, team: 0, col: 3, row: 4, star: 1, items: [] },
        { name: "Amumu", team: 1, col: 3, row: 3, star: 2, items: [] },
      ],
      opts: { seed: 7, traits: false, critAvg: false, targeting: "euclidean", level: 8 },
    };
    const first = simulateRequest(dataset, request).rec;
    const second = simulateRequest(dataset, request).rec;
    assert.equal(first.winner, second.winner, `${championId} winner deterministic`);
    assert.equal(first.end, second.end, `${championId} end deterministic`);
    assert.ok(first.end > 0 && Number.isFinite(first.end), `${championId} end finite`);
    assert.ok(first.ev.some((event) => event.src === 1 || event.u === 1), `${championId} produces at least one event`);
    const lastFrame = first.frames[first.frames.length - 1]!;
    for (const tuple of Object.values(lastFrame.u)) {
      if (!tuple) continue;
      for (const value of tuple) {
        if (value === null || typeof value === "number") {
          assert.ok(value === null || Number.isFinite(value), `${championId} frame value finite`);
        }
      }
    }
  }
});
