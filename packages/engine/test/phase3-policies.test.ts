import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { SET19_RULES } from "../src/rules.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("mana overflow carries into the next cast when configured", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 90;
  dataset.champions.duelist!.stats.mana = 100;
  dataset.champions.duelist!.attackMana = 20;
  dataset.champions.duelist!.damageTakenManaRate = 0;
  dataset.champions.duelist!.ability = { name: "Buff", description: "", castTime: 1, status: "implemented", effects: [{ kind: "attackSpeed", amount: 0.1, targets: "self" }] };
  const input = fixtureInput();
  input.rules = { ...structuredClone(SET19_RULES), mana: { ...SET19_RULES.mana, overflow: "carry" } };
  const record = simulateBattle(dataset, input);
  assert.ok(record.frames.some((frame) => (frame.u.blue?.[4] ?? 0) > 100));
  assert.ok(record.frames.some((frame) => frame.t > 1.3 && frame.u.blue?.[4] === 10));
});

test("attack cooldown can begin at release instead of attack start", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 10000;
  dataset.champions.duelist!.stats.initialMana = 0;
  dataset.champions.duelist!.ability.effects = [];
  const input = fixtureInput();
  input.rules = { ...structuredClone(SET19_RULES), attack: { ...SET19_RULES.attack, windup: 0.5, cooldownFrom: "release" } };
  input.options.maxTime = 4;
  const record = simulateBattle(dataset, input);
  const attacks = record.ev.filter((event) => event.k === "attack" && event.src === "blue");
  assert.ok(attacks.length >= 2);
  assert.ok(Math.abs(attacks[1]!.t - attacks[0]!.t - 1.5) < 1e-6);
});

test("self-targeted abilities can cast without a valid enemy target", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability = { name: "Stealth", description: "", castTime: 0, status: "implemented", effects: [{ kind: "untargetable", duration: 5, targets: "self" }] };
  dataset.champions.ranger!.stats.initialMana = 100;
  dataset.champions.ranger!.ability = { name: "Buff", description: "", castTime: 0, status: "implemented", effects: [{ kind: "attackSpeed", amount: 0.1, targets: "self" }] };
  const input = fixtureInput({
    setup: [
      { id: "a-blue", championId: "ranger", team: 0, position: { col: 3, row: 7 } },
      { id: "z-red", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  assert.ok(record.ev.some((event) => event.k === "castStart" && event.src === "a-blue"));
});

test("line projectiles hit the first enemy on the trajectory", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.ranger!.stats.range = 10;
  dataset.champions.ranger!.stats.initialMana = 0;
  dataset.champions.ranger!.ability.effects = [];
  dataset.champions.ranger!.projectileBehavior = "line";
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability = { name: "Stun Self", description: "", castTime: 0, status: "implemented", effects: [{ kind: "stun", duration: 5, targets: "self" }] };
  const input = fixtureInput({
    setup: [
      { id: "source", championId: "ranger", team: 0, position: { col: 0, row: 7 }, target: { col: 6, row: 7 } },
      { id: "blocker", championId: "duelist", team: 1, position: { col: 3, row: 7 } },
      { id: "far", championId: "duelist", team: 1, position: { col: 6, row: 7 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  assert.ok(record.ev.some((event) => event.k === "dmg" && event.src === "source" && event.tgt === "blocker"));
});
