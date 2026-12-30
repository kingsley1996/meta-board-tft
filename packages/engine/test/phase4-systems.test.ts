import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { resolveDamage } from "../src/systems/damage.ts";
import { initializeUnits } from "../src/systems/modifiers.ts";
import { applyStatus } from "../src/systems/status.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("damage reduction stacks multiplicatively and vulnerable is additive after DR", () => {
  const result = resolveDamage(100, "physical", { critChance: 0, critMultiplier: 1.5 }, { armor: 0, magicResist: 0 }, false, {
    damageAmp: 0.5,
    damageReductionSources: [0.5, 0.5],
    vulnerable: 0.1,
    ampEligible: true,
    roundTo: 5,
  });
  assert.equal(result.amplifiedDamage, 150);
  assert.equal(result.damageReductionMultiplier, 0.25);
  assert.equal(result.vulnerableMultiplier, 0.35);
  assert.equal(result.mitigatedDamage, 55);
});

test("true damage ignores DR but still receives vulnerable multiplier", () => {
  const result = resolveDamage(100, "true", { critChance: 0, critMultiplier: 1.5 }, { armor: 100, magicResist: 100 }, false, {
    damageReductionSources: [0.5, 0.5],
    vulnerable: 0.1,
    roundTo: 5,
  });
  assert.equal(result.mitigatedDamage, 110);
});

test("status stacking keeps the strongest value or longest equal duration", () => {
  const input = fixtureInput();
  const unit = initializeUnits(fixtureDataset, input.setup, input.options).units[0]!;
  applyStatus(unit, { sourceId: "a", effectType: "stun", expiresAt: 1, stacks: 1, params: { value: 1 } }, "strongest-or-longest", 0);
  applyStatus(unit, { sourceId: "b", effectType: "stun", expiresAt: 2, stacks: 1, params: { value: 1 } }, "strongest-or-longest", 0.5);
  assert.equal(unit.statuses[0]!.expiresAt, 2);
  assert.equal(unit.statuses[0]!.sourceId, "b");
});

test("omnivamp does not heal from damage absorbed by shields", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 100;
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.stats.omnivamp = 1;
  dataset.champions.duelist!.ability.effects = [{ kind: "damage", amount: 100, damageType: "true", targets: "current" }];
  dataset.champions.ranger!.stats.initialMana = 100;
  dataset.champions.ranger!.stats.range = 1;
  dataset.champions.ranger!.ability.effects = [
    { kind: "damage", amount: 50, damageType: "true", targets: "current" },
    { kind: "shield", amount: 500, targets: "self" },
  ];
  const input = fixtureInput({
    setup: [
      { id: "a-blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "z-red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  assert.equal(record.frames[0]!.u["a-blue"]![2], 100);
  assert.ok(record.ev.some((event) => event.k === "dmg" && event.src === "z-red" && event.tgt === "a-blue"));
  assert.ok(record.ev.some((event) => event.k === "dmg" && event.src === "a-blue" && event.tgt === "z-red" && event.absorbed === 100));
  assert.equal(record.frames[1]!.u["a-blue"]![2], 50);
});

test("only basic attacks can be dodged", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  dataset.champions.ranger!.stats.dodgeChance = 1;
  dataset.champions.ranger!.stats.initialMana = 100;
  dataset.champions.ranger!.ability.effects = [];
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  assert.ok(record.ev.some((event) => event.k === "dodge" && event.tgt === "red"));
});

test("on-death damage resolves after the death event", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 1;
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  dataset.champions.duelist!.onDeath = [{ kind: "damage", amount: 1000, damageType: "true", targets: "allEnemies" }];
  dataset.champions.ranger!.stats.hp = 100;
  dataset.champions.ranger!.stats.initialMana = 0;
  dataset.champions.ranger!.ability.effects = [];
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  const deathIndex = record.ev.findIndex((event) => event.k === "death" && event.tgt === "blue");
  const damageIndex = record.ev.findIndex((event) => event.k === "dmg" && event.src === "blue");
  assert.ok(deathIndex >= 0 && damageIndex > deathIndex);
});

test("on-death summon creates a live unit and revive restores the fallen unit", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 1;
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  dataset.champions.duelist!.onDeath = [
    { kind: "summon", championId: "ranger", star: 1 },
    { kind: "revive", hpPercent: 0.5 },
  ];
  dataset.champions.ranger!.stats.hp = 100;
  dataset.champions.ranger!.stats.initialMana = 0;
  dataset.champions.ranger!.ability.effects = [];
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  assert.ok(record.ev.some((event) => event.k === "summon"));
  assert.ok(record.ev.some((event) => event.k === "revive" && event.tgt === "blue"));
  assert.equal(record.units.blue!.deadAt, null);
  assert.ok(Object.values(record.units).some((unit) => unit.id.startsWith("summon-")));
});
