import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { akaliKdaBehavior } from "../src/champions/akali-kda.ts";
import { amumuBehavior } from "../src/champions/amumu.ts";
import { bardBehavior } from "../src/champions/bard.ts";
import { ekkoBehavior } from "../src/champions/ekko.ts";
import { annieBehavior } from "../src/champions/annie.ts";
import { auroraBehavior } from "../src/champions/aurora.ts";
import { baronNashorBehavior } from "../src/champions/baron-nashor.ts";
import { championBehaviorFor } from "../src/champions/registry.ts";
import { dravenBehavior } from "../src/champions/draven.ts";
import { garenBehavior } from "../src/champions/garen.ts";
import { illaoiBehavior } from "../src/champions/illaoi.ts";
import { jinxBehavior } from "../src/champions/jinx.ts";
import { katarinaBehavior } from "../src/champions/katarina.ts";
import { leeSinBehavior } from "../src/champions/lee-sin.ts";
import { lilliaBehavior } from "../src/champions/lillia.ts";
import { lockeBehavior } from "../src/champions/locke.ts";
import { lucianBehavior } from "../src/champions/lucian.ts";
import { malzaharBehavior } from "../src/champions/malzahar.ts";
import { melBehavior } from "../src/champions/mel.ts";
import { nidaleeBehavior } from "../src/champions/nidalee.ts";
import { nunuBehavior } from "../src/champions/nunu.ts";
import { rellBehavior } from "../src/champions/rell.ts";
import { shyvanaBehavior } from "../src/champions/shyvana.ts";
import { rakanBehavior } from "../src/champions/rakan.ts";
import { renektonBehavior } from "../src/champions/renekton.ts";
import { taliyahBehavior } from "../src/champions/taliyah.ts";
import { taricBehavior } from "../src/champions/taric.ts";
import { tristanaBehavior } from "../src/champions/tristana.ts";
import { wukongBehavior } from "../src/champions/wukong.ts";
import { yorickBehavior } from "../src/champions/yorick.ts";
import { zacBehavior } from "../src/champions/zac.ts";
import { simulateRequest } from "../src/contracts.ts";
import { simulateBattle } from "../src/engine.ts";
import type { EngineDataset, UnitRuntime } from "../src/types.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

function championUnit(championId: string, star: 1 | 2 | 3, overrides: Partial<UnitRuntime> = {}): UnitRuntime {
  const champion = dataset.champions[championId]!;
  const hp = champion.stats.hp * [1, 1.8, 3.24][star - 1]!;
  return {
    id: "u1",
    championId,
    name: champion.name,
    team: 0,
    star,
    position: { col: 3, row: 4 },
    traits: [...champion.traits],
    items: [],
    championState: {},
    statuses: [],
    cc: { stun: 0, root: 0, silence: 0, disarm: 0, untargetable: 0, invulnerable: 0, stealth: 0, unstoppable: 0, channel: 0, manaLock: 0 },
    abilityAttributes: champion.ability.attributes,
    stats: { ...champion.stats, hp },
    baseAttackSpeed: champion.stats.attackSpeed,
    hp,
    ...overrides,
  } as UnitRuntime;
}

test("all 20 previously missing champions have registered combat behavior modules", () => {
  const ids = [
    "DA_Katarina19", "DA_Lillia19", "DA_Taric19", "DA_Annie19", "DA_Illaoi19",
    "DA_Lucian19", "DA_Renekton19", "DA_Tristana19", "DA_Amumu19", "DA_Draven19",
    "DA_Malzahar19", "DA_Garen19", "DA_Jinx19", "DA_Mel19", "DA_Wukong19",
    "DA_Yorick19", "DA_Zac19", "DA_LeeSin19", "DA_BaronNashor19", "DA_Rakan19",
  ];
  for (const id of ids) assert.ok(championBehaviorFor(id), `${id} missing behavior`);
});

test("Katarina, Lillia, Taric, Annie, Illaoi, Lucian and Renekton behavior effects are data-driven", () => {
  const katarina = katarinaBehavior.abilityEffectsForCast!(championUnit("DA_Katarina19", 2));
  assert.equal(katarina.filter((effect) => effect.statusName === "Captivate").length, 2);
  assert.equal(katarina.find((effect) => effect.kind === "damage")?.amount, 180);
  assert.equal(katarina[1]?.amount, 360);
  assert.equal(katarina.find((effect) => effect.statusName === "Captivate")?.duration, 8);

  const lillia = lilliaBehavior.abilityEffectsForCast!(championUnit("DA_Lillia19", 2));
  assert.equal(lillia.find((effect) => effect.kind === "heal")?.amount, 400);
  assert.equal(lillia.find((effect) => effect.kind === "damage")?.amount, 180);
  assert.deepEqual(lillia.find((effect) => effect.statusName === "Weaken")?.statusModifiers, { damageAmp: -0.1 });

  const taric = taricBehavior.castStartEffectsForCast!(championUnit("DA_Taric19", 2));
  assert.equal(taric.length, 2);
  assert.equal(taric[0]?.amount, 350);
  assert.equal(taric[0]?.duration, 4);
  assert.equal(taric[1]?.targets, "lowestHpDamagedAlly");

  const annie = championUnit("DA_Annie19", 2);
  assert.equal(annieBehavior.castStartEffectsForCast!(annie)[0]?.amount, 350);
  const annieEffects = annieBehavior.abilityEffectsForCast!(annie);
  assert.equal(annieEffects.find((effect) => effect.kind === "damage")?.amount, 120);
  assert.equal(annieEffects.filter((effect) => effect.statusName === "burn" || effect.statusName === "wound").length, 2);

  const illaoi = championUnit("DA_Illaoi19", 2);
  assert.equal(illaoiBehavior.castStartEffectsForCast!(illaoi)[0]?.amount, 350);
  const illaoiDamage = illaoiBehavior.abilityEffectsForCast!(illaoi)[0];
  assert.equal(illaoiDamage?.amount, 180);
  assert.equal(illaoiDamage?.targets, "line");
  assert.equal(illaoiDamage?.lineLength, 2);

  const lucian = lucianBehavior.abilityEffectsForCast!(championUnit("DA_Lucian19", 2));
  assert.equal(lucian.length, 2);
  assert.deepEqual(lucian.map((effect) => effect.delay), [0.5, 0.7]);
  assert.equal(lucian[0]?.amount, 147);
  assert.equal(dataset.champions.DA_Lucian19!.ability.movementPhases?.length, 1);

  const renekton = renektonBehavior.abilityEffectsForCast!(championUnit("DA_Renekton19", 2));
  assert.equal(renekton.find((effect) => effect.kind === "maxHealth")?.amount, 230);
  assert.equal(renekton.find((effect) => effect.kind === "damage")?.amount, 221);
  assert.equal(renekton.find((effect) => effect.kind === "damage")?.repeat, 2);
  assert.equal(renektonBehavior.castStartEffectsForCast!(championUnit("DA_Renekton19", 2))[0]?.statusName, "Crocodile Rock");
});

test("Tristana locks three distinct nearest enemies and doubles the final bomb", () => {
  const tristana = championUnit("DA_Tristana19", 2);
  const enemies = [
    { id: "e1", team: 1, position: { col: 3, row: 3 }, deadAt: null, hp: 100 },
    { id: "e2", team: 1, position: { col: 4, row: 4 }, deadAt: null, hp: 100 },
    { id: "e3", team: 1, position: { col: 2, row: 4 }, deadAt: null, hp: 100 },
    { id: "e4", team: 1, position: { col: 0, row: 0 }, deadAt: null, hp: 100 },
  ];
  (tristana as unknown as { engineRef: { units: unknown[] } }).engineRef = { units: [tristana, ...enemies] };
  tristanaBehavior.onCastStart!(tristana, enemies[0] as UnitRuntime, () => {});
  const effects = tristanaBehavior.abilityEffectsForCast!(tristana);
  assert.equal(effects.length, 3);
  assert.deepEqual(effects.map((effect) => effect.targetId), ["e1", "e2", "e3"]);
  assert.equal(effects[0]?.amount, 230);
  assert.equal(effects[2]?.amount, 460);
  assert.deepEqual(effects.map((effect) => effect.delay), [1.2666666666666666, 2.8, 3.9]);
});

test("Amumu heals on cast start and Draven creates his vortex zone", () => {
  const amumu = championUnit("DA_Amumu19", 2);
  assert.equal(amumuBehavior.castStartEffectsForCast!(amumu)[0]?.amount, 575);
  const amumuEffects = amumuBehavior.abilityEffectsForCast!(amumu);
  assert.equal(amumuEffects.find((effect) => effect.kind === "damage")?.count, 4);
  assert.equal(amumuEffects.find((effect) => effect.kind === "stun")?.duration, 1.5);

  const draven = dravenBehavior.abilityEffectsForCast!(championUnit("DA_Draven19", 2));
  assert.equal(draven[0]?.amount, 235);
  assert.equal(draven[1]?.kind, "zone");
  assert.equal(draven[1]?.zoneDamagePerSecond, 215);
  assert.equal(draven[1]?.radius, 1);
  assert.equal(draven[1]?.duration, 3);
  assert.equal(draven[1]?.tickInterval, 0.5);
});

test("Malzahar, Garen and Jinx behavior reads star and attack-speed scaling", () => {
  const malzahar = malzaharBehavior.abilityEffectsForCast!(championUnit("DA_Malzahar19", 2));
  const dots = malzahar.filter((effect) => effect.kind === "damageOverTime");
  assert.equal(dots.length, 2);
  assert.equal(dots[0]?.amount, 415);
  assert.equal(dots[1]?.amount, 54);
  assert.equal(dots[1]?.amountMode, "perTick");
  assert.equal(malzahar.find((effect) => effect.kind === "status")?.statusModifiers && ((malzahar.find((effect) => effect.kind === "status")?.statusModifiers as { percent?: { magicResist?: number } }).percent?.magicResist), -0.3);

  const garen = garenBehavior.abilityEffectsForCast!(championUnit("DA_Garen19", 2));
  assert.equal(garen.find((effect) => effect.kind === "heal")?.amount, 591);
  assert.equal(garen.find((effect) => effect.statusName === "Weaken")?.duration, 4);
  assert.deepEqual(garen.find((effect) => effect.statusName === "Weaken")?.statusModifiers, { damageAmp: -0.1 });

  const baseJinx = jinxBehavior.abilityEffectsForCast!(championUnit("DA_Jinx19", 2))[0];
  assert.equal(baseJinx?.repeat, 16);
  const buffedJinx = championUnit("DA_Jinx19", 2, {
    stats: { ...championUnit("DA_Jinx19", 2).stats, attackSpeed: 1.4 },
  });
  (buffedJinx as unknown as { engineRef: { dataset: EngineDataset } }).engineRef = { dataset };
  const fasterJinx = jinxBehavior.abilityEffectsForCast!(buffedJinx)[0];
  assert.equal(fasterJinx?.repeat, 18, "75% bonus AS adds two missiles at 35% per missile");
  assert.equal(fasterJinx?.primaryShare, 0.75);
});

test("Mel, Wukong and Yorick behavior carries star-scaled combat mechanics", () => {
  assert.equal(melBehavior.abilityEffectsForCast!(championUnit("DA_Mel19", 2))[0]?.repeat, 30);
  assert.equal(melBehavior.abilityEffectsForCast!(championUnit("DA_Mel19", 3))[0]?.repeat, 60);
  const mel = melBehavior.abilityEffectsForCast!(championUnit("DA_Mel19", 3))[0];
  assert.equal(mel?.ampPerStacks, 0.05);
  assert.equal(mel?.ampStacksPer, 3);

  const wukongTwoTargets = championUnit("DA_Wukong19", 2);
  const enemies = [
    { id: "e1", team: 1, position: { col: 3, row: 3 }, deadAt: null, hp: 100 },
    { id: "e2", team: 1, position: { col: 4, row: 4 }, deadAt: null, hp: 100 },
  ];
  (wukongTwoTargets as unknown as { engineRef: { units: unknown[] } }).engineRef = { units: [wukongTwoTargets, ...enemies] };
  const wukong = wukongBehavior.abilityEffectsForCast!(wukongTwoTargets);
  assert.equal(wukong.find((effect) => effect.kind === "damage")?.count, 2);
  assert.equal(wukong.find((effect) => effect.kind === "damage")?.repeat, 3);
  assert.deepEqual(wukong.find((effect) => effect.statusName === "Wukong Stolen Defenses")?.statusModifiers, { armor: 10, magicResist: 10 });

  const yorick = yorickBehavior.abilityEffectsForCast!(championUnit("DA_Yorick19", 2));
  assert.ok(Math.abs(Number(yorick.find((effect) => effect.kind === "heal")?.amount) - 267.6) < 1e-9);
  assert.ok(Math.abs(Number(yorick.find((effect) => effect.kind === "healOverTime")?.amount) - 401.4) < 1e-9);
  assert.equal(yorick.find((effect) => effect.kind === "zone")?.radius, 2);
  assert.equal(yorick.find((effect) => effect.kind === "damage")?.delay, 4.5);
  assert.deepEqual(yorick.find((effect) => effect.kind === "status")?.statusModifiers, { percent: { attackSpeed: -0.2 } });
});

test("Zac scales charge, durability, radius and knockup with star", () => {
  const zac2 = championUnit("DA_Zac19", 2);
  const cast2 = zacBehavior.castStartEffectsForCast!(zac2);
  assert.ok(Math.abs(Number(cast2[0]?.amount) - 272.4) < 1e-9);
  assert.ok(Math.abs(Number(cast2[1]?.amount) - 408.6) < 1e-9);
  assert.equal(cast2[2]?.duration, 2);
  assert.deepEqual(cast2[2]?.statusModifiers, [
    { damageReduction: 0.15 }, { damageReduction: 0.15 }, { damageReduction: 0.5 },
  ]);
  const effects2 = zacBehavior.abilityEffectsForCast!(zac2);
  assert.equal(effects2.find((effect) => effect.kind === "damage")?.radius, 1);
  assert.equal(effects2.find((effect) => effect.kind === "stun")?.duration, 0.5);

  const zac3 = championUnit("DA_Zac19", 3);
  const cast3 = zacBehavior.castStartEffectsForCast!(zac3);
  assert.equal(cast3[1]?.duration, 1);
  const effects3 = zacBehavior.abilityEffectsForCast!(zac3);
  assert.equal(effects3.find((effect) => effect.kind === "damage")?.radius, 2);
  assert.equal(effects3.find((effect) => effect.kind === "stun")?.duration, 4);
});

test("Lee Sin grows his combo, splashes, knocks up and marks for bonus true damage", () => {
  const lee = championUnit("DA_LeeSin19", 2);
  const first = leeSinBehavior.abilityEffectsForCast!(lee);
  assert.deepEqual(first.filter((effect) => effect.kind === "damage").map((effect) => effect.effectTag), [
    "Dragon Slam", "Dragon Slam splash",
    "Tempest Spin", "Tempest Spin splash",
    "Celestial Punch", "Celestial Punch core",
  ]);
  assert.ok(Math.abs(Number(first.find((effect) => effect.effectTag === "Dragon Slam splash")?.amount) - 340 * 0.4) < 1e-9);
  assert.equal(first.find((effect) => effect.effectTag === "Dragon Slam splash")?.radius, 2);
  assert.ok(Math.abs(Number(first.find((effect) => effect.effectTag === "Tempest Spin splash")?.amount) - 459 * 0.5) < 1e-9);
  assert.equal(first.find((effect) => effect.kind === "stun")?.duration, 1);
  const core = first.find((effect) => effect.effectTag === "Celestial Punch core");
  assert.equal(core?.requiresStatus, "Lee Sin Mark");
  assert.equal(core?.consumesStatus, "Lee Sin Mark");
  assert.equal(core?.damageType, "true");
  assert.equal(core?.amount, 765 * 4);
  assert.ok(first.some((effect) => effect.statusName === "Lee Sin Mark" && effect.unlessStatus === "Lee Sin Mark"));

  const second = leeSinBehavior.abilityEffectsForCast!(lee);
  assert.equal(second.filter((effect) => effect.effectTag === "Dragon Slam").length, 2);
  assert.equal(second.filter((effect) => effect.effectTag === "Celestial Punch").length, 1);

  const lee3 = championUnit("DA_LeeSin19", 3);
  const combo = leeSinBehavior.abilityEffectsForCast!(lee3);
  assert.equal(combo.filter((effect) => effect.effectTag === "Celestial Punch").length, 33);
});

test("Lee Sin consumes his mark after core damage, so only every second punch cores", () => {
  const data = structuredClone(dataset);
  const target = data.champions.DA_Amumu19!;
  target.stats.hp = 100000;
  target.stats.damage = 0;
  target.stats.attackSpeed = 0.05;
  target.stats.range = 4;
  target.ability.canCast = false;
  const record = simulateBattle(data, fixtureInput({
    setup: [
      { id: "lee", championId: "DA_LeeSin19", team: 0, position: { col: 3, row: 4 }, star: 2 },
      { id: "target", championId: "DA_Amumu19", team: 1, position: { col: 3, row: 3 }, star: 3 },
    ],
    options: { ...fixtureInput().options, traits: false, critAvg: true, level: 8, maxTime: 30 },
  }));
  const leeId = Object.values(record.units).find((unit) => unit.name === "Lee Sin")!.id;
  const punches = record.ev.filter((event) => event.k === "dmg" && event.src === leeId && event.effectTag === "Celestial Punch");
  const cores = record.ev.filter((event) => event.k === "dmg" && event.src === leeId && event.effectTag === "Celestial Punch core");
  assert.ok(punches.length >= 4);
  assert.equal(cores.length, Math.floor(punches.length / 2));
  for (const core of cores) {
    const sameTimePunch = punches.some((punch) => Math.abs(punch.t - core.t) < 1e-9);
    assert.equal(sameTimePunch, true);
  }
});

test("Baron Nashor adds nine minions attacking four times each", () => {
  const baron = baronNashorBehavior.abilityEffectsForCast!(championUnit("DA_BaronNashor19", 2));
  assert.ok(baron.some((effect) => effect.kind === "stun" && effect.targets === "allEnemies"));
  const minions = baron.find((effect) => effect.kind === "missiles");
  assert.equal(minions?.repeat, 36);
  assert.equal(minions?.amount, 55);
  assert.equal(minions?.count, 4);
  assert.equal(minions?.primaryShare, 0.25);
  const baron3 = baronNashorBehavior.abilityEffectsForCast!(championUnit("DA_BaronNashor19", 3));
  assert.equal(baron3.find((effect) => effect.kind === "missiles")?.amount, 250);
});

test("Rakan scales feathers to 32 at 3-star and Boy Band spawns nine item-copying clones", () => {
  assert.equal(rakanBehavior.abilityEffectsForCast!(championUnit("DA_Rakan19", 2)).find((effect) => effect.kind === "missiles")?.repeat, 8);
  const rakan3 = rakanBehavior.abilityEffectsForCast!(championUnit("DA_Rakan19", 3));
  assert.equal(rakan3.find((effect) => effect.kind === "missiles")?.repeat, 32);
  assert.equal(rakan3.find((effect) => effect.kind === "stun")?.duration, 0.75);
  assert.deepEqual(dataset.traits["Boy Band"]!.startClones?.counts, [2, 2, 9]);

  const request = {
    setup: [
      { name: "Rakan", team: 0 as const, col: 3, row: 7, star: 3 as const, items: ["Adaptive Helm", "Radiant Adaptive Helm", "Arcanist Emblem"] },
      { name: "Braum", team: 1 as const, col: 3, row: 0, star: 1 as const, items: [] },
    ],
    opts: { traits: false, level: 10 },
  };
  const rec = simulateRequest(dataset, request).rec;
  const rakanUnits = Object.values(rec.units).filter((unit) => unit.name === "Rakan");
  const clones = rakanUnits.filter((unit) => unit.summon);
  assert.equal(rakanUnits.length, 10);
  assert.equal(clones.length, 9);
  for (const clone of clones) {
    assert.deepEqual(clone.items, ["Adaptive Helm", "Radiant Adaptive Helm", "Arcanist Emblem"]);
  }
});

test("Illaoi's 2-hex line damages enemies along the line", () => {
  const data = structuredClone(dataset);
  const illaoi = data.champions.DA_Illaoi19!;
  illaoi.stats.initialMana = 100;
  illaoi.stats.mana = 100;
  illaoi.ability.castTime = 0;
  const bigTarget = (id: "DA_Braum19" | "DA_Rakan19") => {
    const champion = data.champions[id]!;
    champion.stats.hp = 10000;
    champion.stats.damage = 0;
    champion.stats.range = 4;
    champion.stats.attackSpeed = 0.1;
    champion.ability.canCast = false;
    return champion;
  };
  bigTarget("DA_Braum19");
  bigTarget("DA_Rakan19");
  const rec = simulateRequest(data, {
    setup: [
      { name: "Illaoi", team: 0, col: 3, row: 7, star: 2, items: [] },
      { name: "Braum", team: 1, col: 3, row: 6, star: 2, items: [] },
      { name: "Rakan", team: 1, col: 2, row: 5, star: 2, items: [] },
    ],
    opts: { seed: 1, traits: false },
  }).rec;
  const illaoiId = Number(Object.entries(rec.units).find(([, unit]) => unit.name === "Illaoi")![0]);
  const hitTargets = new Set(rec.ev
    .filter((event) => event.k === "dmg" && event.src === illaoiId && event.t < 2)
    .map((event) => event.tgt));
  const braumId = Number(Object.entries(rec.units).find(([, unit]) => unit.name === "Braum")![0]);
  const rakanId = Number(Object.entries(rec.units).find(([, unit]) => unit.name === "Rakan")![0]);
  assert.ok(hitTargets.has(braumId));
  assert.ok(hitTargets.has(rakanId));
});

test("engine requiresStatus gate blocks damage until the status exists", () => {
  const data = structuredClone(fixtureDataset);
  const caster = data.champions.duelist!;
  caster.stats.hp = 10000;
  caster.stats.attackSpeed = 2;
  caster.ability.castInterval = 0.5;
  caster.ability.castTime = 0;
  caster.ability.effects = [
    { kind: "damage", amount: 100, damageType: "physical", targets: "current", requiresStatus: "Mark", effectTag: "core" },
    { kind: "status", statusName: "Mark", duration: 5, targets: "current" },
  ];
  const target = data.champions.ranger!;
  target.stats.hp = 10000;
  target.stats.damage = 0;
  target.stats.attackSpeed = 0.1;
  target.ability.canCast = false;
  const record = simulateBattle(data, fixtureInput({
    setup: [
      { id: "caster", championId: "duelist", team: 0, position: { col: 3, row: 7 }, star: 1 },
      { id: "target", championId: "ranger", team: 1, position: { col: 3, row: 4 }, star: 1 },
    ],
    options: { ...fixtureInput().options, maxTime: 3 },
  }));
  const coreHits = record.ev.filter((event) => event.k === "dmg" && event.effectTag === "core");
  const marks = record.ev.filter((event) => event.k === "statusApplied" && event.name === "Mark");
  assert.ok(marks.length >= 1);
  assert.ok(coreHits.length >= 1);
  assert.ok((marks[0]?.t ?? Infinity) < (coreHits[0]?.t ?? -Infinity), "bonus damage needs the mark from an earlier cast");
});

test("engine lowestHpDamagedAlly shields only a damaged ally", () => {
  const data = structuredClone(fixtureDataset);
  const caster = data.champions.duelist!;
  caster.stats.hp = 5000;
  caster.stats.damage = 0;
  caster.stats.attackSpeed = 0.1;
  caster.ability.castInterval = 0.5;
  caster.ability.castTime = 0;
  caster.ability.effects = [];
  caster.ability.castStartEffects = [{ kind: "shield", amount: 100, duration: 4, targets: "lowestHpDamagedAlly" }];
  data.champions.ally = {
    ...structuredClone(fixtureDataset.champions.duelist!),
    id: "ally",
    name: "Ally",
    stats: { ...fixtureDataset.champions.duelist!.stats, hp: 1000, damage: 0, attackSpeed: 0.1 },
    ability: { ...fixtureDataset.champions.duelist!.ability, canCast: false },
  };
  const enemy = data.champions.ranger!;
  enemy.stats.hp = 5000;
  enemy.stats.attackSpeed = 1;
  enemy.ability.canCast = false;
  const record = simulateBattle(data, fixtureInput({
    setup: [
      { id: "caster", championId: "duelist", team: 0, position: { col: 3, row: 7 }, star: 1 },
      { id: "ally", championId: "ally", team: 0, position: { col: 3, row: 5 }, star: 1 },
      { id: "enemy", championId: "ranger", team: 1, position: { col: 3, row: 2 }, star: 1 },
    ],
    options: { ...fixtureInput().options, maxTime: 2 },
  }));
  const damage = record.ev.find((event) => event.k === "dmg" && event.src === "enemy" && event.tgt === "ally");
  const shield = record.ev.find((event) => event.k === "shield" && event.src === "caster");
  assert.ok(damage && shield);
  assert.equal(shield.tgt, "ally");
  assert.ok(shield.t > damage.t);
});


test("Nunu rolls his disco ball around the board, damaging enemies on a 1s per-target cooldown", () => {
  const nunu = championUnit("DA_Nunu19", 2);
  const enemy = {
    id: "e1", team: 1, position: { col: 4, row: 4 }, deadAt: null, hp: 1000,
    stats: { hp: 1000, magicResist: 0 }, cc: { untargetable: 0, stealth: 0 },
  } as unknown as UnitRuntime;
  const hits: Array<{ amount: number; effectTag: string | undefined; target: string }> = [];
  (nunu as unknown as { engineRef: { units: UnitRuntime[]; damage: Function } }).engineRef = {
    units: [nunu, enemy],
    damage: (_source: UnitRuntime, target: UnitRuntime, amount: number, _type: string, _crit: boolean, _tag: string, _bounce: number, _hit: Set<string>, effectTag?: string) => {
      hits.push({ amount, effectTag, target: target.id });
    },
  };
  nunuBehavior.onCombatStart!(nunu);
  assert.equal(nunu.stats.manaRegen, 10);
  nunuBehavior.onUpdate!(nunu, 0);
  assert.equal(nunu.gotoPosition?.col, 6);
  assert.equal(nunu.gotoPosition?.row, 0);
  assert.deepEqual(hits.map((hit) => hit.amount), [180]);
  assert.equal(hits[0]?.effectTag, "disco ball");

  nunuBehavior.onUpdate!(nunu, 0.5);
  assert.equal(hits.length, 1, "same target waits for DamageCooldown");
  nunuBehavior.onUpdate!(nunu, 1);
  assert.equal(hits.length, 2);

  nunuBehavior.onCastStart!(nunu, undefined, () => {});
  assert.equal(nunuBehavior.movementSpeedMultiplier!(nunu), 0.21 * 1.75);
  nunuBehavior.onUpdate!(nunu, 2);
  assert.equal(hits.at(-1)?.amount, 180 * 1.3);
  nunuBehavior.onCastStart!(nunu, undefined, () => {});
  nunuBehavior.onUpdate!(nunu, 3);
  assert.equal(hits.at(-1)?.amount, 180 * 1.6);

  nunu.position = { col: 6, row: 0 };
  nunuBehavior.onUpdate!(nunu, 3.5);
  assert.deepEqual(nunu.gotoPosition, { col: 5, row: 0 });
});

test("Nunu's disco ball travels across the board and speeds up after active casts", () => {
  const data = structuredClone(dataset);
  const nunu = data.champions.DA_Nunu19!;
  nunu.stats.initialMana = 100;
  nunu.stats.mana = 100;
  const dummy = data.champions.DA_Braum19!;
  dummy.stats.hp = 100000;
  dummy.stats.damage = 0;
  dummy.stats.attackSpeed = 0.1;
  dummy.ability.canCast = false;
  const rec = simulateRequest(data, {
    setup: [
      { name: "Nunu & Willump", team: 0, col: 1, row: 4, star: 2, items: [] },
      { name: "Braum", team: 1, col: 6, row: 0, star: 2, items: [] },
    ],
    opts: { seed: 1, traits: false },
  }).rec;
  const nunuId = Number(Object.entries(rec.units).find(([, unit]) => unit.name === "Nunu & Willump")![0]);
  const positions = rec.frames
    .filter((frame) => frame.t <= 16 && frame.u[nunuId])
    .map((frame) => frame.u[nunuId]!);
  const start = positions[0]!;
  const maxDistance = Math.max(...positions.map((frame) => Math.hypot(frame[0] - start[0], frame[1] - start[1])));
  assert.ok(maxDistance > 3, "Nunu should roll well beyond his starting tile");
  const hits = rec.ev.filter((event) => event.k === "dmg" && event.src === nunuId && event.tag === "disco ball");
  assert.ok(hits.length > 0);
  assert.ok(rec.ev.some((event) => event.k === "cast" && event.u === nunuId));
  assert.ok(hits.some((event) => (event.rawDamage ?? 0) > 180), "active cast boosts disco ball damage");
});


test("Bard dataset no longer duplicates the meep wave effect", () => {
  assert.deepEqual(dataset.champions.DA_Bard19!.ability.effects, []);
  const wave = bardBehavior.abilityEffectsForCast!(championUnit("DA_Bard19", 2));
  assert.equal(wave.length, 1);
  assert.equal(wave[0]?.targets, "nearestEnemies");
  assert.equal(wave[0]?.repeat, undefined);
});

test("Ekko always casts heal + damage, including when no rewind damage is stored", () => {
  const ekko = championUnit("DA_Ekko19", 2);
  ekko.championState.ekkoCurrentTime = 1;
  const idle = ekkoBehavior.abilityEffectsForCast!(ekko);
  assert.equal(idle.length, 2);
  assert.equal(idle[0]?.kind, "heal");
  assert.equal(idle[0]?.amount, 150);
  assert.equal(idle[1]?.kind, "damage");
  assert.equal(idle[1]?.amount, 345);
  assert.equal(idle[1]?.targets, "current");

  ekko.championState.ekkoCurrentTime = 5;
  ekkoBehavior.onDamageTaken!(ekko, ekko, 200, false);
  const rewind = ekkoBehavior.abilityEffectsForCast!(ekko);
  assert.equal(rewind[0]?.amount, 150 + 60);
  assert.equal(ekko.championState.ekkoRewindDamage, 0);
  assert.deepEqual(dataset.champions.DA_Ekko19!.ability.effects, []);
});

test("Rell casts Rhythm Blaster speakers while unmounted and slams when mounted", () => {
  const rell = championUnit("DA_Rell19", 2);
  const enemy = {
    id: "e1", team: 1, position: { col: 4, row: 4 }, deadAt: null, hp: 1000,
    cc: { untargetable: 0, stealth: 0 },
  } as unknown as UnitRuntime;
  const hits: Array<{ target: string; amount: number; effectTag: string | undefined }> = [];
  (rell as unknown as { engineRef: { time: number; units: UnitRuntime[]; damage: Function } }).engineRef = {
    time: 4.5,
    units: [rell, enemy],
    damage: (_s: UnitRuntime, target: UnitRuntime, amount: number, _t: string, _c: boolean, _tag: string, _b: number, _h: Set<string>, effectTag?: string) => {
      hits.push({ target: target.id, amount, effectTag });
    },
  };
  assert.equal(rellBehavior.castStartEffectsForCast!(rell)[0]?.kind, "shield");
  assert.equal(rellBehavior.castStartEffectsForCast!(rell)[0]?.amount, 800);
  rellBehavior.onCastStart!(rell, enemy, () => {});
  rellBehavior.onUpdate!(rell, 5.79);
  assert.equal(hits.length, 0);
  rellBehavior.onUpdate!(rell, 5.8);
  assert.equal(hits.length, 3);
  assert.ok(hits.every((hit) => hit.amount === 156 && hit.effectTag === "speaker"));
  rellBehavior.onUpdate!(rell, 6.8);
  assert.equal(hits.length, 6);

  rell.statuses = [{ effectType: "Mounted" } as never];
  const slam = rellBehavior.abilityEffectsForCast!(rell);
  assert.equal(slam.length, 2);
  assert.equal(slam[0]?.effectTag, "Metal Pony Club");
  assert.equal(slam[0]?.amount, 187.2);
  assert.equal(slam[1]?.effectTag, "split");
  assert.equal(slam[1]?.splitAmongTargets, true);
  assert.equal(dataset.champions.DA_Rell19!.ability.castStartEffects?.some((effect) => effect.statusName === "Mounted"), false);
});

test("Nidalee casts Dance of Life below the Cougar threshold and returns to human under 50% Health", () => {
  const nidalee = championUnit("DA_Nidalee19", 2);
  nidalee.hp = nidalee.stats.hp * 0.6;
  const effects = nidaleeBehavior.abilityEffectsForCast!(nidalee);
  assert.equal(nidalee.championState.nidaleeCougar, 0);
  assert.equal(effects.find((effect) => effect.kind === "heal")?.amount, 525);
  assert.equal(effects.find((effect) => effect.effectTag === "javelin")?.amount, 540);
  assert.equal(effects.find((effect) => effect.effectTag === "flower")?.repeat, 3);

  nidalee.hp = nidalee.stats.hp;
  assert.equal(nidaleeBehavior.abilityEffectsForCast!(nidalee)[0]?.effectTag, "pounce");
  assert.equal(nidalee.championState.nidaleeCougar, 1);
  nidalee.hp = nidalee.stats.hp * 0.4;
  nidaleeBehavior.onDamageTaken!(nidalee, nidalee, 100, false, 1);
  assert.equal(nidalee.championState.nidaleeCougar, 0);
});

test("Taliyah uses WaveEveryNthCast and KnockupDuration at 3-star", () => {
  const taliyah = championUnit("DA_Taliyah19", 3);
  const effects = taliyahBehavior.abilityEffectsForCast!(taliyah);
  assert.ok(effects.some((effect) => effect.effectTag === "wave"));
  assert.equal(effects.find((effect) => effect.kind === "stun")?.duration, 10);
  const two = championUnit("DA_Taliyah19", 2);
  assert.ok(taliyahBehavior.abilityEffectsForCast!(two).every((effect) => effect.effectTag === "rock"));
});

test("Shyvana active shield uses star-scaled ShieldAP plus 10% max Health", () => {
  const one = championUnit("DA_Shyvana19", 1);
  const three = championUnit("DA_Shyvana19", 3);
  assert.ok(Math.abs(Number(shyvanaBehavior.castStartEffectsForCast!(one)[0]?.amount) - (350 + one.stats.hp * 0.1)) < 1e-9);
  assert.ok(Math.abs(Number(shyvanaBehavior.castStartEffectsForCast!(three)[0]?.amount) - (1000 + three.stats.hp * 0.1)) < 1e-9);
});

test("Akali K/DA ignite only damages Painted enemies", () => {
  const akali = championUnit("DA_AkaliKDA19", 2);
  akaliKdaBehavior.abilityEffectsForCast!(akali);
  akaliKdaBehavior.abilityEffectsForCast!(akali);
  const ignite = akaliKdaBehavior.abilityEffectsForCast!(akali)[0];
  assert.equal(ignite?.requiresStatus, "Painted");
});


test("Aurora's best-line blast hits each enemy in the line once with primary for top 2 HP", () => {
  const data = structuredClone(dataset);
  const aurora = data.champions.DA_Aurora19!;
  aurora.stats.initialMana = 60;
  aurora.stats.mana = 60;
  aurora.ability.castTime = 0.2;
  aurora.ability.movementPhases = [];
  const dummy = data.champions.DA_Braum19!;
  dummy.stats.hp = 100000;
  dummy.stats.damage = 0;
  dummy.stats.attackSpeed = 0.1;
  dummy.stats.range = 4;
  dummy.stats.magicResist = 0;
  dummy.ability.canCast = false;
  const record = simulateBattle(data, fixtureInput({
    setup: [
      { id: "aurora", championId: "DA_Aurora19", team: 0, position: { col: 3, row: 7 }, star: 2 },
      { id: "a", championId: "DA_Braum19", team: 1, position: { col: 4, row: 7 }, star: 1 },
      { id: "b", championId: "DA_Braum19", team: 1, position: { col: 5, row: 7 }, star: 1 },
      { id: "c", championId: "DA_Braum19", team: 1, position: { col: 6, row: 7 }, star: 1 },
    ],
    options: { ...fixtureInput().options, traits: false, maxTime: 2.5 },
  }));
  const hits = record.ev.filter((event) => event.k === "dmg" && event.src === "aurora" && event.tag === "spell" && event.t < 2);
  assert.equal(hits.length, 3, "primary hits 2 highest-HP line enemies and secondary hits the third once");
  assert.deepEqual(hits.map((event) => event.amount ?? 0).sort((a, b) => a - b), [145, 480, 480]);
  const effects = auroraBehavior.abilityEffectsForCast!(championUnit("DA_Aurora19", 2));
  assert.equal(effects.length, 1);
  assert.equal(effects[0]?.targets, "bestLine");
  assert.equal(effects[0]?.primaryTargetCount, 2);
  assert.equal(effects[0]?.amount, 480);
  assert.equal(effects[0]?.secondaryAmount, 145);
  assert.equal(effects[0]?.visuals?.[0]?.radius, 0.7);
  assert.equal(effects[0]?.secondaryVisuals?.[0]?.radius, 0.45);
  assert.equal(record.fx.filter((fx) => fx.src === "aurora" && fx.kind === "burst" && fx.t > 0).length, 3);
  const lineFx = record.fx.filter((fx) => fx.src === "aurora" && fx.kind === "line");
  assert.equal(lineFx.length, 1);
  assert.ok((lineFx[0]?.width ?? 0) >= 0.5, "line ribbon should be wide enough to cover all hit targets");
  const lineStart = lineFx[0]!.from as { x: number; y: number };
  const lineEnd = lineFx[0]!.to as { x: number; y: number };
  const lineLength = Math.hypot(lineEnd.x - lineStart.x, lineEnd.y - lineStart.y) || 1;
  const ux = (lineEnd.x - lineStart.x) / lineLength;
  const uy = (lineEnd.y - lineStart.y) / lineLength;
  let maxProjection = 0;
  for (const hit of hits) {
    const center = record.frames[0]!.u[String(hit.tgt)]!;
    const rx = center[0] - lineStart.x;
    const ry = center[1] - lineStart.y;
    const perpendicular = Math.abs(rx * uy - ry * ux);
    const projection = rx * ux + ry * uy;
    maxProjection = Math.max(maxProjection, projection);
    assert.ok(perpendicular <= (lineFx[0]!.width ?? 0) + 1e-6, "line must touch every hit target");
  }
  assert.ok(lineLength > maxProjection + 0.5, "line must extend to the end of the board");
  assert.deepEqual(dataset.champions.DA_Aurora19!.ability.effects, []);
});

test("Locke nails hit a 1-hex area around the furthest target within 4 hexes, stack marks, then finale", () => {
  const data = structuredClone(dataset);
  const locke = data.champions.DA_Locke19!;
  locke.stats.initialMana = 25;
  locke.stats.mana = 25;
  locke.ability.castTime = 0.2;
  for (const id of ["DA_Braum19", "DA_Rakan19", "DA_Jinx19"]) {
    const enemy = data.champions[id]!;
    enemy.stats.hp = 100000;
    enemy.stats.damage = 0;
    enemy.stats.attackSpeed = 0.1;
    enemy.stats.range = 4;
    enemy.stats.magicResist = 0;
    enemy.ability.canCast = false;
  }
  const record = simulateBattle(data, fixtureInput({
    setup: [
      { id: "locke", championId: "DA_Locke19", team: 0, position: { col: 3, row: 7 }, star: 2 },
      { id: "near", championId: "DA_Braum19", team: 1, position: { col: 3, row: 6 }, star: 1 },
      { id: "far", championId: "DA_Jinx19", team: 1, position: { col: 3, row: 3 }, star: 1 },
      { id: "adjacent", championId: "DA_Jinx19", team: 1, position: { col: 3, row: 4 }, star: 1 },
      { id: "tooFar", championId: "DA_Braum19", team: 1, position: { col: 0, row: 0 }, star: 1 },
    ],
    options: { ...fixtureInput().options, traits: false, maxTime: 2.5 },
  }));
  const hits = record.ev.filter((event) => event.k === "dmg" && event.src === "locke" && event.t <= 1.9);
  const nailHits = hits.filter((event) => event.effectTag === "nail");
  assert.equal(nailHits.length, 6, "three nails hit the furthest target and its adjacent enemy");
  assert.deepEqual([...new Set(nailHits.map((event) => event.tgt))].sort(), ["adjacent", "far"]);
  assert.deepEqual(nailHits.filter((event) => event.tgt === "far").map((event) => event.amount), [20, 25, 30]);
  const finale = hits.find((event) => event.effectTag === "finale");
  assert.ok(finale, "finale should resolve after the third nail");
  assert.equal(finale?.tgt, "far");
  assert.ok(Math.abs((finale?.t ?? 0) - 1.8) < 1e-9);
  assert.deepEqual(record.ev.some((event) => event.k === "dmg" && event.src === "locke" && event.tgt === "tooFar" && event.t <= 1.9), false);
  const finalAmp = Math.abs(lockeBehavior.damageAmp!(championUnit("DA_Locke19", 2), {
    statuses: [{ effectType: "Locke Mark", stacks: 3 }],
  } as unknown as UnitRuntime) - 0.45);
  assert.ok(finalAmp < 1e-9);
});


test("Lucian dashes 3 hexes horizontally toward the target's column and cancels off-board dashes", () => {
  const run = (lucianCol: number, targetCol: number) => {
    const data = structuredClone(dataset);
    const lucian = data.champions.DA_Lucian19!;
    lucian.stats.initialMana = 20;
    lucian.stats.mana = 20;
    lucian.ability.castTime = 0.01;
    const dummy = data.champions.DA_Braum19!;
    dummy.stats.hp = 100000;
    dummy.stats.damage = 0;
    dummy.stats.attackSpeed = 0.1;
    dummy.stats.range = 4;
    dummy.ability.canCast = false;
    const record = simulateBattle(data, fixtureInput({
      setup: [
        { id: "lucian", championId: "DA_Lucian19", team: 0, position: { col: lucianCol, row: 7 }, star: 2 },
        { id: "target", championId: "DA_Braum19", team: 1, position: { col: targetCol, row: 3 }, star: 1 },
      ],
      options: { ...fixtureInput().options, traits: false, maxTime: 0.6 },
    }));
    const frame = record.frames.reduce((a, b) => Math.abs(a.t - 0.5) < Math.abs(b.t - 0.5) ? a : b);
    return frame.u.lucian!;
  };
  const right = run(3, 4);
  assert.deepEqual([right[0], right[1]], [6.5, 6.06217782649107]);
  const leftTie = run(3, 3);
  assert.deepEqual([leftTie[0], leftTie[1]], [0.5, 6.06217782649107]);
  const offBoard = run(5, 6);
  assert.deepEqual([offBoard[0], offBoard[1]], [5.5, 6.06217782649107]);
});

test("Graves skips the dash when already adjacent and otherwise dashes to the nearest hex around target in 0.2s", () => {
  const run = (targetRow: number) => {
    const data = structuredClone(dataset);
    const graves = data.champions.DA_Graves19!;
    graves.stats.initialMana = 30;
    graves.stats.mana = 30;
    graves.ability.castTime = 0;
    const dummy = data.champions.DA_Braum19!;
    dummy.stats.hp = 100000;
    dummy.stats.damage = 0;
    dummy.stats.attackSpeed = 0.1;
    dummy.stats.range = 4;
    dummy.ability.canCast = false;
    return simulateBattle(data, fixtureInput({
      setup: [
        { id: "graves", championId: "DA_Graves19", team: 0, position: { col: 3, row: 7 }, star: 2 },
        { id: "target", championId: "DA_Braum19", team: 1, position: { col: 3, row: targetRow }, star: 1 },
      ],
      options: { ...fixtureInput().options, traits: false, maxTime: 0.5 },
    }));
  };
  // Adjacent target: cast does not move Graves at all.
  const adjacent = run(6);
  assert.ok(adjacent.ev.find((event) => event.k === "castStart" && event.src === "graves"));
  assert.equal(adjacent.ev.some((event) => event.k === "movement" && event.src === "graves"), false);
  const adjacentFrame = adjacent.frames.reduce((a, b) => Math.abs(a.t - 0.3) < Math.abs(b.t - 0.3) ? a : b);
  assert.deepEqual([adjacentFrame.u.graves![0], adjacentFrame.u.graves![1]], [3.5, 6.06217782649107]);

  // Two hexes away: dash lands on the nearest free hex around target and lasts 0.2 s.
  const distant = run(5);
  const cast = distant.ev.find((event) => event.k === "castStart" && event.src === "graves");
  assert.ok(cast);
  const movement = distant.ev.find((event) => event.k === "movement" && event.src === "graves");
  assert.ok(movement, "dash should start one tick after the cast");
  assert.equal(movement.duration, 0.2);
  assert.deepEqual(movement.to, { col: 3, row: 6 });
  assert.ok(Math.abs(movement.t - (cast.t + 1 / 30)) < 1e-9);
  const midFrame = distant.frames.find((frame) => Math.abs(frame.t - 0.2) < 1e-9)!;
  assert.equal(midFrame.u.graves![8], 2, "Graves is still dashing at 0.2 s");
  assert.ok(midFrame.u.graves![1] < 5.35 && midFrame.u.graves![1] > 5.3, "dash is still mid-way before the end");
  const endFrame = distant.frames.find((frame) => Math.abs(frame.t - 0.23333333333333334) < 1e-9)!;
  assert.notEqual(endFrame.u.graves![8], 2);
  assert.deepEqual([endFrame.u.graves![0], endFrame.u.graves![1]], [3, 5.196152422706632]);
});
