import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { EngineDataset, ItemDefinition } from "../src/types.ts";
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

function item(id: string, overrides: Partial<ItemDefinition> = {}): ItemDefinition {
  return { id, name: id, description: "", category: "component", status: "implemented", ...overrides };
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

test("Glass Cannon trades 20% starting Health for back-row Damage Amp", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Glass", { kind: "glassCannon", damageAmp: 0.16, startHealthPercent: 0.8 });
  });
  const setup = [
    { name: "Ranger", team: 0 as const, col: 3, row: 7 },
    { name: "Duelist", team: 1 as const, col: 3, row: 4 },
  ];
  const withAugment = run(data, setup, { augments: [["Glass"], []] });
  const without = run(data, setup);
  assert.equal(withAugment.frames[0]!.u["1"]![2], 720);
  assert.equal(withAugment.frames[0]!.u["1"]![3], 900);
  const hit = withAugment.ev.find((event) => event.k === "dmg" && event.src === 1 && event.atk)?.v ?? 0;
  const baseHit = without.ev.find((event) => event.k === "dmg" && event.src === 1 && event.atk)?.v ?? 0;
  assert.ok(hit > baseHit);
});

test("Stand United counts active non-unique traits for team Attack Damage and Ability Power", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = ["Alpha"];
    ds.champions.ranger!.traits = ["Alpha"];
    ds.champions.ranger!.ability.canCast = false;
    ds.traits.Alpha = { id: "Alpha", name: "Alpha", description: "", breakpoints: [2], levels: {}, status: "implemented" };
    addAugment(ds, "United", { kind: "standUnited", perTrait: 0.02 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["United"], []], traits: true });
  assert.equal(record.frames[0]!.u["1"]![10], 102);
  assert.equal(record.frames[0]!.u["1"]![11], 102);
});

test("Healing Orbs heals a nearby ally when an enemy dies", async () => {
  const { onAugmentUnitDeath } = await import("../src/augments/registry.ts");
  const data = datasetWith((ds) => {
    addAugment(ds, "Orbs", { kind: "healingOrbs", heal: 250 });
  });
  const ally = { id: "a", team: 0, position: { col: 1, row: 7 }, deadAt: null, hp: 100, stats: { hp: 1000 } } as never;
  const dead = { id: "d", team: 1, position: { col: 2, row: 7 }, deadAt: 1, hp: 0, stats: { hp: 1000 } } as never;
  const heals: Array<[string, string, number]> = [];
  onAugmentUnitDeath(data, [ally, dead] as never, dead, 0, ["Orbs"], 8, new Map(), {
    heal: (source, target, amount) => heals.push([source.id, target.id, amount]),
    applyStatus: () => {},
    damage: () => {},
  });
  assert.deepEqual(heals, [["a", "a", 250]]);
});

test("dataset exposes additional combat augment mechanics", () => {
  for (const [name, kind] of [
    ["Verticality III", "verticality"],
    ["Stand United", "standUnited"],
    ["Bronze For Life", "bronzeForLife"],
    ["Know Your Enemy", "knowYourEnemy"],
    ["Wand Overflow", "wandOverflow"],
    ["Glass Cannon", "glassCannon"],
    ["Healing Orbs", "healingOrbs"],
  ] as const) {
    const augment = Object.values(dataset.augments).find((entry) => entry.name === name);
    assert.equal(augment?.mechanics?.kind, kind, name);
  }
});


test("Group Hug grants adjacent allies Armor/MR and Challenger's Grace gives temporary Attack Speed", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Hug", { kind: "groupHug", amount: 7 });
    addAugment(ds, "Grace", { kind: "challengerGrace", attackSpeed: 0.3, duration: 4 });
  });
  const hug = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Hug"], []] });
  assert.equal(hug.frames[0]!.u["1"]![13], 57);
  assert.equal(hug.frames[0]!.u["1"]![14], 32);
  assert.equal(hug.frames[0]!.u["2"]![13], 57);

  const grace = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Grace"], []] });
  assert.equal(grace.frames[0]!.u["1"]![12], 1.3);
  const later = grace.frames.find((frame) => frame.t >= 4.1)!.u["1"]![12];
  assert.ok(Math.abs((later ?? 0) - 1) < 0.02);
});


test("Fighter Flight gives Fighters/Assassins AS and doubles it below 50% Health", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.role = "Fighter";
    ds.champions.duelist!.stats.hp = 500;
    ds.champions.ranger!.role = "Marksman";
    ds.champions.ranger!.stats.damage = 400;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Flight", { kind: "fighterFlight", attackSpeed: 0.1 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Flight"], []] });
  const start = record.frames.find((frame) => frame.t >= 0.1)!.u["1"]![12]!;
  assert.ok(Math.abs(start - 1.1) < 1e-9);
  const low = record.frames.find((frame) => frame.t >= 0.6)!;
  assert.ok((low.u["1"]![12] ?? 0) > start);
  assert.ok(Math.abs((low.u["1"]![12] ?? 0) - 1.2) < 0.02);
});

test("Clockwork Accelerator grants 12% Attack Speed every 3 seconds", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.ranger!.stats.damage = 1;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Clock", { kind: "clockwork", attackSpeed: 0.12, interval: 3 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Clock"], []] });
  assert.equal(record.frames[0]!.u["1"]![12], 1);
  assert.ok(Math.abs((record.frames.find((frame) => frame.t >= 3.1)!.u["1"]![12] ?? 0) - 1.12) < 0.02);
});

test("Tons of Stats and Retribution definitions are wired", () => {
  const tonsI = Object.values(dataset.augments).find((augment) => augment.name === "Tons of Stats!");
  assert.equal(tonsI?.status, "implemented");
  assert.deepEqual((tonsI?.modifiers as { armor?: number })?.armor, 4);
  const retribution = Object.values(dataset.augments).find((augment) => augment.name === "Retribution");
  assert.equal(retribution?.mechanics?.kind, "retribution");
  assert.equal(retribution?.status, "implemented");
});


test("Hold the Line and Strange Duet apply positional combat stats", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Line", { kind: "holdTheLine", perFront: 0.11 });
    addAugment(ds, "Duet", { kind: "strangeDuet", durability: 0.05, damageAmp: 0.08 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 4 },
    { name: "Duelist", team: 1, col: 3, row: 3 },
  ], { augments: [["Line", "Duet"], []] });
  assert.equal(record.frames[0]!.u["1"]![10], 100);

  const duoData = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Duet", { kind: "strangeDuet", durability: 0.05, damageAmp: 0.08 });
  });
  const duet = run(duoData, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Duet"], []] });
  assert.equal(duet.frames[0]!.u["1"]![10], 100);
});

test("Soul Awakening ramps AD/AP each second and Giant and Mighty adds Health", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.duelist!.stats.damage = 100;
    ds.champions.ranger!.stats.damage = 100;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Soul", { kind: "soulAwakening", perStack: 0.015, maxBonus: 0.1 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Soul"], []] });
  assert.equal(record.frames[0]!.u["1"]![10], 100);
  assert.ok(Math.abs((record.frames.find((frame) => frame.t >= 2.1)!.u["1"]![10] ?? 0) - 103) < 0.01);
  assert.ok(Math.abs((record.frames.find((frame) => frame.t >= 10.1)!.u["1"]![10] ?? 0) - 115) < 0.01);

  for (const name of ["Giant and Mighty", "Hold the Line", "Soul Awakening", "Strange Duet", "Strange Duet III"] as const) {
    const augment = Object.values(dataset.augments).find((entry) => entry.name === name);
    assert.equal(augment?.status, "implemented", name);
  }
});


test("Sweet Treats, item Overflow and Golden Dragon apply item-based bonuses", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    ds.items.Belt = item("Belt", { stats: { hp: 195 } });
    ds.items.BF = item("BF", { stats: { percent: { damage: 0.1 } } });
    ds.items.DA_Artifact_MogulsMail = item("DA_Artifact_MogulsMail", { stats: { hp: 390 } });
    addAugment(ds, "Treats", { kind: "sweetTreats", hpPerItem: 16 });
    addAugment(ds, "BeltOverflow", { kind: "itemOverflow", mode: "health", itemPattern: "Belt", amount: 85 });
    addAugment(ds, "SwordOverflow", { kind: "itemOverflow", mode: "attackSpeed", itemPattern: "BF", amount: 0.04 });
    addAugment(ds, "Golden", { kind: "goldenDragon", hp: 600, durability: 0.15 });
  });
  const treats = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Belt"] },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Treats"], []] });
  assert.equal(treats.frames[0]!.u["1"]![3], 1000 + 195 + 16);
  assert.equal(treats.frames[0]!.u["2"]![3], 900 + 16);

  const overflow = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Belt", "BF"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["BeltOverflow", "SwordOverflow"], []] });
  assert.equal(overflow.frames[0]!.u["1"]![3], 1000 + 195 + 85);
  assert.ok(Math.abs((overflow.frames[0]!.u["1"]![12] ?? 0) - 1.04) < 1e-9);

  const golden = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["DA_Artifact_MogulsMail"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Golden"], []] });
  assert.equal(golden.frames[0]!.u["1"]![3], 1000 + 390 + 600);
});

test("Baron's Lair ramps team AD/AP every second after 8 seconds", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.duelist!.stats.damage = 100;
    ds.champions.ranger!.stats.damage = 100;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Lair", { kind: "baronsLair", perSecond: 0.04 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Lair"], []] });
  assert.ok(Math.abs((record.frames.find((frame) => frame.t >= 8.1)!.u["1"]![10] ?? 0) - 104) < 0.01);
  assert.ok(Math.abs((record.frames.find((frame) => frame.t >= 9.1)!.u["1"]![10] ?? 0) - 108) < 0.01);
});


test("Previously partial combat augments are marked implemented", () => {
  for (const name of ["Crit Rune", "Glass Cannon", "Cry Me A River", "Cybernetic Implants", "Double Trouble", "Gilded Steel", "Late Game Scaling", "Legion Of Threes", "Light up the Sky", "Solo Plate", "Wand Overflow", "Bronze For Life II"]) {
    const augment = Object.values(dataset.augments).find((entry) => entry.name === name);
    assert.equal(augment?.status, "implemented", name);
  }
});


test("It's Me, Baby buffs the championship hex; Mad Science splits huge and tiny allies", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Baby", { kind: "itsMeBaby", damageAmp: 0.15, attackSpeed: 0.15 });
    addAugment(ds, "Mad", { kind: "madScience" });
  });
  const baby = run(data, [
    { name: "Duelist", team: 0, col: 6, row: 7 },
    { name: "Ranger", team: 0, col: 0, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Baby"], []] });
  assert.ok(Math.abs((baby.frames[0]!.u["1"]![12] ?? 0) - 1.15) < 1e-9);
  const babyAttack = baby.ev.find((event) => event.k === "dmg" && event.src === 1 && event.atk);
  assert.equal(babyAttack?.v, 75);
  const plain = run(data, [
    { name: "Duelist", team: 0, col: 6, row: 7 },
    { name: "Ranger", team: 0, col: 0, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(plain.ev.find((event) => event.k === "dmg" && event.src === 1 && event.atk)?.v, 65);

  const mad = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Mad"], []] });
  assert.equal(mad.frames[0]!.u["1"]![3], 1000);
  assert.ok(Math.abs((mad.frames[0]!.u["1"]![12] ?? 0) - 1.2) < 1e-9);
  assert.equal(mad.frames[0]!.u["2"]![3], 1008);
  assert.ok(Math.abs((mad.frames[0]!.u["2"]![10] ?? 0) - 108) < 0.01);
});

test("Celestial Blessing converts overheal into a capped shield", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.initialMana = 100;
    ds.champions.duelist!.stats.mana = 100;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.duelist!.ability.castTime = 0;
    ds.champions.duelist!.ability.effects = [{ kind: "heal", amount: { ap: 5 }, targets: "self" }];
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.ranger!.stats.damage = 1;
    ds.champions.ranger!.ability.canCast = false;
    addAugment(ds, "Celestial", { kind: "celestialBlessing", omnivamp: 0.12, healOverflowShieldCap: 200 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Celestial"], []], maxTime: 2 });
  const shield = record.ev.find((event) => event.k === "shield" && event.tgt === 1);
  assert.ok(shield);
  assert.ok((shield.v ?? 0) > 190 && (shield.v ?? 0) <= 200.01, `shield ${shield.v}`);
});

test("Spirit of Redemption heals nearby allies every 5 seconds; Submit to the Pit ramps front row", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.ranger!.stats.damage = 100;
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.items.SpiritVisage = item("SpiritVisage", { stats: {} });
    addAugment(ds, "Spirit", { kind: "spiritOfRedemption", interval: 5, healPercent: 0.08 });
    addAugment(ds, "Pit", { kind: "submitToThePit", perSecond: 0.03 });
  });
  const spirit = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5, items: ["SpiritVisage"] },
    { name: "Ranger", team: 0, col: 4, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 3 },
  ], { augments: [["Spirit"], []], maxTime: 6 });
  assert.ok(spirit.ev.some((event) => event.k === "heal" && event.tag === "spirit of redemption" && event.tgt === 1));

  const pit = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Pit"], []], maxTime: 2 });
  const latePit = pit.frames.find((frame) => frame.t >= 2.1)!.u;
  assert.ok(Math.abs((latePit["1"]![10] ?? 0) - 1.06) < 0.01);
  assert.equal(latePit["2"]![10], 100);
  assert.equal(latePit["3"]![10], 1);
});


test("Battle of the Bands grants team AD/AP only with two active Bands", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = ["Boy Band"];
    ds.champions.ranger!.traits = ["One Monster Band"];
    ds.champions.ranger!.ability.canCast = false;
    ds.traits["Boy Band"] = { id: "Boy Band", name: "Boy Band", description: "", breakpoints: [1], levels: { 1: {} } };
    ds.traits["One Monster Band"] = { id: "One Monster Band", name: "One Monster Band", description: "", breakpoints: [1], levels: { 1: {} } };
    addAugment(ds, "Bands", { kind: "battleOfTheBands", percent: 0.18 });
  });
  const both = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Bands"], []] });
  assert.ok(Math.abs((both.frames[0]!.u["1"]![10] ?? 0) - 118) < 0.01);
  assert.ok(Math.abs((both.frames[0]!.u["1"]![11] ?? 0) - 118) < 0.01);

  const one = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Duelist", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { augments: [["Bands"], []] });
  assert.equal(one.frames[0]!.u["1"]![10], 100);
});

test("Electrocharge zaps enemies near an ally after every 4 attacks taken", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    for (const champion of Object.values(ds.champions)) {
      champion.stats.hp = 1_000_000;
      champion.stats.damage = 10;
    }
    addAugment(ds, "Charge", { kind: "electrocharge", base: 25, max: 80, every: 4, radius: 1, cooldown: 1 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
    { name: "Duelist", team: 1, col: 4, row: 5 },
  ], { augments: [["Charge"], []], maxTime: 8 });
  const zaps = record.ev.filter((event) => event.k === "dmg" && event.tag === "Electrocharge");
  assert.ok(zaps.length > 0);
  assert.ok(zaps.every((event) => event.type === "magic" && (event.v ?? 0) > 0));
});

test("The Tower zaps the 3 nearest enemies every 4 seconds for 5% max Health true damage", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.duelist!.stats.hp = 1_000_000;
    ds.champions.ranger!.stats.hp = 1_000_000;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.ranger!.stats.damage = 1;
    addAugment(ds, "Tower", { kind: "theTower", interval: 4, targets: 3, percentMaxHealth: 0.05 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
    { name: "Duelist", team: 1, col: 4, row: 4 },
    { name: "Ranger", team: 1, col: 2, row: 4 },
  ], { augments: [["Tower"], []], maxTime: 4.5 });
  const zaps = record.ev.filter((event) => event.k === "dmg" && event.tag === "The Tower" && Math.abs(event.t - 4) < 1e-6);
  assert.equal(zaps.length, 3);
  for (const zap of zaps) {
    assert.equal(zap.type, "true");
    assert.equal(zap.v, 50_000);
  }
});

test("Our Hearts Aligned shields Ionic Spark champions at 650 collective Mana spent", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = ["Ionic Spark"];
    ds.champions.ranger!.traits = ["Ionic Spark"];
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.duelist!.stats.initialMana = 650;
    ds.champions.duelist!.stats.mana = 650;
    ds.champions.duelist!.stats.damage = 1;
    ds.champions.ranger!.stats.hp = 100_000;
    ds.champions.ranger!.stats.damage = 1;
    ds.champions.duelist!.ability.castTime = 0;
    ds.champions.duelist!.ability.effects = [];
    addAugment(ds, "Hearts", { kind: "ourHeartsAligned", manaThreshold: 650, shieldPercent: 0.1, duration: 6 });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Hearts"], []], maxTime: 1 });
  const shield = record.ev.find((event) => event.k === "shield" && event.tgt === 1);
  assert.ok(shield);
  assert.ok(Math.abs((shield.v ?? 0) - 100) < 0.01);
  assert.equal(shield.dur, 6);
});

test("Deadlier Blades and Deadlier Caps stack holder stats on takedown", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.duelist!.stats.hp = 100_000;
    ds.champions.duelist!.stats.damage = 1000;
    ds.champions.ranger!.stats.hp = 10;
    ds.champions.ranger!.stats.damage = 1;
    ds.items.Deathblade = item("Deathblade", { stats: {} });
    ds.items.RabadonsDeathcap = item("RabadonsDeathcap", { stats: {} });
    addAugment(ds, "Blades", { kind: "deadlierBlades" });
    addAugment(ds, "Caps", { kind: "deadlierCaps" });
  });
  const blades = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Deathblade"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Blades"], []] });
  const lastBlades = blades.frames.at(-1)!;
  assert.ok(Math.abs((lastBlades.u["1"]![10] ?? 0) - 1010) < 0.01);
  assert.equal(lastBlades.u["1"]![11], 100);

  const caps = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["RabadonsDeathcap"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { augments: [["Caps"], []] });
  const lastCaps = caps.frames.at(-1)!;
  assert.ok(Math.abs((lastCaps.u["1"]![11] ?? 0) - 101) < 0.01);
});
