import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";

const dataset = JSON.parse(readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8")) as EngineDataset;
const sampleRequest: SimulateRequest = {
  setup: [
    { name: "Draven", team: 0, col: 0, row: 7, star: 2, items: ["Adaptive Helm", "Guinsoo's Rageblade"] },
    { name: "Kai'Sa", team: 0, col: 1, row: 7, star: 1, items: [] },
    { name: "Samira", team: 0, col: 2, row: 7, star: 1, items: [] },
    { name: "Gnar", team: 0, col: 6, row: 7, star: 1, items: [] },
    { name: "Amumu", team: 0, col: 3, row: 4, star: 2, items: ["Warmog's Armor", "Gargoyle Stoneplate", "Crownguard"] },
    { name: "Taliyah", team: 1, col: 6, row: 0, star: 1, items: [] },
    { name: "Twisted Fate", team: 1, col: 5, row: 0, star: 1, items: [] },
    { name: "Mel", team: 1, col: 0, row: 0, star: 2, items: ["Adaptive Helm", "Void Staff", "Spear of Shojin"] },
    { name: "Shyvana", team: 1, col: 3, row: 3, star: 2, items: [] },
  ],
  seed: 1,
  opts: { traits: true, critAvg: false, targeting: "path", hype: 0, level: 8, collab: [], augments: [[], []] },
};

const response = simulateRequest(dataset, sampleRequest);
const record = response.rec;

test("sample opening stats match item, trait and star calculations", () => {
  const frame = record.frames[0]!.u;
  assert.deepEqual(frame["1"]!.slice(10), [74, 120, 0.83, 35, 55]);
  assert.deepEqual(frame["5"]!.slice(10), [75, 110, 0.65, 145, 125]);
  assert.equal(frame["5"]![6], 940);
  assert.ok(Math.abs(frame["5"]![3] - 3762) <= 1);
  assert.deepEqual(frame["8"]!.slice(10), [58, 163, 0.92, 40, 60]);
  assert.deepEqual(frame["9"]!.slice(10), [83, 100, 0.65, 60, 60]);
  assert.equal(frame["9"]![3], 1800);
});

test("sample opening attack order and primary damage are reproduced", () => {
  assert.deepEqual(record.ev.filter((event) => event.k === "attack").slice(0, 9).map((event) => event.u), [9, 5, 8, 7, 6, 4, 3, 2, 1]);
  const primary = record.ev.filter((event) => event.k === "dmg" && event.atk).slice(0, 9);
  assert.deepEqual(primary.map((event) => [event.src, event.tgt, event.v, event.crit]), [
    [9, 5, 30, false],
    [5, 9, 65, true],
    [3, 9, 25, false],
    [7, 5, 10, false],
    [2, 9, 20, false],
    [8, 5, 20, false],
    [6, 5, 10, false],
    [4, 9, 25, false],
    [1, 9, 45, false],
  ]);
});

test("Gargoyle, Void Staff, Guinsoo and Tango effects match the sample", () => {
  const at = (time: number) => record.frames[Math.round(time / record.dt)]!.u;
  assert.deepEqual(at(0)["5"]!.slice(13), [145, 125]);
  assert.deepEqual(at(0.1)["5"]!.slice(13), [185, 165]);
  assert.equal(at(0.8)["5"]![14], 115.5);
  assert.ok(at(1.07)["1"]![12] > at(0)["1"]![12]);
  assert.equal(at(0)["6"]![12], 0.92);
  assert.ok(record.ev.some((event) => event.k === "dmg" && event.type === "true" && event.v === 40 && event.src === 6));
  assert.ok(record.ev.some((event) => event.k === "dmg" && !event.atk && !event.ab && event.src === 1 && event.v === 15));
});

test("Twisted Fate turns basic attacks into magic cards after casting", () => {
  const firstCast = record.ev.find((event) => event.k === "castStart" && event.u === 7)!.t;
  assert.ok(record.ev.some((event) =>
    event.k === "dmg" &&
    event.src === 7 &&
    event.atk &&
    event.type === "magic" &&
    event.t > firstCast
  ));
});

test("Mel missiles use the sampled 18/6/6 target weighting", () => {
  const firstCast = record.ev.find((event) => event.k === "cast" && event.u === 8)!.t;
  const hits = record.ev.filter((event) => event.k === "dmg" && event.src === 8 && event.ab && event.t >= firstCast && event.t < firstCast + 1.2);
  const counts = new Map<number, number>();
  for (const event of hits) counts.set(event.tgt ?? 0, (counts.get(event.tgt ?? 0) ?? 0) + 1);
  assert.deepEqual([...counts.entries()].sort((a, b) => a[0] - b[0]), [[1, 6], [2, 6], [5, 18]]);
});

test("projectile speed and sampled cast timing are close to the reference", () => {
  const projectile = Object.values(record.proj)[0]!;
  assert.ok(Math.abs(projectile.speed - 8.88888888888889) < 1e-6);
  const castStart = (uid: number) => record.ev.find((event) => event.k === "castStart" && event.u === uid)?.t ?? -1;
  assert.ok(Math.abs(castStart(8) - 1.5333333333333348) < 0.2);
  assert.ok(Math.abs(castStart(2) - 2.966666666666666) < 0.1);
  assert.ok(Math.abs(castStart(7) - 5.366666666666657) < 0.2);
});
