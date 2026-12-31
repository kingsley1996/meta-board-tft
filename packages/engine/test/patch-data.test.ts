import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { annieBehavior } from "../src/champions/annie.ts";
import { luluBehavior } from "../src/champions/lulu.ts";
import { swainBehavior } from "../src/champions/swain.ts";
import { wukongBehavior } from "../src/champions/wukong.ts";
import { ziggsBehavior } from "../src/champions/ziggs.ts";
import type { EngineDataset, UnitRuntime } from "../src/types.ts";

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;

const dataset = readJson<EngineDataset>("../../shared/data/set19.dataset.json");
const overlay = readJson<{
  version: string;
  livePatch: string;
  champions: Record<string, { abilityValues?: Record<string, number[]> }>;
  traits: Record<string, { levels?: Record<string, unknown> }>;
}>("../data/patches/set19.json");

test("dataset carries the live patch overlay and 19.2b mid-patch values", () => {
  assert.equal(dataset.version, overlay.version);
  assert.equal(overlay.livePatch, "19.2b");
  assert.deepEqual(dataset.champions.DA_Annie19!.ability.attributes?.["TFTCalculationAttributes.ShieldCalc1"], [300, 350, 475, 700]);
  const annieUnit = { star: 2, abilityAttributes: dataset.champions.DA_Annie19!.ability.attributes } as unknown as UnitRuntime;
  assert.equal(annieBehavior.castStartEffectsForCast!(annieUnit)[0]?.amount, 350);
  const jaxDamage = dataset.champions.DA_Jax19!.ability.effects.find((e) => e.kind === "damage");
  assert.deepEqual(jaxDamage?.amount, [190, 285, 450]);
  assert.deepEqual(dataset.traits.Arcanist!.levels[6], overlay.traits.Arcanist!.levels!["6"]);
  assert.deepEqual(dataset.champions.DA_Lillia19!.ability.attributes?.["TFTCalculationAttributes.HealthCalc1"], [330, 400, 600, 800]);
});

test("champion hooks read patch-sensitive values from dataset attributes", () => {
  const attributes = dataset.champions.DA_Ziggs19!.ability.attributes;
  assert.deepEqual(attributes?.["TFTCalculationAttributes.MagicDamageCalc3"], [33, 50, 75, 130]);
  const unit = {
    star: 2,
    abilityAttributes: { "TFTCalculationAttributes.MagicDamageCalc3": [10, 20, 30] },
  } as unknown as UnitRuntime;
  const hit = ziggsBehavior.onBasicAttackHit!(unit, unit);
  assert.equal(hit?.bonusDamage?.amount, 20);
});


test("dataset merges lookup curve rows with ability attributes for hooks and patches", () => {
  const olaf = dataset.champions.DA_Olaf19!;
  assert.deepEqual(olaf.ability.attributes?.HealPerAutoAP, [12, 16, 25, 34]);
  assert.deepEqual(olaf.ability.attributes?.HealPerAutoHP, [0.01, 0.01, 0.01, 0.01]);
  assert.deepEqual(dataset.champions.DA_Yuumi19!.ability.attributes?.["TFTCalculationAttributes.YuumiPopDamage"], [60, 100, 500]);
  assert.deepEqual(dataset.champions.DA_Nunu19!.ability.effects, []);
  assert.deepEqual(dataset.champions.DA_Nunu19!.ability.attributes?.SizeDamageIncrease, [0.3, 0.3, 2, 2]);
});

test("dataset status effects carry patch-sensitive stat modifiers", () => {
  // Leona's star-scaled beams now come from the champion hook.
  assert.deepEqual(dataset.champions.DA_Leona19!.ability.effects, []);
  // Xayah's star-scaled feathers and shred now come from the champion hook.
  assert.deepEqual(dataset.champions.DA_Xayah19!.ability.effects, []);
  const wukongUnit = { star: 2, abilityAttributes: dataset.champions.DA_Wukong19!.ability.attributes } as unknown as UnitRuntime;
  const wukong = wukongBehavior.abilityEffectsForCast!(wukongUnit).find((effect) => effect.statusName === "Wukong Stolen Defenses");
  assert.deepEqual(wukong?.statusModifiers, { armor: 15, magicResist: 15 });
});

test("champion hooks read curve rows for Lulu Whimsy and Swain Demon Form Damage Amp", () => {
  const lulu = {
    star: 2,
    championState: {},
    abilityAttributes: dataset.champions.DA_Lulu19!.ability.attributes,
  } as unknown as UnitRuntime;
  const [whimsy] = luluBehavior.abilityEffectsForCast!(lulu);
  assert.equal(whimsy?.kind, "attackSpeed");
  assert.equal(whimsy?.amount, 0.9);
  assert.equal(whimsy?.statusValue, 30);

  const swain = {
    star: 2,
    championState: { swainCastCount: 1 },
    abilityAttributes: dataset.champions.DA_Swain19!.ability.attributes,
  } as unknown as UnitRuntime;
  const effects = swainBehavior.abilityEffectsForCast!(swain);
  const amp = effects.find((effect) => effect.kind === "status");
  assert.equal(amp?.statusValue, 8);
  assert.equal((amp?.statusModifiers as { damageAmp?: number } | undefined)?.damageAmp, 0.08);
});


test("base trait levels use live 19.2 values for Bodyguard, Frontman, Prodigy, Hyperpop and Renegade", () => {
  assert.deepEqual(dataset.traits.Bodyguard!.levels[2], {
    modifiers: { armor: 15, magicResist: 15 },
    memberModifiers: { armor: 37, magicResist: 37 },
  });
  assert.deepEqual(dataset.traits.Frontman!.levels[2], {
    modifiers: { hp: 100 },
    memberModifiers: { hp: 100, percent: { hp: 0.15 } },
  });
  assert.deepEqual(dataset.traits.Prodigy!.levels[2], {
    modifiers: { manaRegen: 1 },
    memberModifiers: { manaRegen: 2 },
  });
  assert.deepEqual(dataset.traits.Hyperpop!.levels[5], {
    memberModifiers: { hp: 350, percent: { attackSpeed: 0.33 } },
  });
  assert.deepEqual(dataset.traits.Renegade!.levels[5], {
    memberModifiers: { critChance: 0.35, critMultiplier: 0.22, damageReduction: 0.1 },
  });
});
