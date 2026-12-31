import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;

const dataset = readJson<EngineDataset>("../../shared/data/set19.dataset.json");

function runSample(champion: string) {
  const request = readSample<SimulateRequest>(`request-champion-${champion}-passive`);
  const reference = readSample<{ rec: ReturnType<typeof simulateRequest>["rec"] }>(
    `response-champion-${champion}-passive`,
  ).rec;
  const local = simulateRequest(dataset, request).rec;
  return { reference, local };
}

test("passive-only samples expose no castable mana bar or casts", () => {
  for (const champion of ["gnar", "jhin", "kennen", "olaf"]) {
    const { local } = runSample(champion);
    assert.equal(local.frames[0]!.u["1"]![5], 0, `${champion} max mana`);
    assert.equal(
      local.ev.some((event) => (event.k === "cast" || event.k === "castStart") && event.u === 1),
      false,
      champion,
    );
  }
  assert.equal(runSample("jhin").local.frames[0]!.u["1"]![4], 4);
});

test("Gnar's third attack matches the Hard Rock sample without crit", () => {
  const { local, reference } = runSample("gnar");
  const findRock = (events: typeof local.ev) => events.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "Hard Rock");
  const rock = findRock(local.ev);
  const referenceRock = findRock(reference.ev);
  assert.equal(rock?.v, 115);
  assert.equal(rock?.crit, false);
  assert.equal(referenceRock?.v, rock?.v);
  assert.ok(Math.abs((referenceRock?.t ?? 0) - (rock?.t ?? 0)) <= local.dt + 1e-6);
});

test("Jhin's sample has violin hits, Captivate, and the empowered fourth shot", () => {
  const { local } = runSample("jhin");
  const damage = local.ev.filter((event) => event.k === "dmg" && event.src === 1);
  assert.ok(damage.some((event) => event.tag === "violin" && event.v === 25 && !event.atk && !event.ab));
  const fourthShots = damage.filter((event) => event.tag === "4th shot");
  assert.ok(fourthShots.some((event) => event.v === 90 && event.atk && !event.crit));
  assert.ok(fourthShots.some((event) => event.atk && event.crit));
  assert.ok(local.ev.some((event) => event.k === "st" && event.name === "Captivate" && event.dur === 4));
});

test("Kennen's passive zap timing and damage reduction match the sample", () => {
  const { local, reference } = runSample("kennen");
  const firstZap = (events: typeof local.ev) =>
    events.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "zap");
  const zap = firstZap(local.ev);
  const referenceZap = firstZap(reference.ev);
  assert.equal(zap?.v, 10);
  assert.equal(referenceZap?.v, zap?.v);
  assert.ok(Math.abs((referenceZap?.t ?? 0) - (zap?.t ?? 0)) <= local.dt);
  const incoming = local.ev.find((event) => event.k === "dmg" && event.src === 2 && event.tgt === 1);
  assert.equal(incoming?.v, 60);
});

test("Olaf heals on hit and enters the sampled lethal passive", () => {
  const { local } = runSample("olaf");
  assert.equal(local.ev.find((event) => event.k === "heal" && event.src === 1)?.v, 30);
  const recovery = local.ev.find((event) => event.k === "st" && event.name === "Ragnarok 'n' Roll: hồi sinh");
  assert.equal(recovery?.dur, 0.8);
  assert.ok(local.ev.some((event) => event.k === "st" && event.name === "Ragnarok 'n' Roll" && event.dur === undefined));
  assert.equal(local.ev.filter((event) => event.k === "death" && event.u === 1).length, 1);
});
