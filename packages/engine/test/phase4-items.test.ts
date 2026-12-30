import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import { updateDynamicItems } from "../src/systems/items.ts";
import type { EngineDataset, ItemDefinition, UnitRuntime } from "../src/types.ts";
import { fixtureDataset } from "./fixtures.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

function item(id: string, overrides: Partial<ItemDefinition> = {}): ItemDefinition {
  return { id, name: id, description: "", category: "core", status: "implemented", stats: {}, ...overrides };
}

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

function run(data: EngineDataset, setup: Array<{ name: string; team: 0 | 1; col: number; row: number; star?: 1 | 2 | 3; items?: string[] }>, opts: Record<string, unknown> = {}) {
  return simulateRequest(data, {
    setup: setup.map((unit) => ({ ...unit, star: unit.star ?? 1 })),
    opts: { seed: 1, critAvg: false, traits: false, targeting: "euclidean", level: 8, ...opts },
  }).rec;
}

test("Blue Buff combat-start mana applies as initial mana", () => {
  const data = datasetWith((ds) => {
    ds.items.Blue = item("Blue", { stats: { initialMana: 10 } });
    ds.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Blue"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![4], 10);
});

test("Bramble-style attack damage reduction only reduces attacks", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.stats.initialMana = 100;
    ds.champions.duelist!.stats.mana = 100;
    ds.champions.duelist!.ability.castTime = 0;
    ds.champions.duelist!.ability.effects = [{ kind: "damage", amount: [100, 100, 100], damageType: "physical", targets: "current" }];
    ds.champions.ranger!.ability.canCast = false;
    ds.items.Bramble = item("Bramble", { attackDamageReduction: 0.5 });
  });
  const setup = [
    { name: "Duelist", team: 0 as const, col: 3, row: 6, items: ["Bramble"] },
    { name: "Ranger", team: 1 as const, col: 3, row: 4 },
  ];
  const withItem = run(data, setup);
  const without = run(data, [{ ...setup[0]!, items: [] }, setup[1]!]);
  const attackWith = withItem.ev.find((event) => event.k === "dmg" && event.src === 2 && event.atk)?.v ?? 0;
  const attackWithout = without.ev.find((event) => event.k === "dmg" && event.src === 2 && event.atk)?.v ?? 0;
  assert.ok(attackWith < attackWithout);
  const spellWith = withItem.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab)?.v ?? 0;
  const spellWithout = without.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab)?.v ?? 0;
  assert.equal(spellWith, spellWithout);
});

test("Guinsoo and Radiant Guinsoo use their own per-second Attack Speed rates", () => {
  const data = structuredClone(fixtureDataset);
  data.items.RG = item("RG", { attackSpeedPerSecondPercent: 0.16 });
  const unit = {
    id: "u1",
    items: ["RG"],
    baseAttackSpeed: 1,
    stats: { attackSpeed: 1 },
    guinsooStacks: 0,
    hp: 100,
    deadAt: null,
  } as unknown as UnitRuntime;
  updateDynamicItems([unit], data, 2);
  assert.ok(Math.abs(unit.stats.attackSpeed - 1.32) < 1e-9);
});

test("two Precision items grant the extra 10% Critical Strike Damage", () => {
  const data = datasetWith((ds) => {
    ds.items.JG = item("JG", { triggers: [{ type: "precision" }] });
    ds.items.IE = item("IE", { triggers: [{ type: "precision" }] });
    const blue = ds.champions.duelist!;
    blue.stats.critChance = 1;
    blue.stats.initialMana = 100;
    blue.stats.mana = 100;
    blue.ability.castTime = 0;
    blue.ability.effects = [{ kind: "damage", amount: [100, 100, 100], damageType: "magic", targets: "current" }];
    ds.champions.ranger!.ability.canCast = false;
  });
  const two = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["JG", "IE"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const one = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["JG"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const critTwo = two.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab)?.v ?? 0;
  const critOne = one.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab)?.v ?? 0;
  assert.ok(critTwo > critOne);
});

test("Radiant core items carry implemented triggers from the overlay", () => {
  assert.equal(dataset.items.DA_BlueBuffRadiant?.stats?.initialMana, 20);
  assert.equal(dataset.items.DA_BrambleVestRadiant?.attackDamageReduction, 0.1);
  assert.equal(dataset.items.DA_DragonsClawRadiant?.triggers?.[0]?.percentMaxHealth, 0.05);
  assert.equal(dataset.items.DA_MorellonomiconRadiant?.triggers?.[0]?.percentMaxHealth, 0.02);
  assert.equal(dataset.items.DA_SpearOfShojinRadiant?.manaPerAttack, 10);
  assert.equal(dataset.items.DA_VoidStaffRadiant?.status, "implemented");
  assert.equal(dataset.items.DA_InfinityEdgeRadiant?.triggers?.[0]?.type, "precision");
});

test("item auras apply to matching allied targets", () => {
  const data = datasetWith((ds) => {
    ds.items.Chalice = item("Chalice", {
      aura: { radius: 2, sameRow: true, includeHolder: false, modifier: { percent: { abilityPower: 0.5 } } },
    });
    ds.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Chalice"] },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![11], 100);
  assert.equal(record.frames[0]!.u["2"]![11], 150);
});

test("Archangel and Hand of Justice update stats dynamically", () => {
  const data = structuredClone(fixtureDataset);
  data.items.Archangel = item("Archangel", { abilityPowerPercentPerInterval: 0.2, abilityPowerInterval: 5 });
  const archangelUnit = {
    id: "u1",
    items: ["Archangel"],
    baseAttackSpeed: 1,
    stats: { attackSpeed: 1, abilityPower: 100 },
    guinsooStacks: 0,
    hp: 100,
    deadAt: null,
    championState: {},
  } as unknown as UnitRuntime;
  updateDynamicItems([archangelUnit], data, 5);
  assert.ok(Math.abs(archangelUnit.stats.abilityPower - 120) < 1e-9);
  updateDynamicItems([archangelUnit], data, 10);
  assert.ok(Math.abs(archangelUnit.stats.abilityPower - 144) < 1e-9);

  data.items.HoJ = item("HoJ", { handOfJusticeBonus: { damage: 0.18, abilityPower: 0.18, omnivamp: 0.12 } });
  const hojUnit = {
    id: "u2",
    items: ["HoJ"],
    baseAttackSpeed: 1,
    stats: { attackSpeed: 1, damage: 118, abilityPower: 118, omnivamp: 0.12, hp: 100 },
    hp: 100,
    guinsooStacks: 0,
    deadAt: null,
    championState: {},
  } as unknown as UnitRuntime;
  updateDynamicItems([hojUnit], data, 0);
  assert.ok(Math.abs((hojUnit.stats.damage ?? 0) - 136) < 1e-6);
  assert.ok(Math.abs((hojUnit.stats.abilityPower ?? 0) - 136) < 1e-6);
  assert.ok(Math.abs((hojUnit.stats.omnivamp ?? 0) - 0.12) < 1e-9);
  hojUnit.hp = 40;
  updateDynamicItems([hojUnit], data, 0.1);
  assert.ok(Math.abs((hojUnit.stats.damage ?? 0) - 118) < 1e-6);
  assert.ok(Math.abs((hojUnit.stats.omnivamp ?? 0) - 0.24) < 1e-9);
});

test("Spirit Visage, Steadfast Heart and Hand of Justice dataset definitions are wired", () => {
  assert.equal(dataset.items.DA_SpiritVisage?.triggers?.[0]?.missingHealthPercent, 0.02);
  assert.equal(dataset.items.DA_SpiritVisage_Radiant?.triggers?.[0]?.missingHealthPercent, 0.04);
  assert.deepEqual(dataset.items.DA_SteadfastHeart?.durabilityThreshold, { hpRatio: 0.5, low: 0.05, high: 0.15 });
  assert.deepEqual(dataset.items.DA_SteadfastHeartRadiant?.durabilityThreshold, { hpRatio: 0.5, low: 0.1, high: 0.3 });
  assert.deepEqual(dataset.items.DA_HandOfJustice?.handOfJusticeBonus, { damage: 0.18, abilityPower: 0.18, omnivamp: 0.12 });
  assert.equal(dataset.items.DA_HandOfJusticeRadiant?.status, "implemented");
  assert.equal(dataset.items.DA_ChaliceOfPower?.status, "implemented");
});
