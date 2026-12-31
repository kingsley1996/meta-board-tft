import assert from "node:assert/strict";
import test from "node:test";
import { initializeUnits } from "../src/systems/modifiers.ts";
import { effectiveRange, isAlive, movementStepsToAttack, selectTarget } from "../src/systems/targeting.ts";
import { key, shortestPath, tilesInRadius } from "../src/hex.ts";
import { SET19_RULES } from "../src/rules.ts";
import type { UnitSetup } from "../src/types.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

function units(setup: readonly UnitSetup[]) {
  const input = fixtureInput({ setup: [...setup] });
  return initializeUnits(fixtureDataset, setup, input.options).units;
}

test("path-distance targeting prefers the enemy with fewer movement steps", () => {
  const roster = units([
    { id: "self", championId: "duelist", team: 0, position: { col: 0, row: 7 } },
    { id: "ally-1", championId: "duelist", team: 0, position: { col: 1, row: 7 } },
    { id: "ally-2", championId: "duelist", team: 0, position: { col: 2, row: 7 } },
    { id: "ally-3", championId: "duelist", team: 0, position: { col: 1, row: 6 } },
    { id: "ally-4", championId: "duelist", team: 0, position: { col: 2, row: 6 } },
    { id: "near-blocked", championId: "duelist", team: 1, position: { col: 3, row: 7 } },
    { id: "far-open", championId: "duelist", team: 1, position: { col: 0, row: 3 } },
  ]);
  const self = roster.find((unit) => unit.id === "self")!;
  const near = roster.find((unit) => unit.id === "near-blocked")!;
  const far = roster.find((unit) => unit.id === "far-open")!;
  assert.ok(movementStepsToAttack(self, near, roster) > movementStepsToAttack(self, far, roster));
  const testRules = { ...SET19_RULES.targeting, legacyPathTargeting: true };
  assert.equal(selectTarget(roster, self, "path", null, testRules)?.id, "far-open");
});

test("path-distance movement count matches per-tile shortest paths around blockers", () => {
  const roster = units([
    { id: "self", championId: "duelist", team: 0, position: { col: 0, row: 7 } },
    { id: "ally-1", championId: "duelist", team: 0, position: { col: 1, row: 7 } },
    { id: "ally-2", championId: "duelist", team: 0, position: { col: 2, row: 7 } },
    { id: "ally-3", championId: "duelist", team: 0, position: { col: 1, row: 6 } },
    { id: "ally-4", championId: "duelist", team: 0, position: { col: 2, row: 6 } },
    { id: "target", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
  ]);
  const self = roster.find((unit) => unit.id === "self")!;
  const target = roster.find((unit) => unit.id === "target")!;
  const blocked = new Set(roster.filter((unit) => unit.id !== self.id && isAlive(unit)).map((unit) => key(unit.position)));
  const occupied = new Set(roster.filter((unit) => unit.id !== self.id && isAlive(unit)).map((unit) => key(unit.position)));
  const expected = Math.min(
    ...tilesInRadius(target.position, effectiveRange(self))
      .filter((position) => key(position) !== key(target.position) && !occupied.has(key(position)))
      .map((position) => {
        const path = shortestPath(self.position, position, blocked);
        return path.length > 0 ? path.length - 1 : Number.POSITIVE_INFINITY;
      }),
  );
  assert.equal(movementStepsToAttack(self, target, roster), expected);
});

test("adjacent Tank re-check can pull target priority to the Tank", () => {
  const roster = units([
    { id: "self", championId: "ranger", team: 0, position: { col: 3, row: 7 } },
    { id: "closest", championId: "ranger", team: 1, position: { col: 3, row: 3 } },
    { id: "tank", championId: "duelist", team: 1, position: { col: 4, row: 3 } },
  ]);
  roster.find((unit) => unit.id === "tank")!.role = "Tank";
  const self = roster.find((unit) => unit.id === "self")!;
  const testRules = { ...SET19_RULES.targeting, legacyPathTargeting: true };
  assert.equal(selectTarget(roster, self, "path", null, testRules)?.id, "tank");
});

test("target is reacquired when the current target leaves the configured range margin", () => {
  const roster = units([
    { id: "self", championId: "duelist", team: 0, position: { col: 0, row: 7 } },
    { id: "old", championId: "duelist", team: 1, position: { col: 6, row: 0 } },
    { id: "new", championId: "duelist", team: 1, position: { col: 2, row: 5 } },
  ]);
  const self = roster.find((unit) => unit.id === "self")!;
  const result = selectTarget(roster, self, "path", "old", SET19_RULES.targeting);
  assert.equal(result?.id, "new");
});
