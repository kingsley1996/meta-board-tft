import assert from "node:assert/strict";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord } from "../src/contracts.ts";
import type { EngineDataset, ItemDefinition, ItemTrigger, TraitDefinition, UnitRuntime } from "../src/types.ts";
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

test("Choreographer shields front-row allies and gives back-row allies Damage Amp with double for members", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Choreographer"];
    dataset.champions.ranger!.traits = [];
    dataset.traits.Choreographer = trait("Choreographer", {
      breakpoints: [2],
      mechanics: { kind: "choreographer", shields: [150, 225], damageAmp: [0.1, 0.15], shieldDuration: 999 },
    });
    dataset.champions.ranger!.ability.canCast = false;
  });
  const setup = [
    { name: "Duelist", team: 0 as const, col: 2, row: 4 },
    { name: "Duelist", team: 0 as const, col: 4, row: 5 },
    { name: "Ranger", team: 0 as const, col: 3, row: 7 },
    { name: "Duelist", team: 1 as const, col: 3, row: 4 },
  ];
  const record = run(data, setup);
  assert.equal(record.frames[0]!.u["1"]![6], 300);
  assert.equal(record.frames[0]!.u["2"]![6], 300);
  assert.equal(record.frames[0]!.u["3"]![6], 0);
  const baseline = run(data, setup, { traits: false });
  const boostedHit = record.ev.find((event) => event.k === "dmg" && event.src === 3 && event.atk);
  const baselineHit = baseline.ev.find((event) => event.k === "dmg" && event.src === 3 && event.atk);
  assert.ok((boostedHit?.v ?? 0) > (baselineHit?.v ?? 0));
});

test("Heartsteel grants team bonuses from each member and boosts members by 120% at seven members", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Heartsteel"];
    dataset.champions.ranger!.traits = ["Heartsteel"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Heartsteel = trait("Heartsteel", {
      breakpoints: [1, 3, 5, 7, 7],
      mechanics: {
        kind: "heartsteel",
        extraBonus: 1.2,
        bonuses: {
          duelist: { hp: 75 },
          ranger: { percent: { damage: 0.07 } },
        },
      },
    });
  });
  const pair = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(pair.frames[0]!.u["1"]![3], 1075);
  assert.equal(pair.frames[0]!.u["1"]![10], 107);
  assert.equal(pair.frames[0]!.u["2"]![3], 975);
  assert.equal(pair.frames[0]!.u["2"]![10], 96);

  const sevenSetup = Array.from({ length: 8 }, (_, index) => ({
    name: "Duelist",
    team: (index === 7 ? 1 : 0) as 0 | 1,
    col: index === 7 ? 3 : index % 4,
    row: index === 7 ? 4 : index < 4 ? 7 : 6,
    star: 1 as const,
  }));
  const seven = run(data, sevenSetup, { level: 8 });
  assert.equal(seven.frames[0]!.u["1"]![3], 2155);
});

test("K/DA reduces mana cost, shields members at five stars and ramps decaying attack speed at seven stars", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["K/DA"];
    dataset.champions.ranger!.traits = ["K/DA"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits["K/DA"] = trait("K/DA", {
      breakpoints: [3, 5, 7],
      countMode: "stars",
      levels: {
        3: { memberModifiers: { percent: { mana: -0.08 } } },
        5: { memberModifiers: { percent: { mana: -0.08 } } },
        7: { memberModifiers: { percent: { mana: -0.08 } } },
      },
      mechanics: {
        kind: "kda",
        shieldPercent: 0.12,
        shieldDuration: 8,
        asBonus: 0.45,
        asDuration: 8,
        boost: 0.25,
        stunDuration: 0.8,
      },
    });
  });
  const five = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 3 },
    { name: "Ranger", team: 0, col: 4, row: 7, star: 2 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(five.frames[0]!.u["1"]![5], 92);
  assert.equal(five.frames[0]!.u["2"]![5], 92);
  assert.ok(Math.abs((five.frames[0]!.u["1"]![6] ?? 0) - five.frames[0]!.u["1"]![3]! * 0.12) < 1e-6);
  assert.ok(Math.abs((five.frames[0]!.u["2"]![6] ?? 0) - five.frames[0]!.u["2"]![3]! * 0.12) < 1e-6);

  const seven = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 3 },
    { name: "Ranger", team: 0, col: 4, row: 7, star: 3 },
    { name: "Ranger", team: 0, col: 5, row: 7, star: 1 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  const baseAs = seven.frames.find((frame) => frame.t >= 0.1)!.u["1"]![12]!;
  assert.ok(baseAs > 1, "seven-star K/DA should have decaying attack speed at combat start");
  assert.ok(baseAs < 1.45 + 1e-6);
});

test("Emo grants bonus resistances only without adjacent allies and Country grants Alistar durability over the bonus HP threshold", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Emo"];
    dataset.champions.ranger!.traits = [];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Emo = trait("Emo", {
      unique: true,
      mechanics: { kind: "emo", armorByStar: [25, 40, 55] },
    });
  });
  const alone = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 2 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(alone.frames[0]!.u["1"]![13], 90);
  const adjacent = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7, star: 2 },
    { name: "Ranger", team: 0, col: 4, row: 7, star: 1 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(adjacent.frames[0]!.u["1"]![13], 50);
});

test("Country damage reduction only applies to the strongest Alistar above the threshold", async () => {
  const { countryHook } = await import("../src/traits/country.ts");
  const makeUnit = (id: string, hp: number, star: 1 | 2 | 3 = 1) => ({
    id,
    championId: "DA_Alistar19",
    team: 0 as const,
    star,
    traits: ["Country"],
    stats: { hp },
    hp,
    position: { col: 0, row: 4 },
    deadAt: null,
  });
  const unit = makeUnit("u1", 1900);
  const ctx = {
    dataset: { champions: { DA_Alistar19: { stats: { hp: 1400 } } } },
    units: [unit],
    team: 0 as const,
    tier: 0,
    time: 0,
    state: new Map<string, number>(),
    activeTier: () => 0,
  };
  const mechanics = { kind: "country", bonusHealthThreshold: 450, durability: 0.15 };
  assert.equal(
    countryHook.damageReduction!(unit as never, mechanics, 0, ctx as never),
    0.15,
  );
  const low = makeUnit("u1", 1800);
  assert.equal(
    countryHook.damageReduction!(low as never, mechanics, 0, { ...ctx, units: [low] } as never),
    0,
  );
});

test("Gu Feng scales stats with player level and adds Health at three members", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Gu Feng"];
    dataset.champions.ranger!.traits = ["Gu Feng"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits["Gu Feng"] = trait("Gu Feng", {
      breakpoints: [2, 3],
      mechanics: {
        kind: "gufeng",
        damageApPerLevel: 0.02,
        armorMrPerLevel: 2,
        healthPercentPerLevel: 0.02,
      },
    });
  });
  const two = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { level: 8 });
  assert.equal(two.frames[0]!.u["1"]![10], 116);
  assert.equal(two.frames[0]!.u["1"]![11], 116);
  assert.equal(two.frames[0]!.u["1"]![13], 66);
  assert.equal(two.frames[0]!.u["1"]![14], 41);
  assert.equal(two.frames[0]!.u["1"]![3], 1000);

  const three = run(data, [
    { name: "Duelist", team: 0, col: 2, row: 7 },
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { level: 8 });
  assert.equal(three.frames[0]!.u["1"]![3], 1160);
});

test("Renegade grants Precision so magic abilities can crit", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Renegade"];
    dataset.champions.ranger!.traits = ["Renegade"];
    dataset.champions.duelist!.stats.critChance = 1;
    dataset.champions.duelist!.stats.initialMana = 100;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.ability.castTime = 0;
    dataset.champions.duelist!.ability.effects = [
      { kind: "damage", amount: [100, 100, 100], damageType: "magic", targets: "current" },
    ];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Renegade = trait("Renegade", {
      breakpoints: [2],
      mechanics: { kind: "renegade" },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  const spell = record.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab);
  assert.equal(spell?.crit, true);
});

test("Trickshot ricochet count and percentage come from trait mechanics", async () => {
  const { resolveTrickshotProc } = await import("../src/traits/trickshot.ts");
  const data = structuredClone(fixtureDataset);
  data.traits.Trickshot = {
    id: "Trickshot",
    name: "Trickshot",
    description: "",
    breakpoints: [2, 3, 4],
    levels: {},
    status: "implemented",
    mechanics: { kind: "trickshot", ricochets: [1, 1, 2], damagePercent: [0.22, 0.3, 0.3] },
  };
  const unit = (id: string, team: 0 | 1, col: number): UnitRuntime => ({
    id,
    team,
    traits: team === 0 ? ["Trickshot"] : [],
    position: { col, row: 0 },
    deadAt: null,
    hp: 100,
    cc: { untargetable: 0, stealth: 0 },
  } as unknown as UnitRuntime);
  const source = unit("a", 0, 0);
  const target = unit("b", 1, 1);
  const next = unit("c", 1, 2);
  const proc = resolveTrickshotProc(source, target, [source, target, next], data, 0, 100, 0, new Set([target.id]));
  assert.equal(proc?.target.id, "c");
  assert.equal(proc?.amount, 20);
  assert.equal(resolveTrickshotProc(source, target, [source, target, next], data, 0, 100, 1, new Set([target.id, next.id])), null);
});

test("Slayer attack speed scales up with missing Health", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Slayer"];
    dataset.champions.ranger!.traits = ["Slayer"];
    dataset.champions.duelist!.ability.canCast = false;
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Slayer = trait("Slayer", {
      breakpoints: [2],
      levels: { 2: { memberModifiers: { percent: { attackSpeed: 0.2 } } } },
      mechanics: { kind: "slayer", attackSpeedTiers: [0.2] },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const early = record.frames.find((frame) => frame.t >= 0.1)!.u["1"]![12]!;
  const damaged = record.frames.find((frame) => frame.t >= 1.5)!.u["1"]!;
  assert.ok(damaged[2]! < damaged[3]!, "Duelist should have taken damage");
  assert.ok(damaged[12]! > early);
});

test("Frontman raises its member Health bonus after the first cast", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Frontman"];
    dataset.champions.ranger!.traits = ["Frontman"];
    dataset.champions.duelist!.stats.initialMana = 100;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.ability.castTime = 0;
    dataset.champions.duelist!.ability.effects = [];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Frontman = trait("Frontman", {
      breakpoints: [2],
      levels: { 2: { modifiers: { hp: 100 }, memberModifiers: { hp: 100, percent: { hp: 0.15 } } } },
      mechanics: { kind: "frontman", prePercent: [0.15], postPercent: [0.25] },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![3], 1265);
  assert.equal(record.frames.find((frame) => frame.t >= 0.1)!.u["1"]![3], 1375);
});

test("Hitmaker gives base Attack Damage to members and extra to item-heavy Big Shots", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Hitmaker"];
    dataset.champions.ranger!.traits = ["Hitmaker"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.items.Trinket = { id: "Trinket", name: "Trinket", description: "", category: "component", status: "implemented", stats: {} };
    dataset.traits.Hitmaker = trait("Hitmaker", {
      breakpoints: [2, 4],
      levels: { 2: { memberModifiers: { percent: { damage: 0.12 } } } },
      mechanics: { kind: "hitmaker", bigShotsByTier: [1, 2], bonusDamageByTier: [0.2, 0.45] },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7, items: ["Trinket", "Trinket"] },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![10], 112);
  assert.equal(record.frames[0]!.u["2"]![10], 119);
});

test("Bodyguard bonuses are removed when all Bodyguards die and restored when one returns", async () => {
  const { updateTraitMechanics } = await import("../src/traits/registry.ts");
  const data = structuredClone(fixtureDataset);
  data.traits.Bodyguard = {
    id: "Bodyguard",
    name: "Bodyguard",
    description: "",
    breakpoints: [2],
    levels: {
      2: {
        modifiers: { armor: 15, magicResist: 15 },
        memberModifiers: { armor: 37, magicResist: 37 },
      },
    },
    status: "implemented",
    mechanics: { kind: "bodyguard" },
  };
  const makeUnit = (id: string, traits: string[], armor: number, magicResist: number) => ({
    id,
    team: 0 as const,
    traits,
    position: { col: 0, row: 0 },
    deadAt: null as number | null,
    hp: 100,
    stats: { armor, magicResist },
  });
  const guardA = makeUnit("a", ["Bodyguard"], 87, 87);
  const guardB = makeUnit("b", ["Bodyguard"], 87, 87);
  const ally = makeUnit("c", [], 65, 65);
  const units = [guardA, guardB, ally];
  const state = new Map<string, number>();
  updateTraitMechanics(data, units as never, 0, state);
  assert.deepEqual(units.map((unit) => unit.stats.armor), [87, 87, 65]);
  guardA.deadAt = 1;
  guardA.hp = 0;
  updateTraitMechanics(data, units as never, 0.1, state);
  assert.deepEqual(units.map((unit) => unit.stats.armor), [87, 87, 65]);
  guardB.deadAt = 1.2;
  guardB.hp = 0;
  updateTraitMechanics(data, units as never, 0.2, state);
  assert.deepEqual(units.map((unit) => unit.stats.armor), [50, 50, 50]);
  assert.deepEqual(units.map((unit) => unit.stats.magicResist), [50, 50, 50]);
  guardB.deadAt = null;
  guardB.hp = 100;
  updateTraitMechanics(data, units as never, 0.3, state);
  assert.deepEqual(units.map((unit) => unit.stats.armor), [87, 87, 65]);
});

test("Pentakill executes enemies dropped below 10% Health", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Pentakill"];
    dataset.champions.ranger!.traits = [];
    dataset.champions.duelist!.stats.damage = 70;
    dataset.champions.ranger!.stats.hp = 50;
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Pentakill = trait("Pentakill", {
      breakpoints: [3],
      mechanics: { kind: "pentakill", threshold: 0.1, executions: [2, 3, 4, 4] },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 2, row: 5 },
    { name: "Duelist", team: 0, col: 4, row: 5 },
    { name: "Duelist", team: 0, col: 0, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const execute = record.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "Pentakill");
  assert.ok(execute);
  assert.equal(execute?.killed, true);
});

test("True Damage members add bonus true damage based on damage dealt", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["True Damage"];
    dataset.champions.ranger!.traits = [];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.champions.ranger!.stats.hp = 5000;
    dataset.traits["True Damage"] = trait("True Damage", {
      breakpoints: [3],
      mechanics: { kind: "trueDamage", percentByTier: [0.18] },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 2, row: 5 },
    { name: "Duelist", team: 0, col: 4, row: 5 },
    { name: "Duelist", team: 0, col: 0, row: 5 },
    { name: "Ranger", team: 1, col: 3, row: 4 },
  ]);
  const bonus = record.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "True Damage");
  assert.ok(bonus);
  assert.equal(bonus?.type, "true");
  assert.ok((bonus?.v ?? 0) > 0);
});

test("Jazz grants team Health and Damage Amp, with extra for Jazz members at tier 4", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Jazz", "Alpha"];
    dataset.champions.ranger!.traits = ["Alpha", "Beta"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Alpha = trait("Alpha", { breakpoints: [1], status: "implemented" });
    dataset.traits.Beta = trait("Beta", { breakpoints: [1], status: "implemented" });
    dataset.traits.Jazz = {
      id: "Jazz",
      name: "Jazz",
      description: "",
      breakpoints: [2, 3, 4],
      countMode: "activeTraits",
      levels: {
        2: { modifiers: { damageAmp: 0.01, percent: { hp: 0.015 } }, memberModifiers: { damageAmp: 0.01, percent: { hp: 0.015 } } },
        4: { modifiers: { damageAmp: 0.02, percent: { hp: 0.03 } }, memberModifiers: { damageAmp: 0.03, percent: { hp: 0.045 } } },
      },
      status: "implemented",
    };
  });
  const two = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 7 },
    { name: "Ranger", team: 0, col: 4, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 4 },
  ], { traits: true });
  assert.equal(two.frames[0]!.u["1"]![3], 1015);
  assert.equal(two.frames[0]!.u["2"]![3], 913);
});

test("Manager boosts the spotlight ally and grants Mana every 5 seconds at tier 2", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Manager"];
    dataset.champions.duelist!.stats.initialMana = 0;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.ability.canCast = false;
    dataset.champions.ranger!.traits = ["Manager"];
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits.Manager = trait("Manager", {
      breakpoints: [2, 3],
      mechanics: { kind: "manager", adap: 0.06, mana: 8, interval: 5 },
    });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 4 },
    { name: "Ranger", team: 0, col: 5, row: 7 },
    { name: "Duelist", team: 1, col: 3, row: 3 },
  ]);
  assert.equal(record.frames[0]!.u["1"]![10], 106);
  assert.equal(record.frames[0]!.u["1"]![11], 106);
  assert.equal(record.frames[0]!.u["2"]![10], 90);
  assert.ok((record.frames.find((frame) => frame.t >= 5.1)!.u["1"]![4] ?? 0) >= 8);
});


test("Collab inspiration, Beach Pop regen and Rock heal hooks fire with shared context", async () => {
  const { collabHook } = await import("../src/traits/collab.ts");
  const { beachPopHook } = await import("../src/traits/beach-pop.ts");
  const { rockHook } = await import("../src/traits/rock.ts");

  const collabUnit = {
    id: "c1",
    team: 0,
    traits: ["Collab"],
    championState: {},
    stats: { damage: 100, abilityPower: 100 },
  };
  const collabCtx = {
    team: 0,
    tier: 0,
    mechanics: { kind: "collab", instances: [8, 8], adapByTier: [0.12, 0.25] },
  };
  for (let index = 0; index < 7; index += 1) {
    collabHook.postDamage!(collabUnit as never, collabUnit as never, 50, "attack", collabCtx as never);
  }
  assert.equal(collabUnit.stats.damage, 100);
  collabHook.postDamage!(collabUnit as never, collabUnit as never, 50, "attack", collabCtx as never);
  assert.equal(collabUnit.stats.damage, 112);
  assert.equal(collabUnit.stats.abilityPower, 112);

  const beachUnit = { id: "b1", team: 0, traits: ["Beach Pop"], hp: 1000, stats: { hp: 1000 }, deadAt: null };
  const ally = { id: "b2", team: 0, traits: [], hp: 800, stats: { hp: 1000 }, deadAt: null };
  const heals: Array<{ id: string; amount: number }> = [];
  const manas: Array<{ id: string; amount: number }> = [];
  const state = new Map<string, number>();
  beachPopHook.onUpdate!(beachUnit as never, { kind: "beachPop", interval: 3, healPercent: 0.02, mana: 5 }, 0, {
    team: 0,
    time: 3,
    units: [beachUnit, ally],
    state,
    heal: (_source: unknown, target: { id: string }, amount: number) => heals.push({ id: target.id, amount }),
    addMana: (target: { id: string }, amount: number) => manas.push({ id: target.id, amount }),
  } as never);
  assert.deepEqual(heals, [{ id: "b1", amount: 20 }, { id: "b2", amount: 20 }]);
  assert.deepEqual(manas, [{ id: "b1", amount: 5 }]);

  const rockUnit = { id: "r1", team: 0, traits: ["Rock"] };
  const rockHeals: Array<{ target: string; amount: number }> = [];
  rockHook.postDamage!(rockUnit as never, {} as never, 100, "spell", {
    tier: 1,
    mechanics: { kind: "rock", healPercent: 0.1 },
    heal: (_source: unknown, target: { id: string }, amount: number) => rockHeals.push({ target: target.id, amount }),
  } as never);
  assert.deepEqual(rockHeals, [{ target: "r1", amount: 10 }]);
});


test("Goth steals Attack Damage once per combat and R&B reduces ability damage", async () => {
  const { gothHook } = await import("../src/traits/goth.ts");
  const { rnbHook } = await import("../src/traits/rnb.ts");
  const source = { id: "g", traits: ["Goth"], championState: {}, stats: { damage: 100 } };
  const target = { id: "t", traits: [], championState: {}, stats: { damage: 100 } };
  const ctx = { mechanics: { kind: "goth", stealPercent: 0.08 } };
  gothHook.postDamage!(source as never, target as never, 50, "attack", ctx as never);
  assert.equal(target.stats.damage, 92);
  assert.equal(source.stats.damage, 108);
  gothHook.postDamage!(source as never, target as never, 50, "attack", ctx as never);
  assert.equal(source.stats.damage, 108, "Goth should only steal once");

  const reduction = rnbHook.abilityDamageReduction!(target as never, { kind: "rnb", abilityReduction: 0.06 } as never, 0, ctx as never);
  assert.equal(reduction, 0.06);
});


test("R&B soul-link redirects Mel damage to Rell and heals Rell from Mel damage", async () => {
  const { rnbHook, traitDamageRedirect } = await import("../src/traits/rnb.ts");
  const mel = { id: "mel", team: 0, championId: "DA_Mel19", traits: ["R&B"], deadAt: null, hp: 100 } as never;
  const rell = { id: "rell", team: 0, championId: "DA_Rell19", traits: ["R&B"], deadAt: null, hp: 100 } as never;
  const units = [mel, rell] as never;
  const dataset = structuredClone(fixtureDataset);
  dataset.traits["R&B"] = {
    id: "R&B",
    name: "R&B",
    description: "",
    breakpoints: [1, 2],
    levels: {},
    status: "implemented",
    mechanics: { kind: "rnb", abilityReduction: 0.06, redirectPercent: 0.7, rellHealPercent: 0.25 },
  };
  const redirect = traitDamageRedirect(dataset, units, mel as never);
  assert.equal(redirect?.ally, rell);
  assert.equal(redirect?.percent, 0.7);

  const heals: Array<{ target: string; amount: number }> = [];
  rnbHook.postDamage!(mel as never, rell as never, 100, "spell", {
    tier: 1,
    mechanics: { kind: "rnb", rellHealPercent: 0.25 },
    units,
    heal: (_source: unknown, target: { id: string }, amount: number) => heals.push({ target: target.id, amount }),
  } as never);
  assert.deepEqual(heals, [{ target: "rell", amount: 25 }]);
});


test("Synthwave, Melodic Heart and Windblessed trait hooks apply their combat effects", async () => {
  const { synthwaveHook } = await import("../src/traits/synthwave.ts");
  const { melodicHeartHook } = await import("../src/traits/melodic-heart.ts");
  const { windblessedHook } = await import("../src/traits/windblessed.ts");

  const zeri = { id: "z", team: 0, traits: ["Synthwave"], hp: 30, stats: { hp: 100 }, deadAt: null, championState: { healingShieldReceived: 200 } };
  const shields: Array<{ amount: number; duration: number }> = [];
  synthwaveHook.onTeamUpdate!({ kind: "synthwave" }, 0, {
    team: 0,
    units: [zeri],
    shield: (_s: unknown, _t: unknown, amount: number, duration: number) => shields.push({ amount, duration }),
  } as never);
  assert.deepEqual(shields, [{ amount: 100, duration: 6 }]);
  synthwaveHook.onTeamUpdate!({ kind: "synthwave" }, 0, {
    team: 0,
    units: [zeri],
    shield: (_s: unknown, _t: unknown, amount: number, duration: number) => shields.push({ amount, duration }),
  } as never);
  assert.equal(shields.length, 1);

  const gwen = { id: "g", team: 0, star: 2, traits: ["Melodic Heart"], hp: 100, stats: { hp: 100 }, position: { col: 3, row: 4 }, deadAt: null };
  const near = { id: "n", team: 0, star: 1, traits: [], hp: 100, stats: { hp: 100 }, position: { col: 4, row: 4 }, deadAt: null };
  const far = { id: "f", team: 0, star: 1, traits: [], hp: 100, stats: { hp: 100 }, position: { col: 0, row: 0 }, deadAt: null };
  const enemy = { id: "e", team: 1, star: 1, traits: [], hp: 100, stats: { hp: 100 }, position: { col: 3, row: 3 }, deadAt: null };
  const melEffects = melodicHeartHook.combatStartEffects!({ kind: "melodicHeart" }, 0, { team: 0, units: [gwen, near, far, enemy] } as never);
  assert.deepEqual(melEffects.map((effect) => effect.target.id), ["g", "n"]);
  assert.deepEqual(melEffects[0]?.statModifiers, { dodgeChance: 1 });
  assert.deepEqual(melEffects[1]?.statModifiers, { damageReduction: 0.1 });
  assert.ok(melEffects.every((effect) => effect.duration === 12));

  const janna = { id: "j", team: 0, star: 2, traits: ["Windblessed"], hp: 100, stats: { hp: 100 }, position: { col: 0, row: 0 }, deadAt: null };
  const enemies = Array.from({ length: 4 }, (_, index) => ({
    id: `e${index}`, team: 1, star: 1, traits: [], hp: 100, stats: { hp: 100 }, position: { col: index + 1, row: 0 }, deadAt: null,
  }));
  const tornado = windblessedHook.combatStartEffects!({ kind: "windblessed", knockupByStar: [1.25, 1.75, 99] }, 0, {
    team: 0,
    units: [janna, ...enemies],
  } as never);
  assert.equal(tornado.length, 3);
  assert.equal(tornado[0]?.effectType, "stun");
  assert.ok(tornado.every((effect) => effect.duration === 1.75));
});


test("One Monster Band makes Baron unstoppable and steals stats on first cast", async () => {
  const { oneMonsterBandHook } = await import("../src/traits/one-monster-band.ts");
  const baron = {
    id: "baron", team: 0, star: 2, traits: ["One Monster Band"], deadAt: null, hp: 100,
    stats: { damage: 100, abilityPower: 100, attackSpeed: 1, critChance: 0.25 },
  };
  const enemy = {
    id: "e", team: 1, star: 1, traits: [], deadAt: null, hp: 100,
    stats: { damage: 100, abilityPower: 100, attackSpeed: 1, critChance: 0.25 },
  };
  const startEffects = oneMonsterBandHook.combatStartEffects!({ kind: "oneMonsterBand" }, 0, { team: 0, units: [baron, enemy] } as never);
  assert.equal(startEffects[0]?.effectType, "unstoppable");
  assert.equal(startEffects[0]?.target, baron);

  const state = new Map<string, number>();
  oneMonsterBandHook.onCast!(baron as never, { kind: "oneMonsterBand", stealByStar: [0.05, 0.3, 0.3] }, 0, {
    team: 0, units: [baron, enemy], state,
  } as never);
  assert.equal(enemy.stats.damage, 70);
  assert.equal(Math.round(baron.stats.damage), 130);
  assert.equal(Math.round(enemy.stats.attackSpeed * 100), 70);
  assert.equal(Math.round(baron.stats.critChance * 100), 33);
  oneMonsterBandHook.onCast!(baron as never, { kind: "oneMonsterBand", stealByStar: [0.05, 0.3, 0.3] }, 0, {
    team: 0, units: [baron, enemy], state,
  } as never);
  assert.equal(enemy.stats.damage, 70, "stat steal only happens once");
});


test("Classical roses heal a Classical ally when a Captivated enemy dies", async () => {
  const { classicalHook } = await import("../src/traits/classical.ts");
  const ally = { id: "c1", team: 0, traits: ["Classical"], star: 2, stats: { hp: 1000 }, deadAt: null, hp: 500 };
  const target = { id: "e1", team: 1, traits: [], hp: 0, deadAt: null, statuses: [{ effectType: "Captivate" }] };
  const heals: Array<{ id: string; amount: number }> = [];
  classicalHook.postDamage!(ally as never, target as never, 100, "spell", {
    team: 0,
    tier: 1,
    mechanics: { kind: "classical", roseHealPercent: 0.1 },
    units: [ally, target],
    heal: (_source: unknown, healTarget: { id: string }, amount: number) => heals.push({ id: healTarget.id, amount }),
  } as never);
  assert.deepEqual(heals, [{ id: "c1", amount: 100 }]);
});

test("Beat Master Rell reduces max Mana by 45 when mounting at 50% Health", () => {
  const data = datasetWith((dataset) => {
    dataset.champions.duelist!.traits = ["Beat Master"];
    dataset.champions.ranger!.traits = [];
    dataset.champions.duelist!.stats.hp = 500;
    dataset.champions.duelist!.stats.mana = 100;
    dataset.champions.duelist!.stats.initialMana = 0;
    dataset.champions.duelist!.ability.canCast = false;
    dataset.champions.ranger!.stats.damage = 400;
    dataset.champions.ranger!.ability.canCast = false;
    dataset.traits["Beat Master"] = trait("Beat Master", { unique: true, breakpoints: [1], mechanics: { kind: "beatMaster" } });
  });
  const record = run(data, [
    { name: "Duelist", team: 0, col: 3, row: 5, star: 1 },
    { name: "Ranger", team: 1, col: 3, row: 4, star: 1 },
  ]);
  const later = record.frames.find((frame) => frame.t >= 1)!;
  assert.equal(later.u["1"]![5], 55);
});


test("Ionic Spark gifts heal and grant Attack Speed every 4s and boost personalized stat at 5 members", async () => {
  const { ionicSparkHook } = await import("../src/traits/ionic-spark.ts");
  const attackMember = {
    id: "i1", team: 0, traits: ["Ionic Spark"], role: "Attack Fighter", deadAt: null, hp: 100,
    baseAttackSpeed: 1, stats: { hp: 1000, damage: 100, abilityPower: 100, attackSpeed: 1 }, championState: {},
  };
  const magicMember = {
    id: "i2", team: 0, traits: ["Ionic Spark"], role: "Magic Caster", deadAt: null, hp: 100,
    baseAttackSpeed: 1, stats: { hp: 1000, damage: 100, abilityPower: 100, attackSpeed: 1 }, championState: {},
  };
  const state = new Map<string, number>();
  const heals: Array<{ id: string; amount: number }> = [];
  const ctx = {
    team: 0, time: 4, units: [attackMember, magicMember], state,
    heal: (_s: unknown, target: { id: string }, amount: number) => heals.push({ id: target.id, amount }),
  };
  const mechanics = { kind: "ionicSpark", giftPercent: 0.22, letterHealPercent: 0.02, letterAsGain: 0.07, interval: 4 };
  ionicSparkHook.onUpdate!(attackMember as never, mechanics as never, 1, ctx as never);
  assert.equal(attackMember.stats.damage, 122);
  assert.equal(magicMember.stats.abilityPower, 122);
  assert.deepEqual(heals, [{ id: "i1", amount: 20 }, { id: "i2", amount: 20 }]);
  assert.ok(Math.abs(attackMember.stats.attackSpeed - 1.07) < 1e-9);
  ionicSparkHook.onUpdate!(attackMember as never, mechanics as never, 1, ctx as never);
  assert.equal(attackMember.stats.damage, 122, "personalized gift only once");
});


test("K/DA Firestarter damages all enemies for 10% max Health over 8 seconds at 15 stars", async () => {
  const { kdaHook } = await import("../src/traits/kda.ts");
  const kdaUnit = { id: "k", team: 0, traits: ["K/DA"] };
  const enemy = { id: "e", team: 1, traits: [], deadAt: null, hp: 1000, stats: { hp: 1000 } };
  const state = new Map<string, number>();
  const ticks: number[] = [];
  const ctx = {
    team: 0,
    time: 1,
    units: [kdaUnit, enemy],
    state,
    damage: (_s: unknown, _t: unknown, amount: number) => ticks.push(amount),
  };
  const mechanics = { kind: "kda", firestarterPercent: 0.1, firestarterSeconds: 8 };
  kdaHook.onTeamUpdate!(mechanics as never, 5, ctx as never);
  assert.equal(ticks.length, 2);
  assert.ok(Math.abs(ticks[0]! - 12.5) < 1e-9);
  kdaHook.onTeamUpdate!(mechanics as never, 5, ctx as never);
  assert.equal(ticks.length, 2, "same tick should not double-fire");
});
