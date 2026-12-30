import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { championBehaviorFor } from "../src/champions/registry.ts";
import { simulateBattle } from "../src/engine.ts";
import { sampleReplay } from "../src/replay.ts";
import type { BattleInput, EngineDataset } from "../src/types.ts";

const dataset = JSON.parse(readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8")) as EngineDataset;
const example = JSON.parse(readFileSync(new URL("../data/example-battle.json", import.meta.url), "utf8")) as BattleInput;

test("Set 19 dataset has the expected roster and stable identities", () => {
  assert.equal(Object.keys(dataset.champions).length, 94);
  assert.equal(Object.keys(dataset.traits).length, 50);
  assert.equal(Object.keys(dataset.items).length, 159);
  assert.equal(Object.keys(dataset.augments).length, 372);
  assert.equal(new Set(Object.keys(dataset.champions)).size, 94);
  assert.equal(new Set(Object.keys(dataset.augments)).size, 372);
  assert.equal(Object.values(dataset.champions).filter((champion) => champion.cost === 7).length, 4);
});

test("champion and item trait references resolve", () => {
  for (const champion of Object.values(dataset.champions)) {
    for (const trait of champion.traits) assert.ok(dataset.traits[trait], `${champion.name} references missing trait ${trait}`);
  }
  for (const item of Object.values(dataset.items)) {
    for (const trait of item.traits ?? []) assert.ok(dataset.traits[trait], `${item.name} references missing trait ${trait}`);
  }
});

test("unsupported abilities are explicit and partial abilities have effects", () => {
  for (const champion of Object.values(dataset.champions)) {
    if (champion.ability.status === "unsupported") assert.equal(champion.ability.effects.length, 0);
    if (champion.ability.status === "partial") {
      assert.ok(
        champion.ability.effects.length > 0 ||
        (champion.ability.castStartEffects?.length ?? 0) > 0 ||
        (champion.ability.movementPhases?.length ?? 0) > 0 ||
        champion.ability.canCast === false ||
        championBehaviorFor(champion.id)?.abilityEffectsForCast !== undefined,
      );
    }
  }
});

test("Set 19 example battle is deterministic and replayable", () => {
  const first = simulateBattle(dataset, example);
  const second = simulateBattle(dataset, example);
  assert.deepEqual(first, second);
  assert.equal(first.dataset.set, "TFTSet19");
  assert.ok(first.frames.length > 100);
  assert.ok(first.ev.some((event) => event.k === "cast"));
  assert.ok(first.warnings.some((warning) => warning.includes("partially simulated")));
  const snapshot = sampleReplay(first, first.end / 2);
  assert.equal(Object.keys(snapshot.units).length, 2);
});

test("champion damage uses the source damageByStar curve", () => {
  const input = structuredClone(example);
  input.setup = [
    { id: "blue", championId: "DA_Varus19", team: 0, position: { col: 3, row: 7 }, star: 2, items: [] },
    { id: "red", championId: "DA_Elise19", team: 1, position: { col: 3, row: 3 }, star: 1, items: [] },
  ];
  input.options.traits = false;
  const record = simulateBattle(dataset, input);
  assert.equal(record.frames[0]!.u.blue![10], 68);
});

test("Thief's Gloves consumes all three item slots", () => {
  const input = structuredClone(example);
  input.setup[0]!.items = ["DA_ThiefsGloves", "DA_Component_ChainVest"];
  assert.throws(() => simulateBattle(dataset, input), /exceeds 3 item slots/);
});

test("Gnar's third-attack damage overrides his normal attack damage", () => {
  const input = structuredClone(example);
  input.setup = [
    { id: "blue", championId: "DA_Gnar19", team: 0, position: { col: 3, row: 7 }, star: 1, items: [] },
    { id: "red", championId: "DA_Elise19", team: 1, position: { col: 3, row: 6 }, star: 1, items: [] },
  ];
  input.options.traits = false;
  input.options.maxTime = 5;
  const record = simulateBattle(dataset, input);
  const thirdAttackDamage = record.ev.find((event) =>
    event.k === "dmg" &&
    event.src === "blue" &&
    event.tag === "attack" &&
    event.rawDamage === 120,
  );
  assert.ok(thirdAttackDamage);
  assert.equal(thirdAttackDamage.effectTag, "Hard Rock");
  assert.equal(thirdAttackDamage.crit, false);
});
