import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord, SimulateRequest } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;

const dataset = readJson<EngineDataset>("../../shared/data/set19.dataset.json");
const request = readSample<SimulateRequest>("request-sample2");
const reference = readSample<{ rec: CombatRecord }>("response-sample2").rec;
const local = simulateRequest(dataset, request).rec;

function firstCast(record: CombatRecord, kind: "castStart" | "cast", unit: number) {
  return record.ev.find((event) => event.k === kind && (event.u === unit || event.src === unit));
}

function firstCastDamage(record: CombatRecord, unit: number, start: number, end: number) {
  return record.ev.filter((event) =>
    event.k === "dmg" && event.src === unit && event.ab && event.t >= start && event.t < end,
  );
}

test("Annie's sample cast applies her opening shield, cone hits, Burn, and Wound", () => {
  const refStart = firstCast(reference, "castStart", 1);
  const localStart = firstCast(local, "castStart", 1);
  assert.ok(refStart && localStart);

  const shield = local.ev.find((event) => event.k === "shield" && event.src === 1);
  assert.equal(shield?.v, 350);
  assert.equal(shield?.t, localStart.t);
  assert.equal(shield?.dur, 4);

  const refHits = firstCastDamage(reference, 1, refStart.t, refStart.t + 1);
  const localHits = firstCastDamage(local, 1, localStart.t, localStart.t + 1);
  assert.equal(refHits.length, 2);
  assert.equal(localHits.length, 2);
  assert.deepEqual(localHits.map((event) => event.tgt), refHits.map((event) => event.tgt));
  assert.ok(Math.abs((localHits[0]!.t - localStart.t) - (refHits[0]!.t - refStart.t)) <= local.dt);

  for (const name of ["Burn", "Wound"]) {
    const refStatus = reference.ev.find((event) => event.k === "st" && event.src === 1 && event.name === name);
    const localStatus = local.ev.find((event) => event.k === "st" && event.src === 1 && event.name === name);
    assert.ok(refStatus && localStatus);
    assert.equal(localStatus.dur, 4);
    assert.ok(Math.abs((localStatus.t - localStart.t) - (refStatus.t - refStart.t)) <= local.dt);
  }

  const burnStatus = local.ev.find((event) => event.k === "st" && event.src === 1 && event.name === "Burn");
  const burnTick = local.ev.find((event) => event.k === "dmg" && event.src === 1 && event.dot && event.tag === "burn");
  assert.ok(burnStatus && burnTick);
  assert.ok(Math.abs(burnTick.t - burnStatus.t - 1) <= local.dt);
});

test("Illaoi's sample cast heals at startup and lands its delayed magic hit", () => {
  const refStart = firstCast(reference, "castStart", 12);
  const localStart = firstCast(local, "castStart", 12);
  assert.ok(refStart && localStart);

  const refHeal = reference.ev.find((event) => event.k === "heal" && event.src === 12 && event.t >= refStart.t);
  const localHeal = local.ev.find((event) => event.k === "heal" && event.src === 12 && event.t >= localStart.t);
  assert.equal(localHeal?.v, 350);
  assert.ok(refHeal && localHeal);
  assert.ok(Math.abs((localHeal.t - localStart.t) - (refHeal.t - refStart.t)) <= local.dt);

  const refHit = firstCastDamage(reference, 12, refStart.t, refStart.t + 1.5)[0];
  const localHit = firstCastDamage(local, 12, localStart.t, localStart.t + 1.5)[0];
  assert.ok(refHit && localHit);
  assert.equal(localHit.tgt, refHit.tgt);
  assert.ok(Math.abs((localHit.t - localStart.t) - (refHit.t - refStart.t)) <= local.dt);
});

test("Nasus's total healing is distributed across the HoT ticks", () => {
  const nasusId = Number(Object.entries(local.units).find(([, unit]) => unit.name === "Nasus")?.[0]);
  assert.ok(Number.isFinite(nasusId));

  const selfHeals = local.ev.filter((event) =>
    event.k === "heal" && event.src === nasusId && event.tgt === nasusId,
  );
  const allyHeals = local.ev.filter((event) =>
    event.k === "heal" && event.src === nasusId && event.tgt !== nasusId,
  );
  const referenceNasusId = Number(Object.entries(reference.units).find(([, unit]) => unit.name === "Nasus")?.[0]);
  const referenceTargets = [...new Set(reference.ev
    .filter((event) => event.k === "heal" && event.src === referenceNasusId)
    .map((event) => event.tgt))].sort();
  const localTargets = [...new Set(local.ev
    .filter((event) => event.k === "heal" && event.src === nasusId)
    .map((event) => event.tgt))].sort();

  assert.ok(selfHeals.length > 0);
  assert.ok(selfHeals.every((event) => (event.v ?? 0) <= 65));
  assert.ok(allyHeals.every((event) => (event.v ?? 0) <= 15));
  assert.ok(localTargets.every((target) => referenceTargets.includes(target)));
});

test("Jax's sample cast hits, gains permanent attack speed, and avoids zero heals", () => {
  const refStart = firstCast(reference, "castStart", 4);
  const localStart = firstCast(local, "castStart", 4);
  const refEnd = firstCast(reference, "cast", 4);
  const localEnd = firstCast(local, "cast", 4);
  assert.ok(refStart && localStart && refEnd && localEnd);

  const refHit = firstCastDamage(reference, 4, refStart.t, refEnd.t + reference.dt)[0];
  const localHit = firstCastDamage(local, 4, localStart.t, localEnd.t + local.dt)[0];
  assert.ok(refHit && localHit);
  assert.equal(localHit.v, 195); // 19.2b 190/285/450; 2★ 285 mitigated to 195
  assert.ok(Math.abs((localHit.t - localStart.t) - (refHit.t - refStart.t)) <= local.dt);

  const attackSpeed = local.ev.find((event) => event.k === "st" && event.src === 4 && event.name === "Jax AS");
  assert.equal(attackSpeed?.t, localEnd.t);
  assert.equal(attackSpeed?.dur, undefined);
  assert.equal(local.ev.some((event) => event.k === "heal" && event.src === 4 && event.t === localEnd.t), false);
});

test("Jax heals for the configured share of health damage when he is missing health", () => {
  const probe = simulateRequest(dataset, {
    setup: [
      { id: "jax", name: "Jax", team: 0, col: 4, row: 3, star: 1 },
      { id: "tank", name: "Braum", team: 1, col: 5, row: 3, star: 1 },
    ],
    opts: { seed: 1, traits: false, level: 2 },
  }).rec;
  const hit = probe.ev.find((event) => event.k === "dmg" && event.src === 1 && event.ab);
  const heal = probe.ev.find((event) => event.k === "heal" && event.src === 1);

  assert.ok(hit);
  assert.ok(heal);
  assert.equal(heal.t, hit.t);
  // Reference heal events are rounded to 5 (sample 2 Jax: 230 damage * 20% = 46 → 45).
  const expected = Math.round(((hit.actualHpDamage ?? hit.v ?? 0) * 0.2) / 5) * 5;
  assert.equal(heal.v, expected);
});

test("Camille's sample sweep resolves two physical hits at its delayed impact", () => {
  const refStart = firstCast(reference, "castStart", 2);
  const localStart = firstCast(local, "castStart", 2);
  assert.ok(refStart && localStart);

  const refHits = firstCastDamage(reference, 2, refStart.t, refStart.t + 1);
  const localHits = firstCastDamage(local, 2, localStart.t, localStart.t + 1);
  assert.equal(refHits.length, 2);
  assert.equal(localHits.length, 2);
  assert.deepEqual(localHits.map((event) => event.tgt), refHits.map((event) => event.tgt));
  assert.ok(Math.abs((localHits[0]!.t - localStart.t) - (refHits[0]!.t - refStart.t)) <= local.dt);
});

test("Ezreal's sample marks before the delayed blast", () => {
  const refStart = firstCast(reference, "castStart", 11);
  const localStart = firstCast(local, "castStart", 11);
  assert.ok(refStart && localStart);

  const refMark = reference.ev.find((event) => event.k === "st" && event.src === 11 && event.name === "Ezreal Mark");
  const localMark = local.ev.find((event) => event.k === "st" && event.src === 11 && event.name === "Ezreal Mark");
  assert.ok(refMark && localMark);
  assert.equal(localMark.dur, 1);
  assert.ok(Math.abs((localMark.t - localStart.t) - (refMark.t - refStart.t)) <= local.dt);

  const refHit = firstCastDamage(reference, 11, refStart.t, refStart.t + 1.5)[0];
  const localHit = firstCastDamage(local, 11, localStart.t, localStart.t + 1.5)[0];
  assert.ok(refHit && localHit);
  assert.ok(Math.abs((localHit.t - localStart.t) - (refHit.t - refStart.t)) <= local.dt);
});

test("Karthus's sample spell lands one second after cast start", () => {
  const refStart = firstCast(reference, "castStart", 13);
  const localStart = firstCast(local, "castStart", 13);
  assert.ok(refStart && localStart);

  const refHit = firstCastDamage(reference, 13, refStart.t, refStart.t + 1.5)[0];
  const localHit = firstCastDamage(local, 13, localStart.t, localStart.t + 1.5)[0];
  assert.ok(refHit && localHit);
  assert.equal(localHit.type, "magic");
  assert.equal(localHit.tgt, refHit.tgt);
  assert.ok(Math.abs((localHit.t - localStart.t) - (refHit.t - refStart.t)) <= local.dt);
});

test("Ashe's sample flurry emits three physical arrows for each empowered attack", () => {
  const refStart = firstCast(reference, "castStart", 10);
  const localStart = firstCast(local, "castStart", 10);
  assert.ok(refStart && localStart);

  const refStatus = reference.ev.find((event) =>
    event.k === "st" && event.src === 10 && event.name === "Feelin' Shot Shot Shot",
  );
  const localStatus = local.ev.find((event) =>
    event.k === "st" && event.src === 10 && event.name === "Feelin' Shot Shot Shot",
  );
  assert.ok(refStatus && localStatus);
  assert.ok(Math.abs((localStatus.t - localStart.t) - (refStatus.t - refStart.t)) <= local.dt);

  const firstArrowTime = Math.min(...local.ev
    .filter((event) => event.k === "dmg" && event.src === 10 && event.tag === "arrow")
    .map((event) => event.t));
  const firstArrows = local.ev.filter((event) =>
    event.k === "dmg" && event.src === 10 && event.tag === "arrow" && event.t === firstArrowTime,
  );
  assert.equal(firstArrows.length, 3);
  assert.equal(local.ev.filter((event) => event.k === "hit" && event.u === 10 && event.t === firstArrowTime).length, 1);
});

test("Gragas's sample Fan Clubbing heals on quarter-second ticks and adds attack magic damage", () => {
  const refStart = firstCast(reference, "castStart", 3);
  const localStart = firstCast(local, "castStart", 3);
  assert.ok(refStart && localStart);

  const refStatus = reference.ev.find((event) => event.k === "st" && event.src === 3 && event.name === "Fan Clubbing");
  const localStatus = local.ev.find((event) => event.k === "st" && event.src === 3 && event.name === "Fan Clubbing");
  assert.ok(refStatus && localStatus);
  assert.equal(localStatus.dur, 5);

  const refHeals = reference.ev.filter((event) =>
    event.k === "heal" && event.src === 3 && event.t < refStart.t + 1.1,
  );
  const localHeals = local.ev.filter((event) =>
    event.k === "heal" && event.src === 3 && event.t < localStart.t + 1.1,
  );
  assert.equal(refHeals.length, 4);
  assert.equal(localHeals.length, 4);
  assert.ok(localHeals.every((event) => event.v === 25));
  assert.ok(Math.abs((localHeals[0]!.t - localStart.t) - (refHeals[0]!.t - refStart.t)) <= local.dt);

  assert.ok(local.ev.some((event) =>
    event.k === "dmg" && event.src === 3 && event.type === "magic" && event.tag === "Fan Clubbing",
  ));
});
