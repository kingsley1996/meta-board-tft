import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord, SimulateRequest } from "../src/contracts.ts";
import type { ReferenceUnitFrameTuple } from "../src/contracts.ts";
import type { EngineDataset } from "../src/types.ts";
import { readSample } from "./samples.ts";

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;

const dataset = readJson<EngineDataset>("../../shared/data/set19.dataset.json");

function runSample(champion: string) {
  const request = readSample<SimulateRequest>(`request-champion-${champion}-active`);
  const reference = readSample<{ rec: CombatRecord }>(`response-champion-${champion}-active`).rec;
  const local = simulateRequest(dataset, request).rec;
  return { reference, local };
}

function castTime(record: CombatRecord, kind: "castStart" | "cast", unit = 1): number | undefined {
  return record.ev.find((event) => event.k === kind && (event.u === unit || event.src === unit))?.t;
}

function unitFrameAt(record: CombatRecord, unit: string, time: number): ReferenceUnitFrameTuple | null | undefined {
  return record.frames.find((frame) => frame.t >= time - 1e-9)?.u[unit];
}

test("Aphelios chakrams, bolt, and timed attack-speed buff match the sample", () => {
  const { local } = runSample("aphelios");
  const basicAttacks = local.ev.filter((event) => event.k === "dmg" && event.src === 1 && event.atk);
  const bolt = local.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "bolt");
  const buff = local.ev.find((event) => event.k === "st" && event.name === "BANG BANG");

  assert.equal(basicAttacks[4]?.v, 70);
  assert.ok(Math.abs((castTime(local, "castStart") ?? 0) - 17.366666666666667) <= local.dt);
  assert.equal(bolt?.v, 355);
  assert.ok(Math.abs((bolt?.t ?? 0) - ((castTime(local, "castStart") ?? 0) + 1.0666666666666667)) <= local.dt);
  assert.equal(buff?.t, local.ev.find((event) => event.k === "cast" && event.u === 1)?.t);
  assert.equal(buff?.dur, 4);
  assert.ok(Math.abs((unitFrameAt(local, "1", (buff?.t ?? 0) + 0.1)?.[12] ?? 0) - 1.4) <= 1e-9);
  assert.equal(unitFrameAt(local, "1", (buff?.t ?? 0) + 4.1)?.[12], 0.8);
});

test("Sona's passive mana pulses and active wave match the sample", () => {
  const { reference, local } = runSample("sona");
  const passiveHits = local.ev.filter((event) => event.k === "dmg" && event.src === 1 && event.tag === "passive");
  const wave = local.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tag === "sonic wave");
  const stun = local.ev.find((event) => event.k === "st" && event.name === "Stun" && event.src === 1);

  assert.equal(local.ev.filter((event) => event.k === "attack" && (event.u === 1 || event.src === 1)).length, 0);
  assert.deepEqual(passiveHits.slice(0, 8).map((event) => [event.t, event.v]), [
    [3, 115], [6, 115], [9, 115], [12, 115], [15, 115], [18, 115], [21, 115], [24, 115],
  ]);
  assert.ok(Math.abs((castTime(local, "castStart") ?? 0) - (castTime(reference, "castStart") ?? 0)) <= 1e-9);
  assert.ok(Math.abs((castTime(local, "cast") ?? 0) - (castTime(reference, "cast") ?? 0)) <= 1e-9);
  assert.equal(wave?.v, 1720);
  assert.ok(Math.abs((wave?.t ?? 0) - 24.266666666666666) <= 1e-9);
  assert.equal(stun?.dur, 2);
  assert.equal(local.ev.some((event) => event.k === "st" && event.tgt === 1 && event.name === "Stun"), false);
});

test("Teemo's Viral ticks and mushroom resolve on the sampled target", () => {
  const { reference, local } = runSample("teemo");
  const viralHits = local.ev.filter((event) => event.k === "dmg" && event.src === 1 && event.tag === "Viral");
  const mushroom = local.ev.find((event) => event.k === "dmg" && event.src === 1 && event.tgt === 2 && event.v === 455);
  const localViralStatus = local.ev.find((event) => event.k === "st" && event.name === "Viral");
  const referenceViralStatus = reference.ev.find((event) => event.k === "st" && event.name === "Viral");

  assert.ok(Math.abs((castTime(local, "castStart") ?? 0) - (castTime(reference, "castStart") ?? 0)) <= 1e-9);
  assert.ok(Math.abs((castTime(local, "cast") ?? 0) - (castTime(reference, "cast") ?? 0)) <= 1e-9);
  assert.equal(viralHits[0]?.v, 5);
  assert.ok(Math.abs((viralHits[0]?.t ?? 0) - (reference.ev.find((event) => event.k === "dmg" && event.tag === "Viral")?.t ?? 0)) <= local.dt + 1e-9);
  assert.ok(viralHits.slice(0, 5).every((event, index, events) => index === 0 || Math.abs(event.t - events[index - 1]!.t - 0.5) <= 1e-9));
  assert.equal(localViralStatus?.dur, 15);
  assert.equal(local.ev.filter((event) => event.k === "st" && event.name === "Viral").length, 1);
  assert.ok(Math.abs((localViralStatus?.t ?? 0) - (referenceViralStatus?.t ?? 0)) <= local.dt + 1e-9);
  assert.ok(Math.abs((mushroom?.t ?? 0) - 15.9) <= 1e-9);
  assert.equal(local.ev.some((event) => event.k === "dmg" && event.src === 1 && event.tgt === 1), false);
});

test("Zeri fires six non-critting armor-penetrating lasers at the sampled impact time", () => {
  const { reference, local } = runSample("zeri");
  const lasers = local.ev.filter((event) => event.k === "dmg" && event.src === 1 && event.tag === "laser");
  const referenceLasers = reference.ev.filter((event) => event.k === "dmg" && event.src === 1 && event.tag === "laser");
  const referenceLock = reference.ev.find((event) => event.k === "st" && event.name === "Zeri: tâm laser");
  const localLock = local.ev.find((event) => event.k === "st" && event.name === "Zeri: tâm laser");
  const referenceNextAttack = reference.ev.find((event) =>
    event.k === "attack" && event.u === 2 && event.t > (referenceLock?.t ?? Number.POSITIVE_INFINITY),
  );
  const localNextAttack = local.ev.find((event) =>
    event.k === "attack" && event.u === 2 && event.t > (localLock?.t ?? Number.POSITIVE_INFINITY),
  );

  assert.ok(Math.abs((castTime(local, "castStart") ?? 0) - (castTime(reference, "castStart") ?? 0)) <= 1e-9);
  assert.ok(Math.abs((castTime(local, "cast") ?? 0) - (castTime(reference, "cast") ?? 0)) <= 1e-9);
  assert.equal(lasers.length, 6);
  assert.ok(lasers.every((event) => event.tgt === 2 && event.v === 170 && !event.crit && Math.abs(event.t - 23.3) <= 1e-9));
  assert.deepEqual(
    local.ev.filter((event) => event.k === "st" && event.name !== undefined && ["Lasers After Midnight", "Zeri: tâm laser", "Zeri pen"].includes(event.name))
      .map((event) => event.name),
    ["Lasers After Midnight", "Zeri: tâm laser", "Zeri pen"],
  );
  assert.ok(referenceLock && localLock);
  assert.equal(localLock.dur, 2.5);
  assert.equal(unitFrameAt(local, "2", localLock.t + 1)?.[8], 0);
  assert.equal(unitFrameAt(local, "2", localLock.t + 1)?.[9], null);
  assert.ok(referenceNextAttack && localNextAttack);
  assert.ok(Math.abs(localNextAttack.t - referenceNextAttack.t) <= local.dt);
  assert.equal(referenceLasers.length, lasers.length);
});
