import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("P0: movement cannot enter a stationary occupied hex", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  dataset.champions.ranger!.stats.initialMana = 0;
  dataset.champions.ranger!.ability.effects = [];
  const input = fixtureInput({
    setup: [
      { id: "a", championId: "duelist", team: 0, position: { col: 0, row: 7 }, goto: { col: 1, row: 7 } },
      { id: "b", championId: "ranger", team: 0, position: { col: 1, row: 7 } },
      { id: "c", championId: "duelist", team: 1, position: { col: 1, row: 3 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  for (const frame of record.frames) {
    const a = frame.u.a;
    const b = frame.u.b;
    if (!a || !b) continue;
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9, `units overlapped at t=${frame.t}`);
  }
});

test("P0: mutual lethal attacks in one resolution window draw", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 1;
  dataset.champions.duelist!.stats.damage = 100;
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  const record = simulateBattle(dataset, fixtureInput());
  assert.equal(record.winner, -1);
  const deaths = record.ev.filter((event) => event.k === "death");
  assert.equal(deaths.length, 2);
  assert.equal(deaths[0]!.t, deaths[1]!.t);
});

test("P0: critAvg disables physical spell crits", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.damage = 10;
  dataset.champions.duelist!.stats.critChance = 1;
  dataset.champions.duelist!.stats.critMultiplier = 2;
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [{ kind: "damage", amount: 100, damageType: "physical", targets: "current" }];
  const input = fixtureInput();
  input.options.critAvg = true;
  const record = simulateBattle(dataset, input);
  const spellDamage = record.ev.find((event) => event.k === "dmg" && event.tag === "spell");
  assert.equal(spellDamage?.amount, 65);
  assert.equal(spellDamage?.crit, false);
});

test("P0: timed shields expire", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  dataset.champions.ranger!.stats.damage = 0;
  dataset.champions.ranger!.ability.effects = [];
  dataset.items.crown = {
    id: "crown",
    name: "Crown",
    description: "Timed shield",
    category: "core",
    stats: {},
    shieldPercent: 0.2,
    shieldDuration: 1,
    healingShieldingMultiplier: 0,
    status: "implemented",
  };
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 0, row: 7 }, items: ["crown"] },
      { id: "red", championId: "ranger", team: 1, position: { col: 6, row: 0 } },
    ],
    options: { ...fixtureInput().options, maxTime: 3 },
  });
  const record = simulateBattle(dataset, input);
  assert.equal(record.frames[0]!.u.blue![6], 200);
  assert.equal(record.frames.find((frame) => frame.t >= 1)?.u.blue?.[6], 0);
});

test("P0: stunned units do not gain mana regen", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.stats.manaRegen = 10;
  dataset.champions.duelist!.ability.effects = [
    { kind: "stun", duration: 1, targets: "allEnemies" },
    { kind: "damage", amount: 50, damageType: "true", targets: "allEnemies" },
  ];
  dataset.champions.ranger!.stats.initialMana = 0;
  dataset.champions.ranger!.stats.manaRegen = 10;
  dataset.champions.ranger!.ability.effects = [];
  const input = fixtureInput({
    setup: [
      { id: "z-caster", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "a-target", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  const duringStun = record.frames.filter((frame) => frame.t > 0 && frame.t < 1);
  assert.ok(duringStun.length > 0);
  for (const frame of duringStun) assert.equal(frame.u["a-target"]?.[4], 0);
});
