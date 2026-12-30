import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { briarBehavior } from "../src/champions/briar.ts";
import { camilleBehavior } from "../src/champions/camille.ts";
import { karthusBehavior } from "../src/champions/karthus.ts";
import { threshBehavior } from "../src/champions/thresh.ts";
import { drMundoBehavior } from "../src/champions/dr-mundo.ts";
import { gwenBehavior } from "../src/champions/gwen.ts";
import { sennaBehavior } from "../src/champions/senna.ts";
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
