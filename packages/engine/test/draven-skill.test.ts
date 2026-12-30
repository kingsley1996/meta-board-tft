import assert from "node:assert/strict";
import test from "node:test";
import { serializeBattleRecord } from "../src/contracts.ts";
import { simulateBattle } from "../src/engine.ts";
import type { BattleInput, ChampionDefinition, EngineDataset } from "../src/types.ts";
import { fixtureDataset } from "./fixtures.ts";

function dravenTestData(): { dataset: EngineDataset; input: BattleInput } {
  const dataset = structuredClone(fixtureDataset);
  const draven = structuredClone(dataset.champions.duelist!) as ChampionDefinition;
  draven.id = "draven";
  draven.name = "Draven";
  draven.traits = [];
  draven.stats = {
    ...draven.stats,
    hp: 10000,
    damage: 0,
    attackSpeed: 0.1,
    range: 4,
    critChance: 0,
    initialMana: 100,
    mana: 100,
  };
  draven.attackMana = 0;
  draven.damageTakenManaRate = 0;
  draven.ability = {
    name: "You Spin Me Round",
    description: "Test timed impact and persistent vortex",
    castTime: 1.7666666666666666,
    impactDelay: 1.3666666666666667,
    status: "implemented",
    effects: [
      { kind: "damage", amount: 100, damageType: "physical", targets: "current" },
      {
        kind: "zone",
        zoneDamagePerSecond: 100,
        damageType: "physical",
        radius: 1,
        duration: 3,
        tickInterval: 0.5,
        center: "target",
        splitAmongTargets: true,
        effectTag: "vortex",
      },
    ],
  };
  dataset.champions.draven = draven;

  const target = structuredClone(dataset.champions.ranger!);
  target.stats = {
    ...target.stats,
    hp: 10000,
    damage: 0,
    attackSpeed: 0.1,
    range: 4,
    armor: 0,
    magicResist: 0,
    initialMana: 0,
    mana: 100,
  };
  target.attackMana = 0;
  target.damageTakenManaRate = 0;
  target.ability.effects = [];
  dataset.champions.target = target;

  return {
    dataset,
    input: {
      setup: [
        { id: "draven", championId: "draven", team: 0, position: { col: 3, row: 7 }, star: 1 },
        { id: "target", championId: "target", team: 1, position: { col: 3, row: 4 }, star: 1 },
      ],
      options: {
        seed: 1,
        traits: false,
        critAvg: false,
        targeting: "path",
        hype: 0,
        level: 1,
        collab: [],
        augments: [[], []],
        tickInterval: 1 / 30,
        maxTime: 5,
      },
    },
  };
}

test("Draven's direct hit resolves before cast completion and the vortex ticks six times", () => {
  const { dataset, input } = dravenTestData();
  const record = simulateBattle(dataset, input);
  const castStart = record.ev.find((event) => event.k === "castStart" && event.src === "draven")!;
  const directHit = record.ev.find((event) => event.k === "dmg" && event.src === "draven" && event.effectTag !== "vortex")!;
  const cast = record.ev.find((event) => event.k === "cast" && event.src === "draven")!;
  const vortexTicks = record.ev.filter((event) => event.k === "dmg" && event.src === "draven" && event.effectTag === "vortex");

  assert.ok(Math.abs((directHit.t - castStart.t) - 1.3666666666666667) < 1e-9);
  assert.ok(cast.t > directHit.t);
  assert.deepEqual(vortexTicks.map((event) => Number(event.t.toFixed(3))), [1.867, 2.367, 2.867, 3.367, 3.867, 4.367]);
  assert.ok(vortexTicks.every((event) => event.amount === 50));
  const serialized = serializeBattleRecord(dataset, record);
  assert.equal(serialized.ev.filter((event) => event.k === "dmg" && event.tag === "vortex").length, 6);
});

test("the vortex stops hitting a target after it moves outside the impact area", () => {
  const { dataset, input } = dravenTestData();
  input.setup[1]!.position = { col: 0, row: 0 };
  input.setup[1]!.goto = { col: 6, row: 7 };
  const record = simulateBattle(dataset, input);
  const vortexTicks = record.ev.filter((event) => event.k === "dmg" && event.src === "draven" && event.effectTag === "vortex");

  assert.ok(vortexTicks.length > 0);
  assert.ok(vortexTicks.length < 6);
});

test("the vortex splits each tick across enemies currently inside the area", () => {
  const { dataset, input } = dravenTestData();
  input.options.level = 2;
  input.setup.push({
    id: "target2",
    championId: "target",
    team: 1,
    position: { col: 4, row: 4 },
    star: 1,
  });
  const record = simulateBattle(dataset, input);
  const vortexTicks = record.ev.filter((event) => event.k === "dmg" && event.src === "draven" && event.effectTag === "vortex");
  const counts = new Map<string, number>();

  for (const event of vortexTicks) {
    counts.set(event.tgt!, (counts.get(event.tgt!) ?? 0) + 1);
  }

  assert.equal(vortexTicks.length, 12);
  assert.deepEqual([...counts.values()].sort(), [6, 6]);
  assert.ok(vortexTicks.every((event) => event.amount === 25));
});
