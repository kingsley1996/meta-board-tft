import assert from "node:assert/strict";
import test from "node:test";
import { initializeUnits } from "../src/systems/modifiers.ts";
import { forcedTarget, selectTarget, unitsInRadius } from "../src/systems/targeting.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

function runtimeFixture() {
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "near", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
      { id: "far", championId: "duelist", team: 1, position: { col: 0, row: 0 } },
    ],
  });
  return initializeUnits(fixtureDataset, input.setup, input.options).units;
}

test("targeting keeps a valid current target", () => {
  const units = runtimeFixture();
  const blue = units.find((unit) => unit.id === "blue")!;
  assert.equal(selectTarget(units, blue, "path", "far")!.id, "far");
});

test("untargetable units are skipped", () => {
  const units = runtimeFixture();
  const blue = units.find((unit) => unit.id === "blue")!;
  units.find((unit) => unit.id === "near")!.cc.untargetable = 2;
  assert.equal(selectTarget(units, blue, "path")!.id, "far");
});

test("forced targets resolve only at the requested hex", () => {
  const units = runtimeFixture();
  const blue = units.find((unit) => unit.id === "blue")!;
  assert.equal(forcedTarget(units, blue, { col: 3, row: 4 })!.id, "near");
  assert.equal(forcedTarget(units, blue, { col: 2, row: 4 }), null);
});

test("radius queries respect team selection", () => {
  const units = runtimeFixture();
  const blue = units.find((unit) => unit.id === "blue")!;
  assert.deepEqual(unitsInRadius(units, blue, 3, false).map((unit) => unit.id), ["near"]);
  assert.deepEqual(unitsInRadius(units, blue, 3, true).map((unit) => unit.id), ["blue"]);
});
