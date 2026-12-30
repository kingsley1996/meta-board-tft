import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { fixtureDataset } from "./fixtures.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

function datasetWith(mutator: (data: EngineDataset) => void): EngineDataset {
  const data = structuredClone(fixtureDataset);
  for (const champion of Object.values(data.champions)) {
    champion.stats.critChance = 0;
    champion.stats.armor = 50;
    champion.stats.magicResist = 25;
  }
  mutator(data);
  return data;
}

function addAugment(data: EngineDataset, id: string, mechanics: Record<string, unknown>, status: "implemented" | "partial" = "implemented") {
  data.augments[id] = { id, name: id, tier: "Silver", description: "", status, mechanics: mechanics as never };
}

function run(data: EngineDataset, setup: Array<{ name: string; team: 0 | 1; col: number; row: number; star?: 1 | 2 | 3; items?: string[] }>, opts: Record<string, unknown> = {}) {
  return simulateRequest(data, {
    setup: setup.map((unit) => ({ ...unit, star: unit.star ?? 1 })),
    opts: { seed: 1, critAvg: false, traits: false, targeting: "euclidean", level: 8, ...opts },
  }).rec;
}

test("Boxing Lessons scales team Health by front-row count and Makeshift Armor only affects itemless champions", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    ds.items.Trinket = { id: "Trinket", name: "Trinket", description: "", category: "component", status: "implemented", stats: {} };
    addAugment(ds, "Boxing", { kind: "boxingLessons", hpPerFrontRow: 30 });
    addAugment(ds, "Makeshift", { kind: "makeshiftArmor", armor: 30, magicResist: 30 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 2, row: 4 },
    { name: "Ranger", team: 0, col: 4, row: 4, items: ["Trinket"] },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Boxing", "Makeshift"], []] });
  assert.equal(record.frames[0]!.u["1"]![3], 1060);
  assert.equal(record.frames[0]!.u["1"]![13], 80);
  assert.equal(record.frames[0]!.u["2"]![3], 960);
  assert.equal(record.frames[0]!.u["2"]![13], 50);
});

test("Find Your Center and Verticality apply conditional combat stats", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = ["Shared"];
    ds.champions.ranger!.traits = ["Shared"];
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Center", { kind: "findYourCenter", damageAmp: 0.15, maxHealthPercent: 0.25 });
    addAugment(ds, "Vertical", { kind: "verticality", damage: 0.01, abilityPower: 0.01, armor: 1.5, magicResist: 1.5 });
  });
  const center = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 4 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 3 },
  ], { augments: [["Center"], []] });
  assert.equal(center.frames[0]!.u["1"]![3], 1250);
  assert.equal(center.frames[0]!.u["2"]![3], 900);

  const vertical = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Vertical"], []] });
  assert.equal(vertical.frames[0]!.u["1"]![10], 101);
  assert.equal(vertical.frames[0]!.u["1"]![11], 101);
  assert.equal(vertical.frames[0]!.u["1"]![13], 52);
  assert.equal(vertical.frames[0]!.u["1"]![14], 27);
});

test("Plot Armor raises Armor and Magic Resist after falling below half Health", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 500;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.stats.damage = 400;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Plot", { kind: "plotArmor", baseArmor: 10, baseMagicResist: 10, bonusArmor: 30, bonusMagicResist: 30 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Plot"], []] });
  assert.equal(record.frames[0]!.u["1"]![13], 60);
  const later = record.frames.find((frame) => frame.t >= 1)!.u["1"]!;
  assert.ok(later[2]! <= later[3]! * 0.5);
  assert.equal(later[13], 90);
  assert.equal(later[14], 65);
});

test("Arcane Viktor-y stuns the enemy team at 8 seconds", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.ranger!.stats.damage = 1;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Viktor", { kind: "arcaneViktory", firstDelay: 8, secondDelay: 18, stunDuration: 1.5 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Viktor"], []] });
  const stun = record.ev.find((event) => event.k === "st" && event.name === "stun" && event.tgt === 2);
  assert.ok(stun);
  assert.ok(Math.abs((stun.t ?? 0) - 8) < 0.2);
});

test("live dataset exposes the new combat augment mechanics and counts", () => {
  const boxing = Object.values(dataset.augments).find((augment) => augment.name === "Boxing Lessons");
  assert.equal(boxing?.mechanics?.kind, "boxingLessons");
  assert.equal(boxing?.status, "implemented");
  const jeweled = Object.values(dataset.augments).find((augment) => augment.name === "Jeweled Lotus");
  assert.equal(jeweled?.mechanics?.kind, "jeweledLotus");
  const counts = Object.values(dataset.augments).reduce<Record<string, number>>((result, augment) => {
    result[augment.status] = (result[augment.status] ?? 0) + 1;
    return result;
  }, {});
  assert.ok((counts.partial ?? 0) + (counts.implemented ?? 0) >= 50);
  assert.ok((counts.empty ?? 0) < 347);
});
