import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { normalizeSimulateRequest, serializeBattleRecord, simulateRequest, validateSimulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import { positionToWorld } from "../src/hex.ts";
import { simulateBattle } from "../src/engine.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const dataset = JSON.parse(readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8")) as EngineDataset;
const request = JSON.parse(readFileSync(new URL("../data/example-simulate-request.json", import.meta.url), "utf8")) as SimulateRequest;
// Ability visuals (the only recorded FX) come from champion abilities, not from every damage event.
const fxRequest = readSample<SimulateRequest>("request-sample4");

test("original request shape normalizes to engine contracts", () => {
  const input = normalizeSimulateRequest(dataset, request);
  assert.deepEqual(input.setup.map((unit) => unit.id), ["1", "2"]);
  assert.deepEqual(input.setup.map((unit) => unit.championId), ["DA_Amumu19", "DA_Ziggs19"]);
  assert.deepEqual(input.setup[0]!.items, ["DA_Component_GiantsBelt", "DA_Component_ChainVest"]);
  assert.equal(input.options.seed, 19);
  assert.equal(input.options.targeting, "path");
});

test("requests without a level infer capacity for larger saved samples", () => {
  const savedRequest = readSample<SimulateRequest>("request-sample2");

  assert.equal(normalizeSimulateRequest(dataset, savedRequest).options.level, 9);
  // An explicit level acts as a floor: capacity is still raised to fit the
  // units actually fielded so an over-level setup runs instead of throwing.
  assert.equal(
    normalizeSimulateRequest(dataset, { ...savedRequest, opts: { ...savedRequest.opts, level: 8 } }).options.level,
    9,
  );
});

test("simulate response matches the sampled top-level and record schema", () => {
  const response = simulateRequest(dataset, request);
  assert.deepEqual(Object.keys(response), ["quota", "warnings", "rec"]);
  assert.deepEqual(Object.keys(response.rec), ["seed", "dt", "units", "frames", "proj", "fx", "ev", "log", "traits", "end", "winner"]);
  assert.deepEqual(response.quota, { used: 0, limit: 100, left: 100 });
  assert.ok(response.warnings.some((warning) => warning.includes("partially simulated")));
});

test("reference units frames events and projectiles use viewer field names", () => {
  const response = simulateRequest(dataset, request);
  const unit = response.rec.units["1"]!;
  assert.equal(unit.uid, 1);
  assert.equal(unit.name, "Amumu");
  assert.equal(unit.cost, 3);
  assert.deepEqual(unit.items, ["Giant's Belt", "Chain Vest"]);
  assert.equal(unit.summon, false);
  assert.equal(unit.variant, null);
  assert.ok(!("championId" in unit));
  assert.ok(!("traits" in unit));

  const frame = response.rec.frames[0]!;
  assert.deepEqual(Object.keys(frame), ["t", "u", "st", "p"]);
  assert.ok(frame.st);
  assert.ok(frame.u["1"]);
  assert.ok(response.rec.ev.some((event) => event.k === "attack"));
  assert.ok(response.rec.ev.some((event) => event.k === "castStart"));
  assert.ok(response.rec.ev.some((event) => event.k === "dmg" && "abs" in event && "atk" in event && "ab" in event));

  const projectile = Object.values(response.rec.proj)[0];
  assert.ok(projectile);
  assert.deepEqual(Object.keys(projectile), ["kind", "from", "target", "team", "style", "color", "t0", "speed", "t1"]);
  assert.equal(projectile.kind, "homing");
});

test("serialized FX preserve source, target, type, and viewer timing fields", () => {
  const response = simulateRequest(dataset, fxRequest);
  const internal = simulateBattle(dataset, normalizeSimulateRequest(dataset, fxRequest));
  const sourceFx = internal.fx[0]!;
  assert.ok(sourceFx, "sample 4 should emit ability visuals");
  const serializedFx = response.rec.fx[0]!;

  assert.equal(response.rec.fx.length, internal.fx.length);
  assert.equal(serializedFx.id, sourceFx.id);
  assert.equal(serializedFx.src, Number(sourceFx.src));
  assert.equal(serializedFx.tgt, Number(sourceFx.tgt));
  assert.equal(serializedFx.kind, sourceFx.kind);
  assert.equal(serializedFx.color, sourceFx.color);
  assert.equal(serializedFx.t0, sourceFx.t);
  assert.equal(serializedFx.t1, sourceFx.t + sourceFx.duration);
});

test("serialized FX preserve renderer metadata and remap unit references", () => {
  const internal = simulateBattle(dataset, normalizeSimulateRequest(dataset, fxRequest));
  const sourceFx = internal.fx[0]!;
  sourceFx.center = { x: 1.5, y: 2.5 };
  sourceFx.tiles = [{ col: 2, row: 3 }];
  sourceFx.unit = sourceFx.src;
  sourceFx.a = sourceFx.src;
  sourceFx.b = sourceFx.tgt!;
  sourceFx.text = "Skill FX";
  sourceFx.ttl = 0.4;
  sourceFx.customData = { phase: "impact", strength: 2 };

  const serializedFx = serializeBattleRecord(dataset, internal).fx[0]!;

  assert.deepEqual(serializedFx.center, sourceFx.center);
  assert.deepEqual(serializedFx.tiles, sourceFx.tiles);
  assert.equal(serializedFx.unit, Number(sourceFx.src));
  assert.equal(serializedFx.a, Number(sourceFx.src));
  assert.equal(serializedFx.b, Number(sourceFx.tgt));
  assert.equal(serializedFx.text, sourceFx.text);
  assert.equal(serializedFx.ttl, sourceFx.ttl);
  assert.deepEqual(serializedFx.customData, sourceFx.customData);
});

test("movement records preserve hex endpoints and the animation duration", () => {
  const response = simulateRequest(dataset, request);
  const movement = response.rec.ev.find((event) => event.k === "movement");

  assert.ok(movement);
  assert.ok(movement.from);
  assert.ok(movement.to);
  assert.notDeepEqual(movement.from, movement.to);
  assert.equal(movement.dur, 0.42);
});

test("movement is interpolated in each recorded frame", () => {
  const response = simulateRequest(dataset, request);
  const movement = response.rec.ev.find((event) => event.k === "movement");
  assert.ok(movement?.from && movement.to && movement.dur);
  assert.ok(typeof movement.u === "number");

  const frame = response.rec.frames.find((candidate) =>
    candidate.t > movement.t && candidate.u[String(movement.u)] !== null,
  );
  assert.ok(frame);
  const unit = frame.u[String(movement.u)];
  assert.ok(unit);
  const from = positionToWorld(movement.from);
  const to = positionToWorld(movement.to);
  const progress = (frame.t - movement.t) / movement.dur;
  assert.ok(progress > 0 && progress < 1);
  assert.ok(Math.abs(unit[0] - (from.x + (to.x - from.x) * progress)) < 1e-9);
  assert.ok(Math.abs(unit[1] - (from.y + (to.y - from.y) * progress)) < 1e-9);
});

test("reference trait summaries include breakpoint state", () => {
  const response = simulateRequest(dataset, request);
  for (const team of ["0", "1"]) {
    assert.ok(response.rec.traits[team]);
    for (const trait of response.rec.traits[team]!) {
      assert.deepEqual(Object.keys(trait), ["name", "count", "tier", "bp", "next", "breakpoints"]);
    }
  }
});

test("serializer is deterministic and accepts custom quota", () => {
  const quota = { used: 3, limit: 100, left: 97 };
  const first = simulateRequest(dataset, request, quota);
  const second = simulateRequest(dataset, request, quota);
  assert.deepEqual(first, second);
  assert.deepEqual(first.quota, quota);
  const internal = simulateBattle(dataset, normalizeSimulateRequest(dataset, request));
  assert.deepEqual(serializeBattleRecord(dataset, internal), first.rec);
});

test("Akali variants remain distinguishable by original UI name", () => {
  const kda = Object.values(dataset.champions).find((champion) => champion.id === "DA_AkaliKDA19");
  const trueDamage = Object.values(dataset.champions).find((champion) => champion.id === "DA_Akali_TrueDamage19");
  assert.equal(kda?.name, "Akali (K/DA)");
  assert.equal(trueDamage?.name, "Akali");
  const input = normalizeSimulateRequest(dataset, {
    setup: [
      { name: "Akali (K/DA)", team: 0, col: 3, row: 7 },
      { name: "Akali", team: 1, col: 3, row: 0 },
    ],
    seed: 1,
    opts: { traits: false },
  });
  assert.deepEqual(input.setup.map((unit) => unit.championId), ["DA_AkaliKDA19", "DA_Akali_TrueDamage19"]);
});

test("validateSimulateRequest accepts a valid request", () => {
  assert.doesNotThrow(() => validateSimulateRequest(dataset, request));
});

test("validateSimulateRequest rejects unknown names, bad items and fractional hexes", () => {
  const [first, second] = request.setup;
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, name: "Not A Champion" }, second!] }),
    /Unknown champion/,
  );
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, items: ["Not An Item"] }, second!] }),
    /Unknown item/,
  );
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, col: 1.5 }, second!] }),
    /outside the board/,
  );
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, row: 2.5 }, second!] }),
    /outside the board/,
  );
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, items: ["Giant's Belt", "Chain Vest", "Needlessly Large Rod", "Tear Of The Goddess"] }, second!] }),
    /more than 3 item slots/,
  );
  assert.throws(
    () => validateSimulateRequest(dataset, { setup: [{ ...first!, col: second!.col, row: second!.row }, second!] }),
    /Duplicate unit position/,
  );
});
