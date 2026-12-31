import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

test("ability scales its AD and AP components with item stats instead of a baked flat value", () => {
  const request = readSample<SimulateRequest>("request-item-carry");
  const record = simulateRequest(dataset, request).rec;
  const unitId = Number(Object.entries(record.units).find(([, unit]) => unit.name === "Jhin")?.[0]);
  const frame = record.frames[0]?.u[unitId];
  assert.ok(frame);
  const [ad, ap] = [frame[10], frame[11]];
  assert.equal(ad, 69);
  assert.equal(ap, 178);

  const jhinChampion = dataset.champions.DA_Jhin19!;
  const damageByStar = jhinChampion.damageByStar;
  const baseAd = typeof damageByStar === "number" ? damageByStar : damageByStar?.[1] ?? jhinChampion.stats.damage;
  const violin = record.ev.find((event) => event.k === "dmg" && event.src === unitId && event.tag === "violin");
  const fourth = record.ev.find((event) => event.k === "dmg" && event.src === unitId && event.tag === "4th shot");
  assert.ok(violin?.rawDamage !== undefined);
  assert.ok(fourth?.rawDamage !== undefined);
  assert.ok(Math.abs(violin.rawDamage - 38 * ad / baseAd) < 1e-6);
  assert.ok(Math.abs(fourth.rawDamage - (120 * ad / baseAd + 21 * ap / 100)) < 1e-6);
});
