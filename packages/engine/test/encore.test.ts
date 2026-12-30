import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";
import type { EngineDataset, UnitSetup } from "../src/types.ts";

function encoreDataset(): EngineDataset {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.traits = ["Duel", "Encore"];
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.traits.Encore = {
    id: "Encore",
    name: "Encore",
    description: "Fire an extra projectile with reduced effectiveness.",
    breakpoints: [2],
    levels: {},
    unique: false,
    countMode: "units",
    status: "implemented",
  };
  return dataset;
}

function encoreSetup(): UnitSetup[] {
  return [
    { id: "blue-a", championId: "duelist", team: 0, position: { col: 2, row: 7 }, star: 1 },
    { id: "blue-b", championId: "duelist", team: 0, position: { col: 4, row: 7 }, star: 1 },
    { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 }, star: 1 },
  ];
}

test("Encore fires an extra projectile at reduced effectiveness", () => {
  const record = simulateBattle(encoreDataset(), fixtureInput({
    setup: encoreSetup(),
    options: { ...fixtureInput().options, maxTime: 6 },
  }));
  const blueIds = new Set(["blue-a", "blue-b"]);
  const events = record.ev.filter((event) => event.k === "dmg" && event.src !== undefined && blueIds.has(event.src) && event.tgt === "red");
  const main = events.find((event) => !event.effectTag);
  const encore = events.find((event) => event.effectTag === "Encore");
  assert.ok(main, "expected a main ability damage event");
  assert.ok(encore, "expected an Encore extra projectile damage event");
  const ratio = (encore.amount ?? 0) / (main.amount ?? 1);
  assert.ok(ratio > 0.2 && ratio < 0.3, `Encore ratio ~0.25, got ${ratio.toFixed(3)}`);
});

test("Encore does not proc without two Encore units", () => {
  const record = simulateBattle(encoreDataset(), fixtureInput({
    setup: [
      { id: "blue-a", championId: "duelist", team: 0, position: { col: 2, row: 7 }, star: 1 },
      { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 }, star: 1 },
    ] as UnitSetup[],
    options: { ...fixtureInput().options, maxTime: 6 },
  }));
  const encore = record.ev.filter((event) => event.k === "dmg" && event.effectTag === "Encore");
  assert.equal(encore.length, 0);
});