import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import { updateDynamicItems } from "../src/systems/items.ts";
import { initializeUnits } from "../src/systems/modifiers.ts";
import type { EngineDataset, ItemDefinition, UnitRuntime } from "../src/types.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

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

test("champion mana regen overrides stack with item mana regen instead of overwriting it", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.manaRegenOverride = 2;
    ds.items.Mana = item("Mana", { stats: { manaRegen: 6 } });
  });
  const { units } = initializeUnits(
    data,
    [
      { championId: "duelist", team: 0, position: { col: 3, row: 7 }, items: ["Mana"] },
      { championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
    fixtureInput().options,
  );
  assert.equal(units[0]!.stats.manaRegen, 8);
});

test("Blighting Jewel shreds Magic Resist on magic hits and grants Mana when it reaches zero", () => {
  const data = datasetWith((ds) => {
    ds.items.Blight = item("Blight", {
      magicResistShredPerHit: 2,
      magicResistShredManaGain: 2,
      magicResistShredDotCooldown: 0.5,
    });
    const duelist = ds.champions.duelist!;
    duelist.stats.initialMana = 100;
    duelist.stats.mana = 100;
    duelist.stats.attackSpeed = 0.1;
    duelist.ability.castTime = 0;
    duelist.ability.effects = [{ kind: "damage", amount: [10, 10, 10], damageType: "magic", targets: "current", repeat: 3 }];
    const ranger = ds.champions.ranger!;
    ranger.stats.hp = 100000;
    ranger.stats.magicResist = 4;
    ranger.stats.damage = 0;
    ranger.stats.attackSpeed = 0.1;
    ranger.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Blight"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["2"]![14], 4);
  assert.equal(record.frames.at(-1)!.u["2"]![14], 0);
  assert.ok((record.frames.at(-1)!.u["1"]![4] ?? 0) >= 2, "holder should gain Mana once target Magic Resist is zero");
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
  assert.ok(Math.abs(archangelUnit.stats.abilityPower - 140) < 1e-9);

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
  updateDynamicItems([hojUnit], data, 0.1);
  assert.ok(Math.abs((hojUnit.stats.damage ?? 0) - 136) < 1e-6);
  assert.ok(Math.abs((hojUnit.stats.abilityPower ?? 0) - 136) < 1e-6);
  hojUnit.hp = 40;
  updateDynamicItems([hojUnit], data, 0.1);
  assert.ok(Math.abs((hojUnit.stats.damage ?? 0) - 118) < 1e-6);
  assert.ok(Math.abs((hojUnit.stats.omnivamp ?? 0) - 0.24) < 1e-9);
});

test("Deathblade and Rabadon also multiply dynamic item stacks", () => {
  const data = structuredClone(fixtureDataset);
  data.items.Archangel = item("Archangel", { abilityPowerPercentPerInterval: 0.2, abilityPowerInterval: 5 });
  const unit = {
    id: "u1",
    items: ["Archangel"],
    baseAttackSpeed: 1,
    stats: { attackSpeed: 1, abilityPower: 184 },
    adMultiplier: 1.15,
    apMultiplier: 1.15,
    guinsooStacks: 0,
    hp: 100,
    deadAt: null,
    championState: {},
  } as unknown as UnitRuntime;
  updateDynamicItems([unit], data, 5);
  assert.ok(Math.abs(unit.stats.abilityPower - (184 + 20 * 1.15)) < 1e-9);
});

test("Deathblade and Rabadon multiply total AD and AP after percent stats", () => {
  const data = datasetWith((ds) => {
    ds.items.DB = item("DB", { stats: { percent: { damage: 0.6 } }, adMultiplier: 1.15 });
    ds.items.RD = item("RD", { stats: { percent: { abilityPower: 0.6 } }, apMultiplier: 1.15 });
    ds.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["DB", "RD"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![10], 184);
  assert.equal(record.frames[0]!.u["1"]![11], 184);
});

test("live item stat blocks include AD/AP percentages, HoJ crit/mana, and 19.2 values", () => {
  const bloodthirster = dataset.items.DA_Bloodthirster!.stats!;
  assert.equal(bloodthirster.percent?.damage, 0.15);
  assert.equal(bloodthirster.percent?.abilityPower, 0.15);
  assert.equal(bloodthirster.omnivamp, 0.2);
  assert.equal(bloodthirster.damage, undefined);
  assert.equal(dataset.items.DA_SteraksGage!.stats!.percent?.damage, 0.45);
  assert.equal(dataset.items.DA_HextechGunblade!.stats!.percent?.damage, 0.2);
  assert.equal(dataset.items.DA_HextechGunblade!.stats!.omnivamp, 0.15);
  assert.equal(dataset.items.DA_HandOfJustice!.stats!.critChance, 0.2);
  assert.equal(dataset.items.DA_HandOfJustice!.stats!.manaRegen, 1);
  assert.equal(dataset.items.DA_BlueBuff!.stats!.percent?.damage, 0.15);
  assert.equal(dataset.items.DA_NashorsTooth!.stats!.percent?.attackSpeed, 0.15);
  assert.equal(dataset.items.DA_RanduinsOmen!.stats!.armor, 40);
  assert.equal(dataset.items.DA_RanduinsOmen!.aura?.modifier.armor, 40);
  assert.equal(dataset.items.DA_Deathblade!.adMultiplier, 1.15);
  assert.equal(dataset.items.DA_RabadonsDeathcap!.apMultiplier, 1.15);
  assert.equal(dataset.items.DA_Artifact_BlightingJewel?.magicResistShredPerHit, 2);
  assert.equal(dataset.items.DA_Artifact_BlightingJewel?.magicResistShredManaGain, 2);
  assert.equal(dataset.items.DA_Artifact_BlightingJewel?.magicResistShredDotCooldown, 0.5);
  assert.equal(dataset.items.DA_Artifact_BlightingJewel?.status, "implemented");
  assert.deepEqual(dataset.traits.Pentakill?.breakpoints, [3, 5, 7]);
  assert.deepEqual(dataset.traits.Heartsteel?.breakpoints, [1, 3, 5, 7]);
  assert.deepEqual(dataset.traits["True Damage"]?.breakpoints, [3, 5]);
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

test("Adaptive Helm multiplies all mana gains and applies role bonuses", () => {
  const data = datasetWith((ds) => {
    ds.items.Adaptive = item("Adaptive", {
      stats: { magicResist: 20, manaRegen: 3 },
      manaGainMultiplier: 0.15,
      adaptiveRoleBonus: { tankFighter: { armor: 35, magicResist: 35 }, other: { damage: 0.1, abilityPower: 0.1 } },
    });
    ds.champions.duelist!.stats.initialMana = 0;
    ds.champions.duelist!.stats.mana = 100;
    ds.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Adaptive"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![11], 110);
  const two = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Adaptive"] },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  const attack = two.ev.find((event) => event.k === "attack" && event.u === 1);
  assert.ok(attack);
  const later = two.frames.find((frame) => frame.t >= 1)!.u["1"]![4] ?? 0;
  assert.ok(later > 7, "Adaptive Helm should amplify attack and regen mana");
});

test("Quicksilver blocks CC for its duration and stacks Attack Speed", () => {
  const data = datasetWith((ds) => {
    ds.items.Quick = item("Quick", { ccImmuneDuration: 5, attackSpeedPerSecondPercent: 0.03, stats: { magicResist: 20 } });
    ds.champions.duelist!.ability.canCast = false;
    const ranger = ds.champions.ranger!;
    ranger.stats.initialMana = 100;
    ranger.stats.mana = 100;
    ranger.ability.castTime = 0;
    ranger.ability.effects = [{ kind: "stun", duration: 2, targets: "current" }];
  });
  const setup = [
    { name: "Duelist", team: 0 as const, col: 3, row: 5, items: ["Quick"] },
    { name: "Ranger", team: 1 as const, col: 3, row: 4 },
  ];
  const protectedRun = run(data, setup);
  const unprotected = run(data, [{ ...setup[0]!, items: [] }, setup[1]!]);
  const earlyStun = (record: typeof protectedRun) =>
    record.ev.some((event) => event.k === "status" && event.tgt === 1 && event.name === "Stun" && event.t < 5);
  assert.equal(earlyStun(protectedRun), false);
  assert.ok(earlyStun(unprotected));
  const early = protectedRun.frames.find((frame) => frame.t >= 0.1)!.u["1"]![12]!;
  const late = protectedRun.frames.find((frame) => frame.t >= 3)!.u["1"]![12]!;
  assert.ok(late > early);
});

test("Kraken's Fury and Titan's Resolve stack on attacks and at full stacks", () => {
  const data = datasetWith((ds) => {
    ds.items.Kraken = item("Kraken", {
      stats: { magicResist: 20, percent: { attackSpeed: 0.1, damage: 0.1 } },
      krakenStacks: { maxStacks: 15, damagePerStackPercent: 0.035, bonusAttackSpeedPercent: 0.15 },
    });
    ds.items.Titan = item("Titan", {
      stats: { armor: 20, percent: { attackSpeed: 0.1 } },
      titanResolve: { maxStacks: 25, adapPerStackPercent: 0.02, maxHealthMultiplier: 1.15 },
    });
    ds.champions.ranger!.ability.canCast = false;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Kraken", "Titan"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const attacks = record.ev.filter((event) => event.k === "attack" && event.u === 1).length;
  assert.ok(attacks > 0);
  const first = record.ev.find((event) => event.k === "attack" && event.u === 1)!;
  const after = record.frames.find((frame) => frame.t >= first.t + 0.5)!;
  assert.ok(after.u["1"]![10]! > record.frames[0]!.u["1"]![10]!);
  assert.ok(after.u["1"]![11]! > record.frames[0]!.u["1"]![11]!);
});

test("new item fields are present on the live dataset", () => {
  assert.equal(dataset.items.DA_AdaptiveHelm?.manaGainMultiplier, 0.15);
  assert.equal(dataset.items.DA_AdaptiveHelm_Radiant?.adaptiveRoleBonus?.other.damage, 0.35);
  assert.equal(dataset.items.DA_Quicksilver?.ccImmuneDuration, 18);
  assert.equal(dataset.items.DA_KrakensFury?.krakenStacks?.maxStacks, 15);
  assert.deepEqual(dataset.items.DA_TitansResolve?.titanResolve, { maxStacks: 25, adapPerStackPercent: 0.02, maxHealthMultiplier: 1.15 });
});

test("Evenshroud applies timed resists and a sunder aura", () => {
  const data = datasetWith((ds) => {
    ds.items.Evenshroud = item("Evenshroud", {
      stats: { magicResist: 20, hp: 325 },
      sunderPercent: 0.3,
      sunderDuration: 0.6,
      sunderAura: true,
      auraRadius: 2,
      timedResistBuff: { armor: 15, magicResist: 15, duration: 1 },
    });
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.ranger!.stats.hp = 5000;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Evenshroud"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok(record.ev.some((event) => event.k === "st" && event.name === "sunder" && event.tgt === 2));
  const startArmor = record.frames[0]!.u["1"]![13]!;
  const laterArmor = record.frames.find((frame) => frame.t >= 1.2)!.u["1"]![13]!;
  assert.ok(laterArmor < startArmor, "timed Evenshroud resists should expire");
});

test("Ionic Spark damages an enemy caster based on Mana spent", () => {
  const data = datasetWith((ds) => {
    ds.items.Ionic = item("Ionic", {
      stats: { hp: 455, magicResist: 35, percent: { abilityPower: 0.15 } },
      shredPercent: 0.3,
      shredDuration: 0.6,
      shredAura: true,
      auraRadius: 2,
      enemyCastDamageManaPercent: 1.5,
    });
    ds.champions.duelist!.ability.canCast = false;
    const ranger = ds.champions.ranger!;
    ranger.stats.initialMana = 100;
    ranger.stats.mana = 100;
    ranger.ability.castTime = 0;
    ranger.ability.effects = [];
    ranger.stats.hp = 5000;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 6, items: ["Ionic"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok(record.ev.some((event) => event.k === "st" && event.name === "shred" && event.tgt === 2));
  const proc = record.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "Ionic Spark");
  assert.equal(proc?.v, 130); // 150 raw, 25 MR shredded 30% -> 15 MR
});

test("Evenshroud and Ionic Spark radiant fields are wired in the dataset", () => {
  assert.equal(dataset.items.DA_Evenshroud?.sunderAura, true);
  assert.equal(dataset.items.DA_EvenshroudRadiant?.auraRadius, 3);
  assert.deepEqual(dataset.items.DA_Evenshroud?.timedResistBuff, { armor: 15, magicResist: 15, duration: 15 });
  assert.equal(dataset.items.DA_IonicSpark?.shredAura, true);
  assert.equal(dataset.items.DA_IonicSpark?.enemyCastDamageManaPercent, 1.5);
  assert.equal(dataset.items.DA_IonicSparkRadiant?.enemyCastDamageManaPercent, 3);
});

test("Hullcrusher isolated bonus applies when no adjacent ally exists", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.items.Hull = item("Hull", {
      stats: { armor: 60, hp: 650 },
      isolatedBonus: { hp: 500, damagePercent: 0.15, abilityPowerPercent: 0.15 },
    });
  });
  const isolated = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Hull"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(isolated.frames[0]!.u["1"]![3], 2150);
  assert.equal(isolated.frames[0]!.u["1"]![10], 115);
  assert.equal(isolated.frames[0]!.u["1"]![11], 115);
  const adjacent = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Hull"] },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(adjacent.frames[0]!.u["1"]![3], 1650);
});

test("Statikk Shiv and Titanic Hydra add their attack proc damage", () => {
  const data = datasetWith((ds) => {
    ds.champions.duelist!.traits = [];
    ds.champions.ranger!.traits = [];
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.items.Shiv = item("Shiv", {
      stats: { percent: { attackSpeed: 0.4, abilityPower: 0.25 } },
      everyNthAttackMagic: { every: 1, flat: 50, apPercent: 0, targets: 1 },
    });
    ds.items.Hydra = item("Hydra", {
      stats: { hp: 390, percent: { damage: 0.2, attackSpeed: 0.2 } },
      attackCleave: { maxHealthPercent: 0.02, damagePercent: 0.04 },
    });
  });
  const shiv = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Shiv"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok(shiv.ev.some((event) => event.k === "dmg" && event.src === 1 && event.tag === "Statikk Shiv"));
  const hydra = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Hydra"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.ok(hydra.ev.some((event) => event.k === "dmg" && event.src === 1 && event.tag === "Titanic Hydra"));
});

test("new artifact hooks and emblems are marked on the live dataset", () => {
  assert.equal(dataset.items.DA_Artifact_InfinityForce?.status, "implemented");
  assert.equal(dataset.items.DA_Artifact_Hullcrusher?.isolatedBonus?.hp, 500);
  assert.equal(dataset.items.DA_Artifact_StatikkShiv?.everyNthAttackMagic?.every, 3);
  assert.equal(dataset.items.DA_Artifact_TitanicHydra?.attackCleave?.maxHealthPercent, 0.02);
  assert.equal(dataset.items.DA_Artifact_ZhonyasParadox?.triggers?.[0]?.invulnerableDuration, 3);
  assert.equal(dataset.items.DA_Artifact_SnipersFocus?.distanceDamageAmp?.amp, 0.4);
  assert.equal(dataset.items.DA_Arcanist19_Emblem?.status, "implemented");
  assert.equal(dataset.items.DA_TrueDamage19_Emblem?.status, "implemented");
});


test("Silvermere Dawn locks Attack Speed, grants stun immunity and stuns on attack", () => {
  const data = datasetWith((ds) => {
    ds.items.Silver = item("Silver", {
      stats: { armor: 30, magicResist: 30, percent: { damage: 1.5 } },
      stunImmune: true,
      attackStunDuration: 0.8,
      attackSpeedCap: 0.5,
    });
    ds.champions.duelist!.ability.canCast = false;
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.ranger!.stats.initialMana = 100;
    ds.champions.ranger!.stats.mana = 100;
    ds.champions.ranger!.ability.castTime = 0;
    ds.champions.ranger!.ability.effects = [{ kind: "stun", duration: 2, targets: "current" }];
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5, items: ["Silver"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![12], 0.5);
  assert.equal(record.ev.some((event) => event.k === "st" && event.tgt === 1), false);
  assert.ok(record.ev.some((event) => event.k === "st" && event.name === "stun" && event.tgt === 2));
});

test("Manazane grants 110 Mana over 5 seconds after the first cast", () => {
  const data = datasetWith((ds) => {
    ds.items.Mana = item("Mana", { firstCastMana: { total: 110, duration: 5 } });
    ds.champions.duelist!.stats.initialMana = 1000;
    ds.champions.duelist!.stats.mana = 1000;
    ds.champions.duelist!.stats.hp = 100000;
    ds.champions.duelist!.ability.castTime = 0;
    ds.champions.duelist!.ability.effects = [];
    ds.champions.ranger!.stats.hp = 100000;
    ds.champions.ranger!.stats.damage = 1;
    ds.champions.ranger!.ability.canCast = false;
    ds.champions.duelist!.stats.damage = 1;
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, items: ["Mana"] },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { maxTime: 8 });
  const baseline = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ], { maxTime: 8 });
  const manaAt = (rec: typeof record, t: number) => rec.frames.find((frame) => frame.t >= t)!.u["1"]![4] ?? 0;
  const delta = manaAt(record, 5.2) - manaAt(baseline, 5.2);
  assert.ok(Math.abs(delta - 110) <= 5, `expected ~110 bonus mana, got ${delta}`);
  assert.equal(dataset.items.DA_Artifact_SilvermereDawn?.status, "implemented");
  assert.equal(dataset.items.DA_Artifact_Manazane?.status, "implemented");
});
