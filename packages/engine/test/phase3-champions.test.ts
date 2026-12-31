import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ahriBehavior } from "../src/champions/ahri.ts";
import { akaliKdaBehavior } from "../src/champions/akali-kda.ts";
import { akaliTrueDamageBehavior } from "../src/champions/akali-true-damage.ts";
import { aluneBehavior } from "../src/champions/alune.ts";
import { nasusBehavior } from "../src/champions/nasus.ts";
import { neekoBehavior } from "../src/champions/neeko.ts";
import { nidaleeBehavior } from "../src/champions/nidalee.ts";
import { alistarBehavior } from "../src/champions/alistar.ts";
import { auroraBehavior } from "../src/champions/aurora.ts";
import { braumBehavior } from "../src/champions/braum.ts";
import { briarBehavior } from "../src/champions/briar.ts";
import { galioBehavior } from "../src/champions/galio.ts";
import { camilleBehavior } from "../src/champions/camille.ts";
import { jannaBehavior } from "../src/champions/janna.ts";
import { jaxBehavior } from "../src/champions/jax.ts";
import { karthusBehavior } from "../src/champions/karthus.ts";
import { kaynBehavior } from "../src/champions/kayn.ts";
import { kobukoBehavior } from "../src/champions/kobuko.ts";
import { ksanteBehavior } from "../src/champions/ksante.ts";
import { leonaBehavior } from "../src/champions/leona.ts";
import { lockeBehavior } from "../src/champions/locke.ts";
import { luxBehavior } from "../src/champions/lux.ts";
import { missFortuneBehavior } from "../src/champions/miss-fortune.ts";
import { mordekaiserBehavior } from "../src/champions/mordekaiser.ts";
import { nunuBehavior } from "../src/champions/nunu.ts";
import { pykeBehavior } from "../src/champions/pyke.ts";
import { qiyanaBehavior, qiyanaRingColor } from "../src/champions/qiyana.ts";
import { samiraBehavior } from "../src/champions/samira.ts";
import { seraphineBehavior } from "../src/champions/seraphine.ts";
import { settBehavior } from "../src/champions/sett.ts";
import { sonaBehavior } from "../src/champions/sona.ts";
import { renataBehavior } from "../src/champions/renata.ts";
import { rellBehavior } from "../src/champions/rell.ts";
import { shyvanaBehavior } from "../src/champions/shyvana.ts";
import { syndraBehavior } from "../src/champions/syndra.ts";
import { smeechBehavior } from "../src/champions/smeech.ts";
import { yasuoBehavior } from "../src/champions/yasuo.ts";
import { threshBehavior } from "../src/champions/thresh.ts";
import { tibbersBehavior } from "../src/champions/tibbers.ts";
import { vayneBehavior } from "../src/champions/vayne.ts";
import { viBehavior } from "../src/champions/vi.ts";
import { varusBehavior } from "../src/champions/varus.ts";
import { viegoBehavior } from "../src/champions/viego.ts";
import { vladimirBehavior } from "../src/champions/vladimir.ts";
import { xayahBehavior } from "../src/champions/xayah.ts";
import { zoeBehavior } from "../src/champions/zoe.ts";
import { amumuBehavior } from "../src/champions/amumu.ts";
import { annieBehavior } from "../src/champions/annie.ts";
import { baronNashorBehavior } from "../src/champions/baron-nashor.ts";
import { garenBehavior } from "../src/champions/garen.ts";
import { illaoiBehavior } from "../src/champions/illaoi.ts";
import { jinxBehavior } from "../src/champions/jinx.ts";
import { katarinaBehavior } from "../src/champions/katarina.ts";
import { leeSinBehavior } from "../src/champions/lee-sin.ts";
import { lilliaBehavior } from "../src/champions/lillia.ts";
import { lucianBehavior } from "../src/champions/lucian.ts";
import { malzaharBehavior } from "../src/champions/malzahar.ts";
import { melBehavior } from "../src/champions/mel.ts";
import { rakanBehavior } from "../src/champions/rakan.ts";
import { renektonBehavior } from "../src/champions/renekton.ts";
import { taricBehavior } from "../src/champions/taric.ts";
import { tristanaBehavior } from "../src/champions/tristana.ts";
import { wukongBehavior } from "../src/champions/wukong.ts";
import { yorickBehavior } from "../src/champions/yorick.ts";
import { zacBehavior } from "../src/champions/zac.ts";
import { drMundoBehavior } from "../src/champions/dr-mundo.ts";
import { bardBehavior } from "../src/champions/bard.ts";
import { eliseBehavior } from "../src/champions/elise.ts";
import { ezrealBehavior } from "../src/champions/ezreal.ts";
import { gwenBehavior } from "../src/champions/gwen.ts";
import { sennaBehavior } from "../src/champions/senna.ts";
import { yunaraBehavior } from "../src/champions/yunara.ts";
import { gragasBehavior } from "../src/champions/gragas.ts";
import { evelynnBehavior } from "../src/champions/evelynn.ts";
import { gravesBehavior } from "../src/champions/graves.ts";
import { jhinBehavior } from "../src/champions/jhin.ts";
import { kayleBehavior } from "../src/champions/kayle.ts";
import { apheliosBehavior } from "../src/champions/aphelios.ts";
import { teemoBehavior } from "../src/champions/teemo.ts";
import { zeriBehavior } from "../src/champions/zeri.ts";
import { resolveDamage } from "../src/systems/damage.ts";
import { simulateRequest } from "../src/contracts.ts";
import type { EngineDataset, UnitRuntime } from "../src/types.ts";
import { fixtureDataset } from "./fixtures.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

function championUnit(championId: string, star: 1 | 2 | 3, overrides: Partial<UnitRuntime> = {}): UnitRuntime {
  const champion = dataset.champions[championId]!;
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
    stats: { ...champion.stats, hp: champion.stats.hp * [1, 1.8, 3.24][star - 1]! },
    hp: champion.stats.hp * [1, 1.8, 3.24][star - 1]!,
    ...overrides,
  } as UnitRuntime;
}

test("Dr. Mundo pumps up at 3000 max Health and adds percentage Health + flat magic damage on attacks", () => {
  const unit = championUnit("DA_DrMundo19", 2, { stats: { ...dataset.champions.DA_DrMundo19!.stats, hp: 3200 }, hp: 2400 });
  drMundoBehavior.onCombatStart!(unit);
  assert.equal(unit.stats.hp, 4000);
  assert.equal(unit.hp, 3200);
  const hit = drMundoBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 195);
  assert.equal(hit?.bonusDamage?.damageType, "magic");

  const below = championUnit("DA_DrMundo19", 2, { stats: { ...dataset.champions.DA_DrMundo19!.stats, hp: 2999 }, hp: 2400 });
  drMundoBehavior.onCombatStart!(below);
  assert.equal(below.stats.hp, 2999);
  assert.equal(drMundoBehavior.onBasicAttackHit!(below, below), undefined);
});

test("Gwen's attack cone hits nearby enemies for MagicDamageCalc2", () => {
  const unit = championUnit("DA_Gwen19", 2);
  const target = { id: "target", team: 1, position: { col: 3, row: 3 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const near = { id: "near", team: 1, position: { col: 3, row: 4 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const far = { id: "far", team: 1, position: { col: 3, row: 6 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const ally = { id: "ally", team: 0, position: { col: 4, row: 3 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const area = gwenBehavior.onBasicAttackArea!(unit, target, [target, near, far, ally]);
  assert.equal(area.length, 1);
  assert.equal(area[0]?.target.id, "near");
  assert.equal(area[0]?.amount, 35);
  assert.equal(area[0]?.effectTag, "Glimmer cone");
});

test("Briar replaces her next three attacks with Frenzy slashes", () => {
  const unit = championUnit("DA_Briar19", 2);
  briarBehavior.onCastComplete!(unit, () => {});
  for (let index = 0; index < 3; index += 1) {
    const attack = briarBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" });
    assert.equal(attack.amount, 125);
    assert.equal(attack.effectTag, "Frenzy");
  }
  const normal = briarBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" });
  assert.equal(normal.amount, 100);
});

test("Senna blasts and marks unmarked targets, then detonates and removes the mark for Damage Amp", () => {
  const unit = championUnit("DA_Senna19", 2);
  const unmarked = { statuses: [] } as unknown as UnitRuntime;
  sennaBehavior.onCastStart!(unit, unmarked, () => {});
  const markEffects = sennaBehavior.abilityEffectsForCast!(unit);
  assert.equal(markEffects.find((effect) => effect.kind === "damage")?.amount, 300);
  assert.equal(markEffects.find((effect) => effect.kind === "status")?.statusName, "Senna Mark");
  assert.equal(markEffects.find((effect) => effect.kind === "status")?.duration, 10);

  const marked = { statuses: [{ effectType: "Senna Mark" }] } as unknown as UnitRuntime;
  sennaBehavior.onCastStart!(unit, marked, () => {});
  const detonateEffects = sennaBehavior.abilityEffectsForCast!(unit);
  assert.equal(detonateEffects.find((effect) => effect.kind === "damage")?.amount, 450);
  assert.ok(detonateEffects.some((effect) => effect.kind === "removeStatus" && effect.statusName === "Senna Mark"));
  const amp = detonateEffects.find((effect) => effect.statusName === "Senna Damage Amp");
  assert.deepEqual(amp?.statusModifiers, { damageAmp: 0.08 });
});

test("removeStatus strips statuses and emits statusRemoved", () => {
  const data = structuredClone(fixtureDataset);
  const blue = data.champions.duelist!;
  blue.stats.initialMana = 100;
  blue.stats.mana = 100;
  blue.ability.castTime = 0;
  blue.ability.effects = [
    { kind: "status", statusName: "Test Mark", duration: 10, targets: "current" },
    { kind: "removeStatus", statusName: "Test Mark", targets: "current" },
  ];
  data.champions.ranger!.ability.canCast = false;
  const record = simulateRequest(data, {
    setup: [
      { name: "Duelist", team: 0, col: 3, row: 7, star: 1 },
      { name: "Ranger", team: 1, col: 3, row: 4, star: 1 },
    ],
    opts: { seed: 1, critAvg: false, traits: false, targeting: "euclidean", level: 8 },
  }).rec;
  assert.ok(record.ev.some((event) => event.k === "st" && event.name === "Test Mark"));
  assert.ok(record.ev.some((event) => event.k === "statusRemoved" && event.name === "Test Mark"));
});


test("Karthus recasts at 70% of the previous cast on kill", () => {
  const unit = championUnit("DA_Karthus19", 2);
  karthusBehavior.onCastStart!(unit, undefined, () => {});
  const first = karthusBehavior.onKill!(unit, unit) as Array<{ amount?: number }>;
  assert.ok(Math.abs((first[0]?.amount ?? 0) - 660 * 0.7) < 1e-9);
  const second = karthusBehavior.onKill!(unit, unit) as Array<{ amount?: number }>;
  assert.ok(Math.abs((second[0]?.amount ?? 0) - 660 * 0.7 * 0.7) < 1e-9);
});

test("Camille hookshots on kill and Senna gains Damage Amp from marked kills", () => {
  const camille = championUnit("DA_Camille19", 2);
  const camilleEffects = camilleBehavior.onKill!(camille, camille) as Array<{ amount?: number; effectTag?: string }>;
  assert.equal(camilleEffects[0]?.amount, 135);
  assert.equal(camilleEffects[0]?.effectTag, "Hookshot");

  const senna = championUnit("DA_Senna19", 2);
  assert.equal(sennaBehavior.onKill!(senna, { statuses: [] } as unknown as UnitRuntime), undefined);
  const marked = sennaBehavior.onKill!(senna, { statuses: [{ effectType: "Senna Mark" }] } as unknown as UnitRuntime) as Array<{ statusModifiers?: unknown }>;
  assert.deepEqual(marked[0]?.statusModifiers, { damageAmp: 0.08 });
});

test("Thresh passive Captivates the farthest non-Captivated enemy every 6 seconds", () => {
  const unit = championUnit("DA_Thresh19", 1);
  const near = { id: "near", team: 1, position: { col: 3, row: 3 }, deadAt: null, hp: 100, cc: { untargetable: 0 }, statuses: [] } as unknown as UnitRuntime;
  const far = { id: "far", team: 1, position: { col: 0, row: 0 }, deadAt: null, hp: 100, cc: { untargetable: 0 }, statuses: [] } as unknown as UnitRuntime;
  const applied: Array<{ target: string; type: string; duration: number }> = [];
  threshBehavior.onUpdate!(unit, 6, {
    units: [unit, near, far],
    applyStatus: (target, type, _sourceId, duration) => applied.push({ target: target.id, type, duration: duration ?? 0 }),
  });
  assert.deepEqual(applied, [{ target: "far", type: "Captivate", duration: 12 }]);
  threshBehavior.onUpdate!(unit, 6.5, {
    units: [unit, near, far],
    applyStatus: (target, type, _sourceId, duration) => applied.push({ target: target.id, type, duration: duration ?? 0 }),
  });
  assert.equal(applied.length, 1);
});


test("Janna triggers Heaven's Gale on the 4th cast and on the first cast at 3-star", () => {
  const unit = championUnit("DA_Janna19", 2);
  for (let cast = 1; cast <= 3; cast += 1) {
    assert.deepEqual(jannaBehavior.abilityEffectsForCast!(unit), []);
  }
  const storm = jannaBehavior.abilityEffectsForCast!(unit);
  assert.equal(storm.length, 1);
  assert.equal(storm[0]?.kind, "damageOverTime");
  assert.equal(storm[0]?.amount, 3000);
  assert.equal(storm[0]?.duration, 45);

  const threeStar = championUnit("DA_Janna19", 3);
  const first = jannaBehavior.abilityEffectsForCast!(threeStar);
  assert.equal(first.length, 1);
  assert.equal(first[0]?.amount, 9000);
});

test("Yasuo every third cast adds knockup and slam damage", () => {
  const unit = championUnit("DA_Yasuo19", 2);
  assert.deepEqual(yasuoBehavior.abilityEffectsForCast!(unit), []);
  assert.deepEqual(yasuoBehavior.abilityEffectsForCast!(unit), []);
  const third = yasuoBehavior.abilityEffectsForCast!(unit);
  assert.equal(third.find((effect) => effect.effectTag === "Knockup")?.amount, 600);
  assert.ok(third.some((effect) => effect.kind === "stun"));
  assert.equal(third.find((effect) => effect.effectTag === "slam")?.amount, 270 + 45);
  assert.equal(third.find((effect) => effect.effectTag === "slam")?.radius, 1);

  const threeStar = championUnit("DA_Yasuo19", 3);
  yasuoBehavior.abilityEffectsForCast!(threeStar);
  yasuoBehavior.abilityEffectsForCast!(threeStar);
  const thirdThreeStar = yasuoBehavior.abilityEffectsForCast!(threeStar);
  assert.equal(thirdThreeStar.find((effect) => effect.effectTag === "slam")?.radius, 2);
});

test("Nunu gains passive Mana Regen and Mordekaiser gains Durability plus range on cast", () => {
  const nunu = championUnit("DA_Nunu19", 2);
  nunu.stats.manaRegen = 0;
  nunuBehavior.onCombatStart!(nunu);
  assert.equal(nunu.stats.manaRegen, 10);

  const morde = championUnit("DA_Mordekaiser19", 2);
  const startRange = morde.stats.range;
  mordekaiserBehavior.onCastComplete!(morde, () => {});
  mordekaiserBehavior.onCastComplete!(morde, () => {});
  assert.equal(morde.stats.range, startRange + 1);
  const hand = dataset.champions.DA_Mordekaiser19!.ability.castStartEffects?.find((effect) => effect.statusName === "Hand of Doom");
  assert.deepEqual(hand?.statusModifiers, { damageReduction: 0.4 });
});


test("Sett gains 30% more max Health and Alistar heals more at low Health", () => {
  const sett = championUnit("DA_Sett19", 2);
  const before = sett.stats.hp;
  settBehavior.onCombatStart!(sett);
  assert.ok(Math.abs(sett.stats.hp - before * 1.3) < 1e-6);

  const alistar = championUnit("DA_Alistar19", 2);
  alistar.stats.hp = 1000;
  alistar.hp = 1000;
  const full = Number(alistarBehavior.abilityEffectsForCast!(alistar)[0]?.amount);
  assert.equal(full, 320);
  alistar.hp = 400;
  const low = Number(alistarBehavior.abilityEffectsForCast!(alistar)[0]?.amount);
  assert.ok(low > 320);
  assert.ok(Math.abs(low - 320 * 1.6) < 1e-6);
});

test("Vayne tumbles with a cooldown on cast or damage and enhances the next 3 attacks", () => {
  const unit = championUnit("DA_Vayne19", 2);
  const statuses: Array<{ name: string; options: unknown }> = [];
  (unit as unknown as { engineRef: Record<string, unknown> }).engineRef = {
    time: 0,
    applyStatus: (_target: unknown, name: string, _src: unknown, _duration: number, _value: number, _policy: string, _amount: unknown, options: unknown) =>
      statuses.push({ name, options }),
  };
  vayneBehavior.onCastStart!(unit, undefined, (_target, name, _source, _duration, _value, options) =>
    statuses.push({ name, options }));
  assert.equal(statuses[0]?.name, "Darkest Hour");
  const dr = (statuses[0]?.options as { statModifiers?: { damageReduction?: number } })?.statModifiers?.damageReduction ?? 0;
  assert.ok(Math.abs(dr - 0.2222) < 1e-4);
  vayneBehavior.onDamageTaken!(unit, unit, 10, false, 1);
  assert.equal(statuses.length, 1, "4s cooldown should block a second tumble");
  vayneBehavior.onDamageTaken!(unit, unit, 10, false, 4.5);
  assert.equal(statuses.length, 2, "tumble should trigger again after cooldown");

  vayneBehavior.onCastComplete!(unit, () => {});
  for (let index = 0; index < 3; index += 1) {
    const attack = vayneBehavior.modifyBasicAttack!(unit, { amount: 90, damageType: "physical" });
    assert.equal(attack.amount, 265);
    assert.equal(attack.effectTag, "Darkest Hour");
  }
  const normal = vayneBehavior.modifyBasicAttack!(unit, { amount: 90, damageType: "physical" });
  assert.equal(normal.amount, 90);
});


test("Shyvana transforms into Dragon Form at the threshold and splashes every third attack", () => {
  const unit = championUnit("DA_Shyvana19", 2);
  unit.stats.hp = 1000;
  unit.hp = 1000;
  shyvanaBehavior.onDamageTaken!(unit, unit, 100, false, 0);
  assert.equal(unit.championState.shyvanaDragon, undefined);
  unit.hp = 650;
  shyvanaBehavior.onDamageTaken!(unit, unit, 100, false, 0.1);
  assert.equal(unit.championState.shyvanaDragon, 1);
  assert.equal(unit.stats.hp, 1450);
  assert.equal(unit.hp, 1100);
  assert.ok(Math.abs(unit.stats.attackSpeed - 0.65 * 2.5) < 1e-9);
  unit.attackCount = 3;
  const hit = shyvanaBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 150);
  assert.equal(hit?.bonusDamage?.damageType, "magic");
  const target = { id: "t", team: 1, position: { col: 3, row: 3 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const near = { id: "n", team: 1, position: { col: 3, row: 4 }, hp: 1000, cc: { untargetable: 0 } } as unknown as UnitRuntime;
  const area = shyvanaBehavior.onBasicAttackArea!(unit, target, [unit, target, near]);
  assert.equal(area.length, 1);
  assert.equal(area[0]?.target.id, "n");
  const shield = shyvanaBehavior.castStartEffectsForCast!(unit)[0];
  assert.equal(shield?.kind, "shield");
  assert.ok(Math.abs(Number(shield?.amount) - (400 + unit.stats.hp * 0.1)) < 1e-9);
});

test("Pyke execute threshold scales by star and Vi adds an EDM slam", () => {
  assert.equal(pykeBehavior.executeThreshold!(championUnit("DA_Pyke19", 1)), 0.1);
  assert.equal(pykeBehavior.executeThreshold!(championUnit("DA_Pyke19", 2)), 0.1);
  assert.ok(Math.abs(pykeBehavior.executeThreshold!(championUnit("DA_Pyke19", 3)) - 0.93) < 1e-9);

  const vi = championUnit("DA_Vi19", 2);
  vi.traits = [];
  assert.deepEqual(viBehavior.abilityEffectsForCast!(vi), []);
  vi.traits = ["EDM"];
  (vi as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [vi, { team: 0, traits: ["EDM"] }],
  };
  const slams = viBehavior.abilityEffectsForCast!(vi);
  assert.equal(slams.length, 1);
  assert.equal(slams[0]?.healPercentDamage, 0.15);
  assert.equal(slams[0]?.effectTag, "EDM slam");

  const rakan = rakanBehavior.abilityEffectsForCast!(championUnit("DA_Rakan19", 2)).find((effect) => effect.kind === "stun");
  assert.equal(rakan?.duration, 0.75);
});


test("Locke attacks add magic damage and deal extra damage to marked enemies", () => {
  const locke = championUnit("DA_Locke19", 2);
  const hit = lockeBehavior.onBasicAttackHit!(locke, locke);
  assert.equal(hit?.bonusDamage?.amount, 75);
  assert.equal(hit?.bonusDamage?.damageType, "magic");
  const unmarked = { statuses: [] } as unknown as UnitRuntime;
  const marked = { statuses: [{ effectType: "Locke Mark" }] } as unknown as UnitRuntime;
  assert.equal(lockeBehavior.damageAmp!(locke, unmarked), 0);
  assert.ok(Math.abs(lockeBehavior.damageAmp!(locke, marked) - 0.15) < 1e-9);
});


test("Miss Fortune pinball bounces 12 times with 30% falloff and a 20% floor", () => {
  const mf = championUnit("DA_MissFortune19", 2);
  const effects = missFortuneBehavior.abilityEffectsForCast!(mf);
  assert.equal(effects.length, 12);
  const amounts = effects.map((effect) => Number(effect.amount));
  assert.equal(amounts[0], 250);
  assert.ok(Math.abs(amounts[1]! - 175) < 1e-9);
  assert.ok(Math.abs(amounts[10]! - 50) < 1e-9, "damage should hit the 20% floor");
  assert.equal(amounts[11], 50);
  assert.equal(effects[11]?.effectTag, "pinball");
});

test("Vladimir gains passive Omnivamp and drops a chandelier every 5th cast", () => {
  const vlad = championUnit("DA_Vladimir19", 2);
  vladimirBehavior.onCombatStart!(vlad);
  assert.equal(vlad.stats.omnivamp, 0.3);
  for (let cast = 1; cast <= 4; cast += 1) {
    assert.deepEqual(vladimirBehavior.abilityEffectsForCast!(vlad), []);
  }
  const chandelier = vladimirBehavior.abilityEffectsForCast!(vlad);
  assert.equal(chandelier.length, 1);
  assert.equal(chandelier[0]?.effectTag, "chandelier");
  assert.equal(chandelier[0]?.falloffPerHex, 0.1);

  const threeStar = championUnit("DA_Vladimir19", 3);
  const first = vladimirBehavior.abilityEffectsForCast!(threeStar);
  assert.equal(first.length, 1);
});


test("Xayah scales feather count and Armor shred by star", () => {
  const one = xayahBehavior.abilityEffectsForCast!(championUnit("DA_Xayah19", 1));
  assert.equal(one[0]?.repeat, 30);
  assert.deepEqual(one[1]?.statusModifiers, { armor: -30 });
  const two = xayahBehavior.abilityEffectsForCast!(championUnit("DA_Xayah19", 2));
  assert.equal(two[0]?.repeat, 30);
  const three = xayahBehavior.abilityEffectsForCast!(championUnit("DA_Xayah19", 3));
  assert.equal(three[0]?.repeat, 60);
  assert.deepEqual(three[1]?.statusModifiers, { armor: -60 });
});

test("Zoe ricochets stored kill overkill damage to the next enemy", () => {
  const zoe = championUnit("DA_Zoe19", 2);
  const victim = zoe;
  zoe.championState.lastOverkill = 350;
  const effects = zoeBehavior.onKill!(zoe, victim as UnitRuntime) as Array<{ amount?: number; effectTag?: string; targets?: string }>;
  assert.equal(effects.length, 1);
  assert.equal(effects[0]?.amount, 350);
  assert.equal(effects[0]?.effectTag, "Zoe ricochet");
  assert.equal(zoe.championState.lastOverkill, 0);
  assert.deepEqual(zoeBehavior.onKill!(zoe, victim as UnitRuntime), []);
});

test("Leona, Xayah and Wukong behavior status effects carry expected modifiers", () => {
  const leonaShred = leonaBehavior.abilityEffectsForCast!(championUnit("DA_Leona19", 2)).find((effect) => effect.statusName === "Leona MR shred");
  assert.deepEqual(leonaShred?.statusModifiers, { magicResist: -4 });
  const wukong = wukongBehavior.abilityEffectsForCast!(championUnit("DA_Wukong19", 2)).map((effect) => effect.statusName).filter(Boolean);
  assert.deepEqual(wukong, ["Wukong Resist Steal", "Wukong Stolen Defenses"]);
});


test("Leona scales lasers by star and Smeech strikes scale with stored Beats", () => {
  const leona1 = leonaBehavior.abilityEffectsForCast!(championUnit("DA_Leona19", 1));
  assert.equal(leona1[0]?.repeat, 7);
  assert.deepEqual(leona1[1]?.statusModifiers, { magicResist: -4 });
  const leona3 = leonaBehavior.abilityEffectsForCast!(championUnit("DA_Leona19", 3));
  assert.equal(leona3[0]?.repeat, 25);

  const smeech = championUnit("DA_Smeech19", 2);
  for (let index = 0; index < 4; index += 1) {
    smeech.attackCount = index;
    smeechBehavior.onBasicAttackHit!(smeech as never, smeech);
  }
  const strikes = smeechBehavior.abilityEffectsForCast!(smeech);
  assert.equal(strikes.length, 4);
  const beats = smeech.championState.smeechBeats ?? 0;
  assert.equal(beats, 1 + 2 + 3 + 4);
  assert.equal(strikes[0]?.amount, 330 + 15 * beats);
});

test("Rell's mounted attacks trigger Metal Pony Club bonus and split damage", () => {
  const rell = championUnit("DA_Rell19", 2);
  const unmountedHit = rellBehavior.onBasicAttackHit!(rell, rell, undefined);
  assert.equal(unmountedHit, undefined);
  rell.statuses = [{ effectType: "Mounted" } as never];
  let third;
  for (let index = 0; index < 3; index += 1) third = rellBehavior.onBasicAttackHit!(rell, rell, undefined);
  assert.ok(third?.bonusDamage);
  assert.equal(third?.bonusDamage?.effectTag, "Beat Master");
  assert.ok(Math.abs((third?.bonusDamage?.amount ?? 0) - 130 * 1.05) < 1e-9);
  const target = { id: "t", team: 1, position: { col: 3, row: 3 }, hp: 100, deadAt: null } as unknown as UnitRuntime;
  const near = { id: "n", team: 1, position: { col: 3, row: 4 }, hp: 100, deadAt: null } as unknown as UnitRuntime;
  const far = { id: "f", team: 1, position: { col: 0, row: 0 }, hp: 100, deadAt: null } as unknown as UnitRuntime;
  const area = rellBehavior.onBasicAttackArea!(rell, target, [target, near, far]);
  assert.equal(area.length, 1);
  assert.equal(area[0]?.target.id, "n");
});


test("Akali (K/DA) ignites painted enemies every third cast", () => {
  const akali = championUnit("DA_AkaliKDA19", 2);
  assert.deepEqual(akaliKdaBehavior.abilityEffectsForCast!(akali), []);
  assert.deepEqual(akaliKdaBehavior.abilityEffectsForCast!(akali), []);
  const ignite = akaliKdaBehavior.abilityEffectsForCast!(akali);
  assert.equal(ignite.length, 1);
  assert.equal(ignite[0]?.effectTag, "ignite");
  assert.equal(ignite[0]?.amount, 390);
  assert.equal(ignite[0]?.targets, "allEnemies");
  assert.equal(ignite[0]?.requiresStatus, "Painted");

  const painted = dataset.champions.DA_AkaliKDA19!.ability.movementPhases?.[0]?.onContact?.find((effect) => effect.statusName === "Painted");
  assert.deepEqual(painted?.statusModifiers, { vulnerable: 0.08 });
});

test("Ahri grows fox-fires up to the cap and casts a heart after the first cast", () => {
  const ahri = championUnit("DA_19_Ahri", 2);
  ahriBehavior.onCombatStart!(ahri);
  assert.equal(ahri.championState.ahriFoxFires, 6);
  const first = ahriBehavior.abilityEffectsForCast!(ahri);
  assert.equal(first.length, 1);
  assert.equal(first[0]?.repeat, 8);
  assert.equal(ahri.championState.ahriFoxFires, 8);
  const second = ahriBehavior.abilityEffectsForCast!(ahri);
  assert.equal(second.length, 2);
  assert.equal(second[0]?.repeat, 10);
  assert.equal(second[1]?.effectTag, "heart");
  assert.equal(second[1]?.amount, 350);
  for (let cast = 0; cast < 10; cast += 1) ahriBehavior.abilityEffectsForCast!(ahri);
  assert.equal(ahri.championState.ahriFoxFires, 14);
});


test("Samira Captivates enemies on critical strikes and Akali True Damage amps Tanks", () => {
  const samira = championUnit("DA_Samira19", 2);
  const applied: Array<{ name: string; duration: number }> = [];
  samiraBehavior.onCrit!(samira, samira, (_target, name, _source, duration) => {
    applied.push({ name, duration: duration ?? 0 });
  });
  assert.deepEqual(applied, [{ name: "Captivate", duration: 7 }]);

  const akali = championUnit("DA_Akali_TrueDamage19", 2);
  assert.equal(akaliTrueDamageBehavior.damageAmp!(akali, { role: "Melee" } as never), 0);
  assert.ok(Math.abs(akaliTrueDamageBehavior.damageAmp!(akali, { role: "Tank" } as never) - 0.5) < 1e-9);

  const castStart = dataset.champions.DA_Akali_TrueDamage19!.ability.castStartEffects ?? [];
  const shroud = castStart.find((effect) => effect.statusName === "Shroud");
  assert.deepEqual(shroud?.statusModifiers, { damageReduction: 0.3 });
  assert.ok(castStart.some((effect) => effect.kind === "untargetable" && effect.duration === 1));
});


test("Nidalee pounces escalate and Alune splits kill overkill between two targets", () => {
  const nidalee = championUnit("DA_Nidalee19", 2);
  const pounce = nidaleeBehavior.abilityEffectsForCast!(nidalee)[0];
  assert.equal(pounce?.repeat, 4);
  assert.ok(Math.abs((pounce?.repeatDamageMultiplier ?? 0) - 1.4) < 1e-9);
  const nidalee3 = championUnit("DA_Nidalee19", 3);
  assert.equal(nidaleeBehavior.abilityEffectsForCast!(nidalee3)[0]?.repeat, 99);

  const alune = championUnit("DA_Alune19", 2);
  alune.championState.lastOverkill = 400;
  const effects = aluneBehavior.onKill!(alune, alune) as Array<{ amount?: number; count?: number; effectTag?: string }>;
  assert.equal(effects[0]?.amount, 200);
  assert.equal(effects[0]?.count, 2);
  assert.equal(effects[0]?.effectTag, "Alune excess");
  assert.deepEqual(aluneBehavior.onKill!(alune, alune), []);
});


test("Jax fires EDM beams at the two nearest enemies", () => {
  const jax = championUnit("DA_Jax19", 2);
  jax.traits = [];
  assert.deepEqual(jaxBehavior.abilityEffectsForCast!(jax), []);
  jax.traits = ["EDM"];
  (jax as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [jax, { team: 0, traits: ["EDM"] }],
  };
  const beams = jaxBehavior.abilityEffectsForCast!(jax);
  assert.equal(beams.length, 1);
  assert.equal(beams[0]?.count, 2);
  assert.equal(beams[0]?.amount, 63);
  assert.equal(beams[0]?.effectTag, "EDM beam");
});

test("Kobuko gains 75% of Hyperpop Hype as bonus Health at combat start", () => {
  const kobuko = championUnit("DA_Kobuko19", 2);
  (kobuko as unknown as { engineRef: { options: { hype: number } } }).engineRef = { options: { hype: 100 } };
  const before = kobuko.stats.hp;
  kobukoBehavior.onCombatStart!(kobuko);
  assert.equal(kobuko.stats.hp, before + 75);
  const noHype = championUnit("DA_Kobuko19", 2);
  (noHype as unknown as { engineRef: { options: { hype: number } } }).engineRef = { options: { hype: 0 } };
  const beforeNoHype = noHype.stats.hp;
  kobukoBehavior.onCombatStart!(noHype);
  assert.equal(noHype.stats.hp, beforeNoHype);
});


test("Braum and Galio shields include 10% max Health on top of AP", () => {
  const braum = championUnit("DA_Braum19", 2);
  const braumShield = Number(braumBehavior.castStartEffectsForCast!(braum)[0]?.amount);
  assert.equal(braumShield, 325 + braum.stats.hp * 0.1);
  const galio = championUnit("DA_Galio19", 2);
  const galioShield = Number(galioBehavior.castStartEffectsForCast!(galio)[0]?.amount);
  assert.equal(galioShield, 350 + galio.stats.hp * 0.1);
  assert.equal(dataset.champions.DA_Braum19!.ability.castStartEffects?.some((effect) => effect.kind === "shield"), false);
  assert.equal(dataset.champions.DA_Galio19!.ability.castStartEffects?.some((effect) => effect.kind === "shield"), false);
});


test("K'Sante Heartsteel upgrade grants Armor/MR and bonus physical damage on attacks", () => {
  const ksante = championUnit("DA_KSante19", 2);
  ksante.traits = [];
  ksanteBehavior.onCombatStart!(ksante);
  assert.equal(ksanteBehavior.onBasicAttackHit!(ksante, ksante), undefined);
  ksante.traits = ["Heartsteel"];
  (ksante as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [ksante, { team: 0, traits: ["Heartsteel"] }, { team: 0, traits: ["Heartsteel"] }],
  };
  const armor = ksante.stats.armor;
  const mr = ksante.stats.magicResist;
  ksanteBehavior.onCombatStart!(ksante);
  assert.equal(ksante.stats.armor, armor + 25);
  assert.equal(ksante.stats.magicResist, mr + 25);
  const hit = ksanteBehavior.onBasicAttackHit!(ksante, ksante);
  assert.ok(Math.abs((hit?.bonusDamage?.amount ?? 0) - (ksante.stats.armor + ksante.stats.magicResist) * 0.75) < 1e-9);
  assert.equal(hit?.bonusDamage?.damageType, "physical");
});

test("Tristana throws three delayed bombs with doubled final blast", () => {
  const tristana = championUnit("DA_Tristana19", 2);
  tristanaBehavior.onCastStart!(tristana, { id: "enemy" } as UnitRuntime, () => {});
  const effects = tristanaBehavior.abilityEffectsForCast!(tristana);
  assert.equal(effects.length, 3);
  assert.equal(effects[2]?.amount, Number(effects[0]?.amount) * 2);
  assert.deepEqual(effects.map((effect) => effect.delay), [1.2666666666666666, 2.8, 3.9]);
  assert.ok(effects.every((effect) => effect.targetId === "enemy"));
});


test("Sona passive scales targets, shields and Mana by star", () => {
  const sona2 = championUnit("DA_Sona19", 2);
  assert.equal(sonaBehavior.passiveManaPerTick!(sona2), 30);
  const enemies2 = sonaBehavior.onPassiveTick!(sona2, [
    sona2,
    { id: "e1", team: 1, position: { col: 0, row: 0 }, hp: 100, deadAt: null, cc: { untargetable: 0, stealth: 0 } } as never,
    { id: "e2", team: 1, position: { col: 1, row: 0 }, hp: 100, deadAt: null, cc: { untargetable: 0, stealth: 0 } } as never,
    { id: "e3", team: 1, position: { col: 2, row: 0 }, hp: 100, deadAt: null, cc: { untargetable: 0, stealth: 0 } } as never,
    { id: "e4", team: 1, position: { col: 3, row: 0 }, hp: 100, deadAt: null, cc: { untargetable: 0, stealth: 0 } } as never,
  ]);
  assert.equal(enemies2.length, 3);
  assert.equal(enemies2[0]?.amount, 180);

  const sona3 = championUnit("DA_Sona19", 3);
  assert.equal(sonaBehavior.passiveManaPerTick!(sona3), 100);
  const allies = [
    { id: "a1", team: 0, position: { col: 0, row: 7 }, hp: 100, deadAt: null },
    { id: "a2", team: 0, position: { col: 1, row: 7 }, hp: 100, deadAt: null },
    { id: "a3", team: 0, position: { col: 2, row: 7 }, hp: 100, deadAt: null },
    { id: "a4", team: 0, position: { col: 3, row: 7 }, hp: 100, deadAt: null },
    { id: "a5", team: 0, position: { col: 4, row: 7 }, hp: 100, deadAt: null },
    { id: "a6", team: 0, position: { col: 5, row: 7 }, hp: 100, deadAt: null },
  ];
  const shields = sonaBehavior.onPassiveShieldTick!(sona3, [sona3, ...allies] as never);
  assert.equal(shields.length, 5);
  assert.equal(shields[0]?.amount, 9999);
  assert.equal(shields[0]?.duration, 10);
});

test("Wukong and Seraphine behavior effects carry expected combat values", () => {
  const wukong = wukongBehavior.abilityEffectsForCast!(championUnit("DA_Wukong19", 2));
  const heal = wukong.find((effect) => effect.kind === "heal");
  assert.equal(heal?.amount, 608);
  const steal = wukong.find((effect) => effect.statusName === "Wukong Resist Steal");
  assert.deepEqual(steal?.statusModifiers, { armor: -5, magicResist: -5 });
  const seraphine = dataset.champions.DA_Seraphine19_Indie!.ability.effects.find((effect) => effect.kind === "damageOverTime");
  assert.equal(seraphine?.duration, 2.5);
  assert.equal(seraphine?.statusName, "Stream");
  assert.deepEqual(seraphine?.amount, [520, 780, 1150]);
});


test("Neeko gains 1% Ability Power on kills and Varus slows target plus adjacent enemies", () => {
  const neeko = championUnit("DA_Neeko19", 2);
  neeko.stats.abilityPower = 100;
  neekoBehavior.onKill!(neeko, neeko);
  assert.equal(neeko.stats.abilityPower, 101);

  const varus = championUnit("DA_Varus19", 2);
  const effects = varusBehavior.abilityEffectsForCast!(varus);
  assert.equal(effects.length, 2);
  assert.equal(effects[0]?.statusName, "Slow");
  assert.equal(effects[0]?.duration, 4);
  assert.deepEqual(effects[0]?.statusModifiers, { percent: { attackSpeed: -0.2 } });
  assert.equal(effects[1]?.targets, "adjacentEnemies");
});

test("Kayn becomes Shadow Assassin at 70% Health when Heartsteel bias is active", () => {
  const kayn = championUnit("DA_Kayn19", 2);
  kayn.stats.hp = 1000;
  kayn.hp = 800;
  kaynBehavior.onDamageTaken!(kayn, kayn, 100, false, 0);
  assert.equal(kayn.championState.shadowAssassin, undefined);
  (kayn as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [kayn, { team: 0, traits: ["Heartsteel"] }, { team: 0, traits: ["Heartsteel"] }],
  };
  kayn.hp = 650;
  kaynBehavior.onDamageTaken!(kayn, kayn, 100, false, 0.1);
  assert.equal(kayn.championState.shadowAssassin, 1);
  assert.equal(kayn.stats.damageAmp, 0.35);
  kaynBehavior.onDamageTaken!(kayn, kayn, 100, false, 0.2);
  assert.equal(kayn.stats.damageAmp, 0.35, "transform should only apply once");
});


test("Nasus Captivates only enemies with lower max Health near the cast target", () => {
  const nasus = championUnit("DA_Nasus19", 2);
  nasus.stats.hp = 2000;
  const target = { id: "t", team: 1, position: { col: 3, row: 3 }, deadAt: null, hp: 100, stats: { hp: 800 } } as never;
  const low = { id: "l", team: 1, position: { col: 3, row: 4 }, deadAt: null, hp: 100, stats: { hp: 900 } } as never;
  const high = { id: "h", team: 1, position: { col: 4, row: 3 }, deadAt: null, hp: 100, stats: { hp: 2500 } } as never;
  const far = { id: "f", team: 1, position: { col: 0, row: 0 }, deadAt: null, hp: 100, stats: { hp: 500 } } as never;
  (nasus as unknown as { engineRef: { units: unknown[] } }).engineRef = { units: [nasus, target, low, high, far] };
  const applied: Array<{ id: string; duration: number }> = [];
  nasusBehavior.onCastStart!(nasus, target as never, (statusTarget, _type, _src, duration) => {
    applied.push({ id: statusTarget.id, duration: duration ?? 0 });
  });
  assert.deepEqual(applied.map((entry) => entry.id).sort(), ["l", "t"]);
  assert.ok(applied.every((entry) => entry.duration === 5));
  assert.equal(dataset.champions.DA_Nasus19!.ability.effects.some((effect) => effect.statusName === "Captivate"), false);
});

test("Lillia and Taric behavior effects carry expected combat values", () => {
  const lillia = lilliaBehavior.abilityEffectsForCast!(championUnit("DA_Lillia19", 2));
  assert.equal(lillia.find((effect) => effect.kind === "heal")?.amount, 400);
  assert.deepEqual(lillia.find((effect) => effect.statusName === "Weaken")?.statusModifiers, { damageAmp: -0.1 });
  const taricShields = taricBehavior.castStartEffectsForCast!(championUnit("DA_Taric19", 2));
  assert.equal(taricShields.length, 2);
  assert.equal(taricShields[0]?.amount, 350);
  assert.equal(taricShields[1]?.targets, "lowestHpDamagedAlly");
});


test("Renata Captivates the target and two nearby enemies with star-based duration", () => {
  const renata = championUnit("DA_RenataGlasc19", 3);
  const target = { id: "t", team: 1, star: 2, position: { col: 3, row: 3 }, deadAt: null, hp: 100, statuses: [] } as never;
  const poisoned = { id: "p", team: 1, star: 3, position: { col: 3, row: 4 }, deadAt: null, hp: 100, statuses: [{ effectType: "Toxin" }] } as never;
  const clean = { id: "c", team: 1, star: 2, position: { col: 4, row: 3 }, deadAt: null, hp: 100, statuses: [] } as never;
  const far = { id: "f", team: 1, star: 1, position: { col: 0, row: 0 }, deadAt: null, hp: 100, statuses: [] } as never;
  (renata as unknown as { engineRef: { units: unknown[] } }).engineRef = { units: [renata, target, poisoned, clean, far] };
  const applied: Array<{ id: string; duration: number }> = [];
  renataBehavior.onCastStart!(renata, target as never, (statusTarget, _type, _src, duration) => {
    applied.push({ id: statusTarget.id, duration: duration ?? 0 });
  });
  assert.deepEqual(applied, [
    { id: "t", duration: 6 },
    { id: "c", duration: 6 },
    { id: "f", duration: 6 },
  ]);
  assert.equal(dataset.champions.DA_RenataGlasc19!.ability.effects.some((effect) => effect.statusName === "Captivate"), false);
});


test("Tibbers enrages at 30% Health gaining Health, AD and Attack Speed once", () => {
  const tibbers = championUnit("DA_Tibbers19", 2);
  tibbers.stats.hp = 1000;
  tibbers.hp = 700;
  tibbers.stats.damage = 100;
  const startAs = tibbers.stats.attackSpeed;
  tibbersBehavior.onDamageTaken!(tibbers, tibbers, 100, false, 0);
  assert.equal(tibbers.championState.tibbersEnraged, undefined);
  tibbers.hp = 300;
  tibbersBehavior.onDamageTaken!(tibbers, tibbers, 100, false, 0.1);
  assert.equal(tibbers.championState.tibbersEnraged, 1);
  assert.equal(tibbers.stats.hp, 1500);
  assert.equal(tibbers.stats.damage, 200);
  assert.equal(tibbers.stats.attackSpeed, startAs * 3);
  tibbersBehavior.onDamageTaken!(tibbers, tibbers, 100, false, 0.2);
  assert.equal(tibbers.stats.hp, 1500, "enrage should apply only once");
});


test("Annie, Katarina, Illaoi, Lucian and Ezreal behavior effects match tooltips", () => {
  const annie = championUnit("DA_Annie19", 2);
  assert.equal(annieBehavior.castStartEffectsForCast!(annie)[0]?.amount, 350);
  const annieEffects = annieBehavior.abilityEffectsForCast!(annie);
  assert.equal(annieEffects.find((effect) => effect.kind === "damage")?.amount, 120);
  assert.equal(annieEffects.filter((effect) => effect.statusName === "burn" || effect.statusName === "wound").length, 2);

  const katarina = katarinaBehavior.abilityEffectsForCast!(championUnit("DA_Katarina19", 2));
  assert.equal(katarina.filter((effect) => effect.statusName === "Captivate").length, 2);
  assert.equal(katarina.find((effect) => effect.kind === "status" && effect.statusName === "Captivate")?.duration, 8);

  const illaoi = championUnit("DA_Illaoi19", 2);
  assert.equal(illaoiBehavior.castStartEffectsForCast!(illaoi)[0]?.amount, 350);
  assert.equal(illaoiBehavior.abilityEffectsForCast!(illaoi).find((effect) => effect.kind === "damage")?.amount, 180);

  const lucian = lucianBehavior.abilityEffectsForCast!(championUnit("DA_Lucian19", 2));
  assert.equal(lucian.length, 2);
  assert.deepEqual(lucian.map((effect) => effect.delay), [0.5, 0.7]);

  const ezreal = ezrealBehavior.abilityEffectsForCast!(championUnit("DA_Ezreal19", 2));
  assert.equal(ezreal.length, 2);
  assert.equal(ezreal[1]?.radius, 1);
  assert.equal(ezreal[1]?.center, "target");
});


test("Elise gains max Health on first cast and heals on subsequent casts", () => {
  const elise = championUnit("DA_Elise19", 2);
  const first = eliseBehavior.castStartEffectsForCast!(elise);
  assert.equal(first[0]?.kind, "maxHealth");
  assert.equal(first[0]?.amount, 330);
  const second = eliseBehavior.castStartEffectsForCast!(elise);
  assert.equal(second[0]?.kind, "heal");
  assert.equal(second[0]?.amount, 300);
});

test("Qiyana, Syndra, Bard, Seraphine and Viego dataset effects match tooltips", () => {
  assert.equal(dataset.champions.DA_Qiyana19!.ability.effects.length, 2);
  assert.deepEqual(dataset.champions.DA_Syndra19!.ability.effects, []);
  const bard = bardBehavior.abilityEffectsForCast!(championUnit("DA_Bard19", 2))[0];
  assert.equal(bard?.count, 7);
  assert.equal(bard?.falloffPerTarget, 0.3);
  assert.equal(bard?.effectTag, "meep");
  const seraphine = dataset.champions.DA_Seraphine19_Indie!.ability.effects[0];
  assert.equal(seraphine?.tickInterval, 0.1);
  const viego = viegoBehavior.abilityEffectsForCast!(championUnit("DA_Viego19", 2))[0];
  assert.equal(viego?.repeat, 10);
  assert.equal(viego?.effectTag, "sword");
});


test("Ezreal Heartsteel bias boosts detonation and widens every third cast", () => {
  const ezreal = championUnit("DA_Ezreal19", 2);
  ezreal.traits = ["Heartsteel"];
  (ezreal as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [ezreal, { team: 0, traits: ["Heartsteel"] }, { team: 0, traits: ["Heartsteel"] }],
  };
  const first = ezrealBehavior.abilityEffectsForCast!(ezreal);
  assert.equal(first[0]?.amount, 345 * 1.25);
  assert.equal(first[1]?.radius, 1);
  ezrealBehavior.abilityEffectsForCast!(ezreal);
  const third = ezrealBehavior.abilityEffectsForCast!(ezreal);
  assert.equal(third[1]?.radius, 2);
  assert.equal(third[0]?.amount, 345 * 1.25);
});

test("Syndra spikes current target and bounces to nearest other enemy after 0.4s", () => {
  const syndra = championUnit("DA_Syndra19", 2);
  const effects = syndraBehavior.abilityEffectsForCast!(syndra);
  assert.equal(effects.length, 2);
  assert.equal(effects[0]?.amount, 525);
  assert.equal(effects[1]?.amount, 165);
  assert.equal(effects[1]?.targets, "nearestToCurrent");
  assert.equal(effects[1]?.delay, 0.4);
  assert.deepEqual(dataset.champions.DA_Ezreal19!.ability.effects, []);
  assert.deepEqual(dataset.champions.DA_Syndra19!.ability.effects, []);
});


test("Qiyana ring cycles every 1.5s and grants Red/Green/Blue bonuses", () => {
  const qiyana = championUnit("DA_Qiyana19", 2);
  qiyana.championState = {};
  qiyanaBehavior.onCombatStart!(qiyana);
  assert.equal(qiyanaRingColor(qiyana), "Red");
  assert.ok(Math.abs(qiyanaBehavior.damageAmp!(qiyana, qiyana) - 0.2) < 1e-9);

  qiyanaBehavior.onUpdate!(qiyana, 1.5);
  assert.equal(qiyanaRingColor(qiyana), "Green");
  const heals: Array<{ amount: number; tag?: string }> = [];
  (qiyana as unknown as { engineRef: { heal: (s: unknown, t: unknown, amount: number, tag: string) => void } }).engineRef = {
    heal: (_s, _t, amount, tag) => heals.push({ amount, tag }),
  };
  qiyanaBehavior.postDamage!(qiyana, qiyana, 100, "spell");
  assert.deepEqual(heals, [{ amount: 20, tag: "Qiyana" }]);

  qiyanaBehavior.onUpdate!(qiyana, 3);
  assert.equal(qiyanaRingColor(qiyana), "Blue");
  qiyana.mana = 20;
  qiyana.stats.mana = 100;
  qiyanaBehavior.onCastComplete!(qiyana, () => {});
  assert.equal(qiyana.mana, 30);

  qiyanaBehavior.onUpdate!(qiyana, 4.5);
  assert.equal(qiyanaRingColor(qiyana), "Gold");
  assert.equal(qiyanaBehavior.damageAmp!(qiyana, qiyana), 0);
});


test("Viego gains a permanent sword stack every 8 kills", () => {
  const viego = championUnit("DA_Viego19", 2);
  for (let index = 0; index < 7; index += 1) viegoBehavior.onKill!(viego, viego);
  assert.equal(viegoBehavior.abilityEffectsForCast!(viego)[0]?.repeat, 10);
  viegoBehavior.onKill!(viego, viego);
  assert.equal(viegoBehavior.abilityEffectsForCast!(viego)[0]?.repeat, 11);
  assert.equal(dataset.champions.DA_Viego19!.ability.effects.length, 0);
});

test("Mel and Renekton behavior effects expose expected missile/stack values", () => {
  const mel = melBehavior.abilityEffectsForCast!(championUnit("DA_Mel19", 2))[0];
  assert.equal(mel?.kind, "missiles");
  assert.equal(mel?.ampPerStacks, 0.05);
  assert.equal(mel?.repeat, 30);
  const mel3 = melBehavior.abilityEffectsForCast!(championUnit("DA_Mel19", 3))[0];
  assert.equal(mel3?.repeat, 60);
  const rene = renektonBehavior.abilityEffectsForCast!(championUnit("DA_Renekton19", 2));
  assert.equal(rene.some((effect) => effect.kind === "maxHealth"), true);
  assert.equal(rene.find((effect) => effect.kind === "damage")?.repeat, 2);
});


test("Bard meep wave uses per-target falloff and Seraphine forms add notes", () => {
  const bard = championUnit("DA_Bard19", 2);
  const wave = bardBehavior.abilityEffectsForCast!(bard)[0];
  assert.equal(wave?.minimumFalloff, 0.25);
  assert.equal(wave?.amount, 400);

  const seraphine = championUnit("DA_Seraphine19_Indie", 2);
  seraphine.traits = ["Indie"];
  assert.deepEqual(seraphineBehavior.abilityEffectsForCast!(seraphine), []);
  seraphine.traits = ["Indie", "Rising Star"];
  const rising = seraphineBehavior.abilityEffectsForCast!(seraphine);
  assert.equal(rising[0]?.effectTag, "bonus note");
  assert.equal(rising[0]?.amount, 30);
  seraphine.traits = ["Indie", "Superstar"];
  const superstar = seraphineBehavior.abilityEffectsForCast!(seraphine);
  assert.equal(superstar[0]?.effectTag, "high note");
  assert.equal(superstar[0]?.targets, "allEnemies");
});


test("Aurora primary/secondary blast and Lux refund Mana on kill", () => {
  const aurora = championUnit("DA_Aurora19", 2);
  const effects = auroraBehavior.abilityEffectsForCast!(aurora);
  assert.equal(effects.length, 1);
  assert.equal(effects[0]?.targets, "bestLine");
  assert.equal(effects[0]?.primaryTargetCount, 2);
  assert.equal(effects[0]?.amount, 480);
  assert.equal(effects[0]?.secondaryAmount, 145);

  const lux = championUnit("DA_Lux19", 2);
  lux.mana = 10;
  lux.stats.mana = 100;
  luxBehavior.onKill!(lux, lux);
  assert.equal(lux.mana, 18);
});


test("Remaining data-driven champions expose expected key behavior effects", () => {
  const yorick = yorickBehavior.abilityEffectsForCast!(championUnit("DA_Yorick19", 2));
  assert.equal(yorick.some((effect) => effect.kind === "zone" && effect.radius === 2), true);
  assert.equal(yorick.some((effect) => effect.kind === "healOverTime" && effect.amountMode === "total"), true);

  const zac = championUnit("DA_Zac19", 2);
  const charging = zacBehavior.castStartEffectsForCast!(zac).find((effect) => effect.statusName === "Charging");
  assert.ok(Array.isArray(charging?.statusModifiers));
  assert.equal(zacBehavior.abilityEffectsForCast!(zac).find((effect) => effect.kind === "damage")?.radius, 1);

  const lee = leeSinBehavior.abilityEffectsForCast!(championUnit("DA_LeeSin19", 2));
  assert.equal(lee.some((effect) => effect.effectTag === "Dragon Slam"), true);
  assert.equal(lee.some((effect) => effect.effectTag === "Tempest Spin"), true);
  assert.equal(lee.some((effect) => effect.effectTag === "Celestial Punch core" && effect.requiresStatus === "Lee Sin Mark"), true);

  const rakan = rakanBehavior.abilityEffectsForCast!(championUnit("DA_Rakan19", 2));
  assert.equal(rakan.find((effect) => effect.kind === "missiles")?.repeat, 8);
  assert.equal(rakanBehavior.abilityEffectsForCast!(championUnit("DA_Rakan19", 3)).find((effect) => effect.kind === "missiles")?.repeat, 32);
  assert.equal(rakan.find((effect) => effect.kind === "stun")?.duration, 0.75);

  const amumu = amumuBehavior.abilityEffectsForCast!(championUnit("DA_Amumu19", 2));
  assert.equal(amumu.filter((effect) => effect.kind === "stun").length, 1);
  assert.equal(amumu.find((effect) => effect.kind === "stun")?.duration, 1.5);

  const garen = garenBehavior.abilityEffectsForCast!(championUnit("DA_Garen19", 2));
  assert.deepEqual(garen.find((effect) => effect.statusName === "Weaken")?.statusModifiers, { damageAmp: -0.1 });

  const jinx = jinxBehavior.abilityEffectsForCast!(championUnit("DA_Jinx19", 2))[0];
  assert.equal(jinx?.kind, "missiles");
  assert.equal(jinx?.repeat, 16);

  const baron = baronNashorBehavior.abilityEffectsForCast!(championUnit("DA_BaronNashor19", 2));
  assert.equal(baron.some((effect) => effect.kind === "stun" && effect.targets === "allEnemies"), true);

  const malzahar = malzaharBehavior.abilityEffectsForCast!(championUnit("DA_Malzahar19", 2));
  assert.equal(malzahar.filter((effect) => effect.kind === "damageOverTime").length, 2);
});


test("Yunara fires her orb only after casting and reads physical damage from attributes", () => {
  const unit = championUnit("DA_Yunara19", 2);
  assert.equal(yunaraBehavior.onBasicAttackHit!(unit, unit), undefined);
  yunaraBehavior.onCastComplete!(unit, () => {});
  const hit = yunaraBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 26);
  assert.equal(hit?.bonusDamage?.damageType, "physical");
  assert.equal(hit?.bonusDamage?.canCrit, false);
  assert.equal(hit?.bonusDamage?.effectTag, "orb");
});

test("Gragas Fan Clubbing attacks gain bonus damage and K/DA 3-star ally amplification", () => {
  const unit = championUnit("DA_Gragas19", 2);
  assert.equal(gragasBehavior.onBasicAttackHit!(unit, unit), undefined);
  unit.statuses = [{ effectType: "fan-clubbing" } as never];
  assert.equal(gragasBehavior.onBasicAttackHit!(unit, unit)?.bonusDamage?.amount, 137);
  const allies = [
    unit,
    { id: "ally1", team: 0, star: 3, traits: ["K/DA"], deadAt: null },
    { id: "ally2", team: 0, star: 3, traits: ["K/DA"], deadAt: null },
  ];
  (unit as unknown as { engineRef: { units: unknown[] } }).engineRef = { units: allies };
  const boosted = gragasBehavior.onBasicAttackHit!(unit, unit)?.bonusDamage?.amount ?? 0;
  assert.ok(Math.abs(boosted - 137 * 1.24) < 1e-9);
  assert.equal(dataset.champions.DA_Gragas19!.ability.castStartEffects?.some((effect) => effect.effectTag === "Fan Clubbing"), true);
});

test("Evelynn teleports behind her first target and gains durability only with 3 living allies", () => {
  const unit = championUnit("DA_Evelynn19", 2);
  unit.position = { col: 3, row: 4 };
  const target = { id: "target", team: 1, position: { col: 3, row: 2 }, deadAt: null } as unknown as UnitRuntime;
  const statuses: Array<{ target: string; effectType: string; duration: number | null; options?: { statModifiers?: { damageReduction?: number } } }> = [];
  const apply = (statusTarget: UnitRuntime, effectType: string, _sourceId: string | null, duration: number | null, _value: number, options?: { statModifiers?: { damageReduction?: number } }) => {
    statuses.push({ target: statusTarget.id, effectType, duration, ...(options ? { options } : {}) });
  };
  (unit as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [unit, { id: "a1", team: 0, deadAt: null }, { id: "a2", team: 0, deadAt: null }, { id: "a3", team: 0, deadAt: null }],
  };
  evelynnBehavior.onFirstTargetAcquired!(unit, target, apply as never);
  assert.deepEqual(unit.position, { col: 3, row: 0 });
  assert.equal(statuses.some((status) => status.effectType === "untargetable" && status.duration === 15), true);
  const durability = statuses.find((status) => status.effectType === "durability");
  assert.equal(durability?.options?.statModifiers?.damageReduction, 0.5);

  const lonely = championUnit("DA_Evelynn19", 2);
  const lonelyStatuses: string[] = [];
  (lonely as unknown as { engineRef: { units: unknown[] } }).engineRef = {
    units: [lonely, { id: "a1", team: 0, deadAt: null }],
  };
  evelynnBehavior.onFirstTargetAcquired!(lonely, target, (_target, effectType) => { lonelyStatuses.push(effectType); });
  assert.deepEqual(lonelyStatuses, ["untargetable"]);
});

test("Evelynn abilities ignore 35% of enemy Magic Resist", () => {
  for (const effect of dataset.champions.DA_Evelynn19!.ability.effects) {
    assert.equal(effect.magicResistPenetration, 0.35);
  }
  const attacker = { critChance: 0, critMultiplier: 1.5 };
  const defender = { armor: 0, magicResist: 100 };
  const normal = resolveDamage(100, "magic", attacker, defender, false).mitigatedDamage;
  const penetrates = resolveDamage(100, "magic", attacker, defender, false, { magicResistPenetration: 0.35 }).mitigatedDamage;
  assert.ok(penetrates > normal, `${penetrates} should exceed ${normal}`);
});

test("Graves replaces attacks with 5 bullets, boosts Attack Speed, and extends the window on kills", () => {
  const unit = championUnit("DA_Graves19", 2);
  const baseSpeed = unit.stats.attackSpeed;
  assert.equal(gravesBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" }).amount, 100);
  gravesBehavior.onCastComplete!(unit, () => {});
  assert.equal(unit.championState.gravesAttacksRemaining, 2);
  assert.ok(unit.stats.attackSpeed > baseSpeed);
  const shot = gravesBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" });
  assert.equal(shot.amount, 70);
  assert.equal(shot.effectTag, "bullet");
  assert.equal(unit.championState.gravesAttacksRemaining, 1);
  gravesBehavior.onKill!(unit, unit);
  assert.equal(unit.championState.gravesAttacksRemaining, 2);
  const hit = gravesBehavior.onBasicAttackHit!(unit, unit, "bullet");
  assert.equal(hit?.additionalDamage?.length, 4);
  assert.equal(hit?.additionalDamage?.[0]?.amount, 70);
});

test("Jhin empowers every 4th attack and adds violin damage with Captivate", () => {
  const unit = championUnit("DA_Jhin19", 2);
  unit.attackCount = 4;
  const fourth = jhinBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" });
  assert.equal(fourth.amount, 141);
  assert.equal(fourth.effectTag, "4th shot");
  assert.notEqual(fourth.canCrit, false);
  unit.attackCount = 5;
  assert.equal(jhinBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" }).amount, 100);
  const hit = jhinBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 38);
  assert.equal(hit?.status?.name, "Captivate");
  assert.equal(hit?.status?.duration, 4);
});

test("Jhin converts bonus Attack Speed into Attack Damage", () => {
  const champion = dataset.champions.DA_Jhin19!;
  const unit = championUnit("DA_Jhin19", 2, {
    baseDamage: 45,
    stats: { ...champion.stats, damage: 45, attackSpeed: champion.stats.attackSpeed * 1.1 },
  });
  (unit as unknown as { engineRef: { dataset: EngineDataset } }).engineRef = { dataset };
  jhinBehavior.onUpdate!(unit, 0);
  assert.ok(Math.abs(unit.stats.damage - (45 + 45 * 0.8 * 0.1)) < 1e-9);
  jhinBehavior.onUpdate!(unit, 1);
  assert.ok(Math.abs(unit.stats.damage - (45 + 45 * 0.8 * 0.1)) < 1e-9);
  unit.stats.attackSpeed = champion.stats.attackSpeed * 1.2;
  jhinBehavior.onUpdate!(unit, 2);
  assert.ok(Math.abs(unit.stats.damage - (45 + 45 * 0.8 * 0.2)) < 1e-9);
});

test("Jhin pierces enemies behind the target after ascending on the fourth sequence", () => {
  const unit = championUnit("DA_Jhin19", 2, { position: { col: 3, row: 7 }, attackCount: 12 });
  const target = { id: "t", team: 1, teamId: 1, position: { col: 3, row: 5 }, hp: 1000 } as unknown as UnitRuntime;
  const behind = { id: "b", team: 1, position: { col: 3, row: 4 }, hp: 1000 } as unknown as UnitRuntime;
  const side = { id: "s", team: 1, position: { col: 6, row: 5 }, hp: 1000 } as unknown as UnitRuntime;
  assert.deepEqual(jhinBehavior.onBasicAttackArea!(unit, target, [unit, target, behind, side], 200), []);
  unit.attackCount = 13;
  const pierce = jhinBehavior.onBasicAttackArea!(unit, target, [unit, target, behind, side], 200);
  assert.equal(pierce.length, 1);
  assert.equal(pierce[0]?.target.id, "b");
  assert.equal(pierce[0]?.amount, 80);
  assert.equal(pierce[0]?.effectTag, "pierce");
});

test("Kayle passive adds magic damage and Ascension exposes attack speed plus delayed sword rain", () => {
  const unit = championUnit("DA_Kayle19", 2);
  const hit = kayleBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 67);
  assert.equal(hit?.bonusDamage?.damageType, "magic");
  const ability = dataset.champions.DA_Kayle19!.ability;
  assert.equal(ability.effects.some((effect) => effect.kind === "attackSpeed" && effect.duration === 4), true);
  const rain = ability.effects.find((effect) => effect.effectTag === "sword rain");
  assert.equal(rain?.delay, 5.7);
  assert.deepEqual(rain?.amount, [180, 270, 2000]);
});

test("Aphelios gains chakram damage every 4 attacks up to 15 and marks BANG BANG on cast", () => {
  const unit = championUnit("DA_Aphelios19", 2);
  unit.attackCount = 4;
  assert.equal(apheliosBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" }).amount, 100);
  unit.attackCount = 5;
  assert.equal(apheliosBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" }).amount, 114);
  unit.attackCount = 61;
  const capped = apheliosBehavior.modifyBasicAttack!(unit, { amount: 100, damageType: "physical" });
  assert.equal(capped.amount, 100 + 15 * 14);
  const statuses: Array<{ name: string; duration: number | null }> = [];
  apheliosBehavior.onCastComplete!(unit, (_target, effectType, _sourceId, duration) => { statuses.push({ name: effectType, duration }); });
  assert.deepEqual(statuses, [{ name: "BANG BANG", duration: 4 }]);
});

test("Teemo attacks and mushrooms apply Viral with attribute damage and radius falloff", () => {
  const unit = championUnit("DA_Teemo19", 2);
  const hit = teemoBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.damageOverTime?.amount, 130);
  assert.equal(hit?.damageOverTime?.duration, 15);
  assert.equal(hit?.damageOverTime?.tickInterval, 0.5);
  assert.equal(hit?.damageOverTime?.statusName, "Viral");
  const effects = dataset.champions.DA_Teemo19!.ability.effects;
  const mushroom = effects.find((effect) => effect.kind === "damage");
  assert.equal(mushroom?.radius, 3);
  assert.equal(mushroom?.falloffPerHex, 0.2);
  assert.deepEqual(mushroom?.amount, [460, 725, 13337]);
});

test("Zeri cast applies her laser statuses and fires six armor-penetrating lasers", () => {
  const unit = championUnit("DA_Zeri19", 2);
  const target = { id: "target" } as UnitRuntime;
  const statuses: Array<{ target: string; name: string; duration: number | null; lock?: number }> = [];
  const apply = (statusTarget: UnitRuntime, name: string, _src: string | null, duration: number | null, _value: number, options?: { actionLockDuration?: number }) => {
    statuses.push({ target: statusTarget.id, name, duration, ...(options?.actionLockDuration !== undefined ? { lock: options.actionLockDuration } : {}) });
  };
  zeriBehavior.onCastStart!(unit, target, apply as never);
  assert.equal(statuses.some((status) => status.name === "Lasers After Midnight" && status.target === "u1" && status.duration === 2), true);
  const mark = statuses.find((status) => status.name === "Zeri: tâm laser");
  assert.equal(mark?.target, "target");
  assert.ok(Math.abs((mark?.lock ?? 0) - 2.0666666666666664) < 1e-9);
  zeriBehavior.onCastImpact!(unit, target, apply as never);
  assert.equal(statuses.some((status) => status.name === "Zeri pen" && status.duration === null), true);
  const laser = dataset.champions.DA_Zeri19!.ability.effects[0];
  assert.equal(laser?.repeat, 6);
  assert.equal(laser?.armorPenetration, 0.35);
});

test("engine invokes champion onKill hooks: Karthus recasts onto the next enemy", () => {
  const data = structuredClone(dataset);
  const amumu = data.champions.DA_Amumu19!;
  amumu.ability.canCast = false;
  amumu.stats.hp = 400;
  amumu.stats.damage = 1;
  amumu.stats.armor = 0;
  amumu.stats.magicResist = 0;
  amumu.stats.attackSpeed = 0.5;
  const karthus = data.champions.DA_Karthus19!;
  karthus.stats.hp = 5000;
  karthus.stats.magicResist = 0;
  const rec = simulateRequest(data, {
    setup: [
      { name: "Karthus", team: 0, col: 3, row: 7, star: 2 },
      { name: "Amumu", team: 1, col: 3, row: 4, star: 1 },
      { name: "Amumu", team: 1, col: 4, row: 4, star: 1 },
    ],
    opts: { seed: 1, traits: false, critAvg: true, targeting: "euclidean", level: 8 },
  }).rec;
  const recasts = rec.ev.filter((event) => event.k === "dmg" && event.tag === "Karthus recast");
  assert.ok(recasts.length >= 1, "expected Karthus recast damage event");
  assert.equal(rec.winner, 0);
});
