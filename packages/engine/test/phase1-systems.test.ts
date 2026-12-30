import assert from "node:assert/strict";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord } from "../src/contracts.ts";
import type { EngineDataset, ItemDefinition, ItemTrigger, TraitDefinition } from "../src/types.ts";
import { fixtureDataset } from "./fixtures.ts";

function datasetWith(mutator: (dataset: EngineDataset) => void): EngineDataset {
  const data = structuredClone(fixtureDataset);
  for (const champion of Object.values(data.champions)) {
    champion.stats.critChance = 0;
    champion.stats.armor = 50;
    champion.stats.magicResist = 25;
  }
  mutator(data);
  return data;
}

function item(id: string, triggers: ItemTrigger[], stats: ItemDefinition["stats"] = {}): ItemDefinition {
  return { id, name: id, description: "", category: "core", status: "implemented", triggers, stats };
}

function trait(id: string, overrides: Partial<TraitDefinition>): TraitDefinition {
  return { id, name: id, description: "", breakpoints: [1], levels: {}, status: "implemented", ...overrides };
}

function run(data: EngineDataset, setup: Array<{ name: string; team: 0 | 1; col: number; row: number; star?: 1 | 2 | 3; items?: string[] }>, opts: Record<string, unknown> = {}): CombatRecord {
  return simulateRequest(data, {
    setup: setup.map((unit) => ({ ...unit, star: unit.star ?? 1 })),
    opts: { seed: 1, critAvg: false, traits: true, targeting: "euclidean", level: 8, ...opts },
  }).rec;
}

test("statusModifiers reduce outgoing damage and restore stats when the status expires", () => {
  const data = datasetWith((dataset) => {
    const blue = dataset.champions.duelist!;
    blue.stats.hp = 1000;
    blue.stats.initialMana = 100;
    blue.stats.mana = 100;
    blue.ability.castTime = 0;
    blue.ability.effects = [{
      kind: "status",
      statusName: "Weaken",
      duration: 0.6,
      targets: "allEnemies",
      statusModifiers: { damageAmp: -0.5 },
    }];
    dataset.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const hits = record.ev.filter((e) => e.k === "dmg" && e.src === 2 && e.atk);
  assert.ok(hits.length >= 2);
  assert.ok((hits[0]!.v ?? 0) < (hits[hits.length - 1]!.v ?? 0), "weakened hit should be lower than later hit");
  assert.equal(hits[0]!.v, 30); // 90 * (1 - 0.5) * armor50 mitigation -> 30
  assert.equal(hits[hits.length - 1]!.v, 60);
});

test("percent statusModifiers shred magic resist and restore it on expiry", () => {
  const data = datasetWith((dataset) => {
    const blue = dataset.champions.duelist!;
    blue.stats.hp = 1000;
    blue.stats.initialMana = 100;
    blue.stats.mana = 100;
    blue.ability.castTime = 0;
    blue.ability.effects = [
      { kind: "status", statusName: "Shred", duration: 0.5, targets: "current", statusModifiers: { percent: { magicResist: -0.5 } } },
      { kind: "damage", amount: [200, 200, 200], damageType: "magic", targets: "current" },
    ];
    dataset.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  const spell = record.ev.find((e) => e.k === "dmg" && e.src === 1 && e.ab);
  assert.equal(spell?.v, 180); // 200 * 100 / 112.5, rounded to 5
  const later = record.frames.find((frame) => frame.t >= 0.7)!.u["2"]!;
  assert.equal(later[14], 25); // magic resist restored
});

test("low-health item triggers grant shields once and initial mana stats apply", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.stats.hp = 100;
    dataset.champions.ranger!.stats.damage = 30;
    dataset.items.BT = item("BT", [{
      type: "lowHealth", hpRatio: 0.5, oncePerCombat: true,
      shieldPercentMaxHealth: 0.25, shieldDuration: 999, omnivamp: 0.15,
    }]);
    dataset.items.Vow = item("Vow", [{
      type: "lowHealth", hpRatio: 0.4, oncePerCombat: true, mana: 15,
      shieldPercentMaxHealth: 0.2, shieldDuration: 4,
    }], { initialMana: 20 });
  });
  const bt = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["BT"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const shields = bt.ev.filter((e) => e.k === "shield" && e.tgt === 1);
  assert.equal(shields.length, 1);
  assert.equal(shields[0]!.v, 25);

  const vow = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Vow"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(vow.frames[0]!.u["1"]![4], 20);
  assert.ok(vow.ev.some((e) => e.k === "shield" && e.tgt === 1 && e.v === 20));
});

test("item burn-on-damage, thorns, periodic heal and precision work", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.stats.hp = 1000;
    dataset.champions.duelist!.stats.initialMana = 100;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.stats.critChance = 1;
    dataset.champions.duelist!.ability.castTime = 0;
    dataset.champions.duelist!.ability.effects = [
      { kind: "damage", amount: [100, 100, 100], damageType: "magic", targets: "current" },
    ];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.champions.ranger!.stats.damage = 40;
    dataset.items.Morello = item("Morello", [{ type: "burnOnDamage", duration: 5 }]);
    dataset.items.Claw = item("Claw", [{ type: "periodicHeal", interval: 1, percentMaxHealth: 0.03 }], { hp: 100 });
    dataset.items.JG = item("JG", [{ type: "precision" }]);
    dataset.items.Thorns = item("Thorns", [{ type: "thorns", damage: 100, cooldown: 2, radius: 1 }]);
  });
  const cheap = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Morello"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  assert.ok(cheap.ev.some((e) => e.k === "st" && e.name === "burn" && e.tgt === 2));
  assert.ok(cheap.ev.some((e) => e.k === "st" && e.name === "wound" && e.tgt === 2));

  const crit = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["JG"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  const critAbility = crit.ev.find((e) => e.k === "dmg" && e.src === 1 && e.ab);
  assert.equal(critAbility?.crit, true);
  assert.ok((critAbility?.v ?? 0) > 80, "precise magic damage should crit");

  const thorns = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Thorns"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  assert.ok(thorns.ev.some((e) => e.k === "dmg" && e.src === 1 && e.tgt === 2 && e.type === "magic" && e.v === 80));

  const heal = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Claw"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  assert.ok(heal.ev.some((e) => e.k === "heal" && e.src === 1 && e.tgt === 1 && e.t >= 1));
});

test("Juggernaut trait applies missing-health durability, Classical adds Damage Amp, Swiftstriker ramps AS and Disco reaches Fever", () => {
  const jug = datasetWith((dataset) => {
    dataset.traits.Juggernaut = trait("Juggernaut", { mechanics: { kind: "juggernaut", tiers: [[0.2, 0.5]] } });
    dataset.champions.duelist!.traits.push("Juggernaut");
    dataset.champions.ranger!.ability.canCast = false;
  });
  const base = run(datasetWith((dataset) => { dataset.champions.ranger!.ability.canCast = false; }), [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  const jugged = run(jug, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok((jugged.ev.find((e) => e.k === "dmg" && e.src === 2 && e.atk)?.v ?? 0) < (base.ev.find((e) => e.k === "dmg" && e.src === 2 && e.atk)?.v ?? 0));

  const classicalData = datasetWith((dataset) => {
    dataset.traits.Classical = trait("Classical", { mechanics: { kind: "classical", tiers: [0.2] } });
    dataset.champions.duelist!.traits.push("Classical");
    dataset.champions.duelist!.stats.initialMana = 100;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.ability.castTime = 0;
    dataset.champions.duelist!.ability.effects = [{ kind: "damage", amount: [100, 100, 100], damageType: "magic", targets: "current" }];
    dataset.champions.ranger!.ability.canCast = false;
  });
  const classical = run(classicalData, [
    { name: "Duelist", team: 0, col: 3, row: 6 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok((classical.ev.find((e) => e.k === "dmg" && e.src === 1 && e.ab)?.v ?? 0) > 80);

  const swiftData = datasetWith((dataset) => {
    dataset.traits.Swiftstriker = trait("Swiftstriker", { breakpoints: [2], mechanics: { kind: "swiftstriker", tiers: [0.1] } });
    dataset.champions.duelist!.traits.push("Swiftstriker");
    dataset.champions.ranger!.traits.push("Swiftstriker");
  });
  const swift = run(swiftData, [
    { name: "Duelist", team: 0, col: 2, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  const early = swift.frames.find((frame) => frame.t >= 1.5)!.u["1"]![12]!;
  const late = swift.frames.find((frame) => frame.t >= 2.1)!.u["1"]![12]!;
  assert.ok(late > early, "Swiftstriker should ramp attack speed every 2s");

  const discoData = datasetWith((dataset) => {
    dataset.traits.Disco = trait("Disco", { unique: true, mechanics: { kind: "disco", castsToFever: 2, attackSpeedBonus: 1.25 } });
    dataset.champions.duelist!.traits.push("Disco");
    dataset.champions.duelist!.stats.initialMana = 0;
    dataset.champions.duelist!.stats.mana = 0;
    dataset.champions.duelist!.ability.castTime = 0;
    dataset.champions.duelist!.ability.effects = [];
  });
  const disco = run(discoData, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const baseAS = disco.frames[0]!.u["1"]![12]!;
  const feverAS = disco.frames.find((frame) => frame.t >= 0.2)!.u["1"]![12]!;
  assert.ok(feverAS > baseAS, "Disco Fever should raise team attack speed");
});


test("per-star statusModifiers pick the caster's star level and restore on expiry", () => {
  const data = datasetWith((dataset) => {
    const blue = dataset.champions.duelist!;
    blue.stats.hp = 1000;
    blue.stats.initialMana = 100;
    blue.stats.mana = 100;
    blue.ability.castTime = 0;
    blue.ability.effects = [{
      kind: "status",
      statusName: "Armor Break",
      duration: 0.5,
      targets: "current",
      statusModifiers: [{ armor: -10 }, { armor: -20 }, { armor: -30 }],
    }];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.champions.ranger!.stats.hp = 3000;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 3 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { traits: false });
  assert.equal(record.frames.find((frame) => frame.t >= 0.1)!.u["2"]![13], 20);
  assert.equal(record.frames.find((frame) => frame.t >= 0.7)!.u["2"]![13], 50);
});
