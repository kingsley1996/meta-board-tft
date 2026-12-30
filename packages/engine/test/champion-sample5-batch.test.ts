import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord, SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const dataset = JSON.parse(readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8")) as EngineDataset;
const request = readSample<SimulateRequest>("request-sample5");
const reference = readSample<{ rec: CombatRecord }>("response-sample5").rec;
const local = simulateRequest(dataset, request).rec;

test("Dr. Mundo's sampled total heal is spread across its half-second ticks", () => {
  const mundoId = Number(Object.entries(local.units).find(([, unit]) => unit.name === "Dr. Mundo")?.[0]);
  assert.ok(Number.isFinite(mundoId));

  const heals = local.ev.filter((event) => event.k === "heal" && event.src === mundoId);
  assert.ok(heals.length > 0);
  assert.ok(heals.every((event) => (event.v ?? 0) <= 70.9 + 1e-9));
});

test("Disco regenerates allied health on the sampled one-second cadence", () => {
  const nunuId = Number(Object.entries(local.units).find(([, unit]) => unit.name === "Nunu & Willump")?.[0]);
  const referenceNunuId = Number(Object.entries(reference.units).find(([, unit]) => unit.name === "Nunu & Willump")?.[0]);
  assert.ok(Number.isFinite(nunuId));
  assert.ok(Number.isFinite(referenceNunuId));

  const localHeals = local.ev.filter((event) => event.k === "heal" && event.src === nunuId);
  const referenceHeals = reference.ev.filter((event) => event.k === "heal" && event.src === referenceNunuId);
  const firstLocalTick = Math.min(...localHeals.map((event) => event.t));
  const firstReferenceTick = Math.min(...referenceHeals.map((event) => event.t));
  const localTickTimes = [...new Set(localHeals.map((event) => event.t))].sort((a, b) => a - b);

  assert.ok(Number.isFinite(firstLocalTick));
  assert.ok(Math.abs(firstLocalTick - firstReferenceTick) <= local.dt);
  assert.ok(Math.abs((localTickTimes[1] ?? 0) - firstLocalTick - 1) <= local.dt + 1e-9);
  assert.ok(localHeals.some((event) => event.t === firstLocalTick && event.v === 15));
  assert.ok(localHeals.some((event) => event.t === firstLocalTick && event.v === 20));
  assert.ok(localHeals.length > 0);
});

test("Beat Master restores Rell's health in quarter-second max-health fractions", () => {
  const triggerRequest: SimulateRequest = {
    ...request,
    setup: [
      request.setup.find((unit) => unit.name === "Rell")!,
      ...request.setup.filter((unit) => unit.team === 1).slice(0, 6),
    ],
  };
  const triggered = simulateRequest(dataset, triggerRequest).rec;
  const rellId = Number(Object.entries(triggered.units).find(([, unit]) => unit.name === "Rell")?.[0]);
  assert.ok(Number.isFinite(rellId));

  const heals = triggered.ev.filter((event) => event.k === "heal" && event.src === rellId && event.tgt === rellId);
  assert.ok(heals.length > 0);
  assert.equal(heals[0]?.v, 420);
  assert.ok(heals.every((event) => (event.v ?? 0) <= 420 + 1e-9));
  assert.ok(heals.every((event) => (event.v ?? 0) > 0));
  for (let index = 1; index < heals.length; index += 1) {
    assert.ok(Math.abs(heals[index]!.t - heals[index - 1]!.t - 0.25) <= triggered.dt + 1e-9);
  }
});
