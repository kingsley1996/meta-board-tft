import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const dataset = JSON.parse(readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8")) as EngineDataset;
const request = readSample<SimulateRequest>("request-sample4");

test("Yone's sampled multihit skill emits timed slash and finisher burst FX", () => {
  const record = simulateRequest(dataset, request).rec;
  const yoneId = Number(Object.entries(record.units).find(([, unit]) => unit.name === "Yone")?.[0]);
  const castStart = record.ev.find((event) => event.k === "castStart" && event.u === yoneId);
  assert.ok(castStart);

  const strikes = record.ev.filter((event) =>
    event.k === "dmg" &&
    event.src === yoneId &&
    event.tag === "Yone strike" &&
    event.t >= castStart.t + 0.6 &&
    event.t <= castStart.t + 1.4,
  );
  assert.equal(strikes.length, 10);
  assert.ok(strikes[9]!.t - strikes[0]!.t >= 0.6);

  const skillFx = record.fx.filter((effect) =>
    effect.src === yoneId && effect.t0 >= castStart.t && effect.t0 <= castStart.t + 1.6,
  );
  const slashes = skillFx.filter((effect) => effect.kind === "slash");
  const burst = skillFx.find((effect) => effect.kind === "burst");

  assert.equal(slashes.length, 11);
  assert.ok(burst);
  assert.equal(burst.radius, 0.7);
  assert.ok(burst.center && Number.isFinite(burst.center.x) && Number.isFinite(burst.center.y));
  assert.ok(slashes.every((effect) => effect.t1 > effect.t0 && effect.from && effect.unit !== undefined));
  assert.ok(slashes[1]!.t0 > slashes[0]!.t0);
});
