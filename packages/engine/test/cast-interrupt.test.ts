import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";
import type { AbilityEffect, EngineDataset, UnitSetup } from "../src/types.ts";

// The audit (F-09/F-11) requires stun and death to interrupt casts. These tests
// pin the interrupt semantics: an in-progress cast is dropped together with its
// queued delayed impacts, while a cast that already completed still resolves
// after the caster dies.

interface StagedSide {
  effects: AbilityEffect[];
  castTime: number;
  initialMana?: number;
  manaRegen?: number;
}

function stagedDataset(blue: StagedSide, red: StagedSide): EngineDataset {
  const dataset = structuredClone(fixtureDataset);
  const blueChampion = dataset.champions.duelist!;
  blueChampion.stats.initialMana = blue.initialMana ?? 100;
  blueChampion.ability.castTime = blue.castTime;
  blueChampion.ability.effects = blue.effects;
  const redChampion = dataset.champions.ranger!;
  redChampion.stats.initialMana = red.initialMana ?? 100;
  redChampion.stats.manaRegen = red.manaRegen ?? 0;
  redChampion.ability.castTime = red.castTime;
  redChampion.ability.effects = red.effects;
  return dataset;
}

function addSpectator(dataset: EngineDataset): void {
  dataset.champions.spectator = {
    id: "spectator",
    name: "Spectator",
    cost: 1,
    traits: [],
    role: "Tank",
    stats: {
      hp: 5000,
      damage: 10,
      attackSpeed: 0.5,
      armor: 100,
      magicResist: 100,
      range: 1,
      critChance: 0,
      critMultiplier: 1.5,
      initialMana: 0,
      mana: 100,
      abilityPower: 0,
      manaRegen: 0,
    },
    ability: { name: "Idle", description: "Does nothing.", castTime: 0, canCast: false, effects: [] },
  };
}

const duelSetup: UnitSetup[] = [
  { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
  { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
];

function setupWithSpectator(): UnitSetup[] {
  return [
    ...duelSetup,
    { id: "spectator", championId: "spectator", team: 0, position: { col: 0, row: 0 } },
  ];
}

const doomedCast: AbilityEffect = {
  kind: "damage",
  amount: 500,
  damageType: "true",
  targets: "current",
  delay: 1.2,
  effectTag: "doomed-cast",
};

test("stun interrupts an in-progress cast and cancels its delayed effects", () => {
  const dataset = stagedDataset(
    { effects: [{ ...doomedCast, effectTag: "interrupted-vortex" }], castTime: 1.5 },
    { effects: [{ kind: "stun", duration: 10, targets: "current" }], castTime: 0 },
  );
  const record = simulateBattle(dataset, fixtureInput({ setup: duelSetup, options: { ...fixtureInput().options, maxTime: 5 } }));
  assert.ok(record.ev.some((event) => event.k === "castStart" && event.src === "blue"));
  assert.ok(record.ev.some((event) => event.k === "cc" && event.cc === "stun" && event.tgt === "blue"));
  assert.ok(!record.ev.some((event) => event.k === "cast" && event.src === "blue"));
  assert.ok(!record.ev.some((event) => event.k === "dmg" && event.src === "blue" && event.effectTag === "interrupted-vortex"));
});

test("an interrupted caster recasts once the stun ends", () => {
  const dataset = stagedDataset(
    { effects: [{ kind: "damage", amount: 20, damageType: "true", targets: "current", effectTag: "recast-test" }], castTime: 0.3 },
    { effects: [{ kind: "stun", duration: 0.4, targets: "current" }], castTime: 0 },
  );
  const record = simulateBattle(dataset, fixtureInput({ setup: duelSetup, options: { ...fixtureInput().options, maxTime: 3 } }));
  const castStarts = record.ev.filter((event) => event.k === "castStart" && event.src === "blue");
  assert.equal(castStarts.length, 2);
  const hits = record.ev.filter((event) => event.k === "dmg" && event.src === "blue" && event.effectTag === "recast-test");
  assert.equal(hits.length, 1);
  assert.ok(hits[0]!.t > 0.43);
});

test("a caster killed mid-cast loses its queued impacts", () => {
  const dataset = stagedDataset(
    { effects: [doomedCast], castTime: 1.5 },
    { effects: [{ kind: "damage", amount: 2000, damageType: "true", targets: "current" }], castTime: 0 },
  );
  addSpectator(dataset);
  const record = simulateBattle(dataset, fixtureInput({
    setup: setupWithSpectator(),
    options: { ...fixtureInput().options, maxTime: 5 },
  }));
  assert.ok(record.ev.some((event) => event.k === "death" && event.tgt === "blue"));
  assert.ok(!record.ev.some((event) => event.k === "dmg" && event.src === "blue" && event.effectTag === "doomed-cast"));
});

test("delayed effects from a completed cast still land after the caster dies", () => {
  const dataset = stagedDataset(
    { effects: [{ ...doomedCast, delay: 1.0, effectTag: "ghost-cast" }], castTime: 0 },
    { effects: [{ kind: "damage", amount: 2000, damageType: "true", targets: "current" }], castTime: 0, initialMana: 0, manaRegen: 300 },
  );
  addSpectator(dataset);
  const record = simulateBattle(dataset, fixtureInput({
    setup: setupWithSpectator(),
    options: { ...fixtureInput().options, maxTime: 3 },
  }));
  const hits = record.ev.filter((event) => event.k === "dmg" && event.src === "blue" && event.effectTag === "ghost-cast");
  assert.equal(hits.length, 1);
  assert.ok(record.ev.some((event) => event.k === "death" && event.tgt === "blue" && event.t < hits[0]!.t));
});
