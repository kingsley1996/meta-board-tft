import assert from "node:assert/strict";
import test from "node:test";
import { initializeUnits } from "../src/systems/modifiers.ts";
import { absorbShieldDamage, addTimedShield, expireShields } from "../src/systems/shields.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("shield damage consumes the earliest-expiring shield first", () => {
  const input = fixtureInput();
  const unit = initializeUnits(fixtureDataset, input.setup, input.options).units[0]!;
  addTimedShield(unit, "a", 100, 1);
  addTimedShield(unit, "b", 200, 3);
  assert.equal(unit.shield, 300);
  assert.equal(absorbShieldDamage(unit, 150), 150);
  assert.equal(unit.shields.find((shield) => shield.sourceId === "a"), undefined);
  assert.equal(unit.shields.find((shield) => shield.sourceId === "b")?.remaining, 150);
  assert.equal(unit.shield, 150);
});

test("expired shields are removed without affecting later shields", () => {
  const input = fixtureInput();
  const unit = initializeUnits(fixtureDataset, input.setup, input.options).units[0]!;
  addTimedShield(unit, "a", 100, 1);
  addTimedShield(unit, "b", 200, 3);
  expireShields(unit, 2);
  assert.equal(unit.shields.length, 1);
  assert.equal(unit.shield, 200);
});
