import assert from "node:assert/strict";
import test from "node:test";
import { distance, shortestPath, tileFromNumber, tileNumber } from "../src/hex.ts";

test("hex distance is symmetric and adjacency is one", () => {
  const center = { col: 3, row: 3 };
  assert.equal(distance(center, { col: 3, row: 4 }), 1);
  assert.equal(distance({ col: 0, row: 0 }, { col: 6, row: 7 }), distance({ col: 6, row: 7 }, { col: 0, row: 0 }));
});

test("tile numbers round trip for both teams", () => {
  for (const team of [0, 1] as const) {
    for (let value = 1; value <= 28; value += 1) {
      const position = tileFromNumber(value, team);
      assert.equal(tileNumber(position.col, position.row), value);
    }
  }
});

test("shortest path moves one hex per step", () => {
  const start = { col: 0, row: 7 };
  const goal = { col: 6, row: 0 };
  const path = shortestPath(start, goal);
  assert.deepEqual(path[0], start);
  assert.deepEqual(path.at(-1), goal);
  for (let index = 1; index < path.length; index += 1) {
    assert.equal(distance(path[index - 1]!, path[index]!), 1);
  }
});
