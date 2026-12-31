import assert from "node:assert/strict";
import test from "node:test";
import { simulateBattle } from "../src/engine.ts";
import { computeDamage } from "../src/systems/damage.ts";
import { stateLabel } from "../src/replay.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";

test("same seed and setup produce identical records", () => {
  const first = simulateBattle(fixtureDataset, fixtureInput());
  const second = simulateBattle(fixtureDataset, fixtureInput());
  assert.deepEqual(first, second);
});

test("different seeds can produce different crit streams", () => {
  const first = simulateBattle(fixtureDataset, fixtureInput({ options: { ...fixtureInput().options, seed: 1 } }));
  const second = simulateBattle(fixtureDataset, fixtureInput({ options: { ...fixtureInput().options, seed: 2 } }));
  assert.notDeepEqual(first.ev, second.ev);
});

test("ability damage only crits with Precision", () => {
  const dataset = structuredClone(fixtureDataset);
  const ranger = dataset.champions.ranger!;
  ranger.stats.critChance = 1;
  ranger.stats.initialMana = 100;
  dataset.items.JG = {
    id: "JG",
    name: "Jeweled Gauntlet",
    description: "",
    category: "core",
    status: "implemented",
    triggers: [{ type: "precision" }],
  };
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "ranger", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
    ],
    options: { ...fixtureInput().options, traits: false },
  });
  const plain = simulateBattle(dataset, input);
  const plainSpell = plain.ev.find((event) => event.k === "dmg" && event.src === "blue" && event.tag === "spell");
  assert.ok(plainSpell);
  assert.equal(plainSpell.crit, false);

  input.setup[0]!.items = ["JG"];
  const precise = simulateBattle(dataset, input);
  const preciseSpell = precise.ev.find((event) => event.k === "dmg" && event.src === "blue" && event.tag === "spell");
  assert.ok(preciseSpell);
  assert.equal(preciseSpell.crit, true);
});

test("physical and magic damage use the correct resistance", () => {
  const attacker = { critChance: 0, critMultiplier: 1.5 };
  const defender = { armor: 100, magicResist: 0 };
  assert.equal(computeDamage(100, "physical", attacker, defender, false), 50);
  assert.equal(computeDamage(100, "magic", attacker, defender, false), 100);
  assert.equal(computeDamage(100, "true", attacker, defender, false), 100);
});

test("full mana triggers an ability cast", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  const record = simulateBattle(dataset, fixtureInput());
  assert.ok(record.ev.some((event) => event.k === "castStart"));
  assert.ok(record.ev.some((event) => event.k === "cast"));
});

test("healing a full-health unit emits no heal event", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [{ kind: "heal", amount: { ap: 1 }, targets: "self" }];
  const record = simulateBattle(dataset, fixtureInput());
  assert.ok(record.ev.some((event) => event.k === "castStart"));
  assert.ok(record.ev.every((event) => event.k !== "heal" || (event.amount ?? 0) > 0));
});

test("duplicate board positions are rejected", () => {
  const input = fixtureInput();
  input.setup[1]!.position = { ...input.setup[0]!.position };
  assert.throws(() => simulateBattle(fixtureDataset, input), /Duplicate unit position/);
});

test("battle ends when one team is eliminated", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.hp = 1;
  dataset.champions.duelist!.ability.effects = [
    { kind: "damage", amount: 1000, damageType: "true", targets: "current" },
  ];
  dataset.champions.duelist!.stats.initialMana = 100;
  const record = simulateBattle(dataset, fixtureInput());
  assert.notEqual(record.winner, -1);
  assert.ok(record.ev.some((event) => event.k === "death"));
  assert.ok(record.end < 1);
});

test("active traits modify every qualifying unit", () => {
  const input = fixtureInput({
    setup: [
      { id: "blue-a", championId: "duelist", team: 0, position: { col: 2, row: 7 } },
      { id: "blue-b", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
    ],
    options: { ...fixtureInput().options, traits: true },
  });
  const record = simulateBattle(fixtureDataset, input);
  assert.equal(record.frames[0]!.u["blue-a"]![10], 120);
  assert.equal(record.frames[0]!.u["blue-b"]![10], 120);
  assert.equal(record.frames[0]!.u.red![10], 100);
});

test("items and augments feed directly into combat stats", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.items.blade = { id: "blade", name: "Blade", description: "Gain attack damage.", category: "component", stats: { damage: 30 } };
  dataset.augments.health = {
    id: "health",
    name: "Health",
    tier: "Silver",
    description: "Gain health.",
    modifiers: { hp: 50 },
    status: "implemented",
  };
  const input = fixtureInput();
  input.setup[0]!.items = ["blade"];
  input.options.augments = [["health"], []];
  const record = simulateBattle(dataset, input);
  assert.equal(record.frames[0]!.u.blue![10], 130);
  assert.equal(record.frames[0]!.u.blue![3], 1050);
});

test("stun prevents the target from acting on the next tick", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [
    { kind: "stun", duration: 1, targets: "current" },
  ];
  const record = simulateBattle(dataset, fixtureInput());
  assert.ok(record.ev.some((event) => event.k === "cc" && event.cc === "stun"));
  const stunnedFrame = record.frames.findIndex((frame, index) => index > 0 && stateLabel(frame.u.red!) === "STUNNED");
  assert.ok(stunnedFrame > 0);
});

test("heal and shield effects are recorded and applied", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [
    { kind: "heal", amount: 200, targets: "allAllies" },
    { kind: "shield", amount: 150, targets: "allAllies" },
  ];
  const record = simulateBattle(dataset, fixtureInput());
  assert.ok(record.ev.some((event) => event.k === "heal"));
  assert.ok(record.ev.some((event) => event.k === "shield"));
  assert.equal(record.frames[1]!.u.blue![6], 150);
});

test("radius-constrained all-enemy effects exclude units outside the area", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [
    { kind: "damage", amount: 25, damageType: "true", targets: "allEnemies", radius: 1 },
  ];
  const base = fixtureInput();
  const record = simulateBattle(dataset, {
    ...base,
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 }, star: 1 },
      { id: "near", championId: "ranger", team: 1, position: { col: 3, row: 6 }, star: 1 },
      { id: "far", championId: "ranger", team: 1, position: { col: 0, row: 0 }, star: 1 },
    ],
    options: { ...base.options, maxTime: 0.2 },
  });
  const spellHits = record.ev.filter((event) => event.k === "dmg" && event.src === "blue" && event.tag === "spell");

  assert.deepEqual(spellHits.map((event) => event.tgt), ["near"]);
});

test("dash moves the caster toward the current target", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [{ kind: "dash", targets: "current" }];
  const record = simulateBattle(dataset, fixtureInput());
  assert.ok(!record.fx.some((effect) => effect.kind === "dash"));
  const initialBlue = record.frames[0]!.u.blue!;
  const initialRed = record.frames[0]!.u.red!;
  const nextBlue = record.frames[1]!.u.blue!;
  const nextRed = record.frames[1]!.u.red!;
  assert.ok(nextBlue[1] < initialBlue[1] || nextRed[1] > initialRed[1]);
});

test("movement phases interpolate dashes and preserve their endpoints", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.castTime = 1;
  dataset.champions.duelist!.ability.movementPhases = [{
    trigger: "castStart",
    targetSelector: "current",
    mode: "dash",
    destination: "towardTarget",
    maxDistance: 2,
    speed: 4,
  }];
  const record = simulateBattle(dataset, fixtureInput({ options: { ...fixtureInput().options, maxTime: 2 } }));
  const movement = record.ev.find((event) => event.k === "movement");
  assert.ok(movement?.from && movement.to);
  assert.equal(movement.mode, "dash");
  assert.ok((movement.duration ?? 0) > 0);
  const frame = record.frames.find((candidate) =>
    candidate.t > movement.t && candidate.t < movement.t + (movement.duration ?? 0),
  );
  assert.ok(frame);
  const unit = frame.u[movement.src ?? ""]!;
  const startX = movement.from.col + (movement.from.row & 1 ? 0.5 : 0);
  const startY = movement.from.row * Math.sqrt(3) / 2;
  const endX = movement.to!.col + (movement.to!.row & 1 ? 0.5 : 0);
  const endY = movement.to!.row * Math.sqrt(3) / 2;
  assert.ok(Math.hypot(endX - startX, endY - startY) <= 2.2);
  const progress = (frame.t - movement.t) / movement.duration!;
  assert.ok(Math.abs(unit[0] - (startX + (endX - startX) * progress)) < 0.04);
  assert.ok(Math.abs(unit[1] - (startY + (endY - startY) * progress)) < 0.04);
});

test("movement phases support timed blinks back to a cast origin", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.movementPhases = [
    { trigger: "castStart", targetSelector: "current", mode: "blink", destination: "awayFromTarget", oncePerBattle: true },
    { trigger: "castStart", delay: 0.1, mode: "blink", destination: "castOrigin", oncePerBattle: true },
  ];
  const record = simulateBattle(dataset, fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
    options: { ...fixtureInput().options, maxTime: 0.15 },
  }));
  const movements = record.ev.filter((event) =>
    event.k === "movement" && event.src === "blue" && event.mode === "blink",
  );
  assert.equal(movements.length, 2);
  assert.ok(movements.every((event) => event.mode === "blink" && event.duration === 0));
  assert.deepEqual(movements[1]!.to, movements[0]!.from);
});

test("damage-triggered phases can move a different unit away from the source", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.ability.movementPhases = [{
    trigger: "damageTaken",
    targetSelector: "eventTarget",
    mover: "target",
    mode: "dash",
    destination: "awayFromTarget",
    maxDistance: 1,
    speed: 4,
    cooldown: 5,
    cooldownGroup: "retreat",
  }];
  const record = simulateBattle(dataset, fixtureInput({
    setup: [
      { id: "blue", championId: "ranger", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 } },
    ],
    options: { ...fixtureInput().options, maxTime: 2 },
  }));
  const movement = record.ev.find((event) => event.k === "movement" && event.src === "blue");
  assert.ok(movement?.from && movement.to);
  assert.equal(movement.tgt, "red");
  assert.notDeepEqual(movement.from, movement.to);
});

test("line movement applies contact effects as units are crossed", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.movementPhases = [{
    trigger: "castStart",
    targetSelector: "nearestEnemies",
    mode: "dash",
    destination: "longestEnemyLine",
    speed: 6,
    onContact: [{
      kind: "damage",
      amount: 25,
      damageType: "true",
      targets: "current",
      effectTag: "line-contact",
    }],
  }];
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 0, row: 4 } },
      { id: "red-near", championId: "ranger", team: 1, position: { col: 2, row: 4 } },
      { id: "red-far", championId: "ranger", team: 1, position: { col: 4, row: 4 } },
    ],
    options: { ...fixtureInput().options, maxTime: 2 },
  });
  const record = simulateBattle(dataset, input);
  const contactHits = record.ev.filter((event) => event.k === "dmg" && event.effectTag === "line-contact");
  assert.deepEqual(new Set(contactHits.map((event) => event.tgt)), new Set(["red-near", "red-far"]));
  assert.ok(contactHits[0]!.t < contactHits[1]!.t);
});

test("repeated damage can resolve on a timed cadence", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [{
    kind: "damage",
    amount: 5,
    damageType: "true",
    targets: "current",
    repeat: 3,
    repeatInterval: 0.1,
    delay: 0.1,
    effectTag: "timed-pulse",
  }];
  const record = simulateBattle(dataset, fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
    options: { ...fixtureInput().options, maxTime: 1 },
  }));
  const hits = record.ev.filter((event) => event.k === "dmg" && event.effectTag === "timed-pulse");
  assert.equal(hits.length, 3);
  assert.ok(Math.abs((hits[1]!.t - hits[0]!.t) - 0.1) <= 1 / 30);
  assert.ok(Math.abs((hits[2]!.t - hits[1]!.t) - 0.1) <= 1 / 30);
});

test("root blocks explicit goto movement", () => {
  const dataset = structuredClone(fixtureDataset);
  dataset.champions.duelist!.stats.initialMana = 100;
  dataset.champions.duelist!.ability.effects = [
    { kind: "root", duration: 5, targets: "self" },
  ];
  const input = fixtureInput({
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 2, row: 7 }, goto: { col: 3, row: 7 } },
      { id: "red", championId: "ranger", team: 1, position: { col: 3, row: 4 } },
    ],
  });
  const record = simulateBattle(dataset, input);
  const initial = record.frames[0]!.u.blue!;
  const shortlyAfter = record.frames[2]!.u.blue!;
  assert.equal(shortlyAfter[0], initial[0]);
  assert.equal(shortlyAfter[1], initial[1]);
});
