import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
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
  const annieShield = dataset.champions.DA_Annie19!.ability.castStartEffects?.find((e) => e.kind === "shield");
  assert.deepEqual(annieShield?.amount, [300, 350, 475]);
  const jaxDamage = dataset.champions.DA_Jax19!.ability.effects.find((e) => e.kind === "damage");
  assert.deepEqual(jaxDamage?.amount, [190, 285, 450]);
  assert.deepEqual(dataset.traits.Arcanist!.levels[6], overlay.traits.Arcanist!.levels!["6"]);
  assert.deepEqual(dataset.champions.DA_Lillia19!.ability.effects.find((e) => e.kind === "heal")?.amount, [330, 400, 600]);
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
