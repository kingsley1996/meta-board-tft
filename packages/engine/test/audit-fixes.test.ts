import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { simulateRequest } from "../src/contracts.ts";
import type { CombatRecord, SimulateRequest } from "../src/contracts.ts";
import { inBounds } from "../src/hex.ts";
import { evelynnBehavior } from "../src/champions/evelynn.ts";
import { taliyahBehavior } from "../src/champions/taliyah.ts";
import type { EngineDataset, UnitRuntime } from "../src/types.ts";
import { fixtureDataset, fixtureInput } from "./fixtures.ts";
import { readSample } from "./samples.ts";

const dataset = JSON.parse(
  readFileSync(new URL("../../shared/data/set19.dataset.json", import.meta.url), "utf8"),
) as EngineDataset;

function sampleRequest(n: number): SimulateRequest {
  return readSample<SimulateRequest>(`request-sample${n}`);
}

function sampleReference(n: number): CombatRecord {
  return readSample<{ rec: CombatRecord }>(`response-sample${n}`).rec;
}

function unitId(record: CombatRecord, name: string): number {
  const entry = Object.entries(record.units).find(([, unit]) => unit.name === name);
  assert.ok(entry, `${name} missing`);
  return Number(entry[0]);
}

test("Renata applies two Toxin stacks to the target and one to two nearby enemies", () => {
  const local = simulateRequest(dataset, sampleRequest(2)).rec;
  const id = unitId(local, "Renata Glasc");
  const ticks = new Map<string, number[]>();
  for (const event of local.ev) {
    if (event.k !== "dmg" || event.src !== id || event.tag !== "Toxin") continue;
    const key = event.t.toFixed(4);
    ticks.set(key, [...(ticks.get(key) ?? []), event.tgt ?? 0]);
  }
  const first = [...ticks.values()][0] ?? [];
  assert.equal(first.length, 4, "two target stacks + two nearby targets");
  const counts = new Map<number, number>();
  for (const target of first) counts.set(target, (counts.get(target) ?? 0) + 1);
  assert.equal(Math.max(...counts.values()), 2);
  assert.equal(counts.size, 3);
});

test("Malzahar's pulse and Dr. Mundo's Big Business tick for their per-tick amount", () => {
  const malzahar = simulateRequest(dataset, sampleRequest(3)).rec;
  const malId = unitId(malzahar, "Malzahar");
  const pulses = malzahar.ev.filter((e) => e.k === "dmg" && e.src === malId && e.tag === "pulse");
  assert.ok(pulses.length >= 4);
  assert.ok(pulses.slice(0, 4).every((e) => (e.v ?? 0) >= 30), "pulse could not be a total-spread DoT");

  const mundo = simulateRequest(dataset, sampleRequest(5)).rec;
  const mundoId = unitId(mundo, "Dr. Mundo");
  const ticks = mundo.ev.filter((e) => e.k === "dmg" && e.src === mundoId && e.tag === "Big Business");
  assert.ok(ticks.length >= 3);
  assert.ok(ticks.slice(0, 3).every((e) => (e.v ?? 0) >= 10));
});

test("adjacentEnemies excludes the center target unless includeCenter is set", () => {
  function cast(includeCenter: boolean) {
    const data = structuredClone(fixtureDataset);
    const champion = data.champions.duelist!;
    champion.stats.initialMana = 100;
    champion.stats.mana = 100;
    champion.ability.effects = [{
      kind: "damage",
      amount: [200, 200, 200],
      damageType: "magic",
      targets: "adjacentEnemies",
      radius: 1,
      center: "target",
      ...(includeCenter ? { includeCenter: true } : {}),
    }];
    const input = fixtureInput({
      setup: [
        { id: "caster", championId: "duelist", team: 0, position: { col: 3, row: 7 }, star: 1 },
        { id: "target", championId: "duelist", team: 1, position: { col: 3, row: 4 }, star: 1 },
        { id: "neighbor", championId: "duelist", team: 1, position: { col: 2, row: 4 }, star: 1 },
      ],
      options: { ...fixtureInput().options, maxTime: 1 },
    });
    const record = simulateRequest(data, {
      setup: input.setup.map((unit) => ({
        name: Object.values(data.champions).find((c) => c.id === unit.championId)!.name,
        team: unit.team,
        col: unit.position.col,
        row: unit.position.row,
        ...(unit.star === undefined ? {} : { star: unit.star }),
      })),
      opts: { seed: 1, traits: false, level: 3 },
    }).rec;
    const casterId = unitId(record, "Duelist");
    const targets = record.ev
      .filter((e) => e.k === "dmg" && e.src === casterId && e.ab)
      .map((e) => e.tgt ?? 0);
    return new Set(targets);
  }
  const withoutCenter = cast(false);
  assert.equal(withoutCenter.size, 1);
  const withCenter = cast(true);
  assert.equal(withCenter.size, 2);
});

test("summons spawn on free adjacent hexes instead of on the source tile", () => {
  const local = simulateRequest(dataset, sampleRequest(7)).rec;
  const reference = sampleReference(7);
  for (const id of ["5", "6"]) {
    const round = (values: (number | null | undefined)[]) => values.map((v) => Math.round((v ?? 0) * 100) / 100);
    assert.deepEqual(round(local.frames[0]!.u[id]!.slice(0, 2)), round(reference.frames[0]!.u[id]!.slice(0, 2)));
  }
});

test("Twisted Fate's card attacks splash on other enemies, never on himself", () => {
  const local = simulateRequest(dataset, {
    setup: [
      { name: "Twisted Fate", team: 0, col: 3, row: 7, star: 3 },
      { name: "Braum", team: 1, col: 3, row: 4, star: 3 },
      { name: "Amumu", team: 1, col: 2, row: 4, star: 3 },
    ],
    opts: { seed: 1, traits: false, level: 3 },
  }).rec;
  const tf = unitId(local, "Twisted Fate");
  const cards = local.ev.filter((e) => e.k === "dmg" && e.src === tf && e.tag === "card");
  const splash = local.ev.filter((e) => e.k === "dmg" && e.src === tf && e.tag === "card splash");
  assert.ok(cards.length > 0);
  assert.ok(cards.every((e) => e.tgt !== tf && e.ab === true));
  assert.ok(splash.length > 0);
  assert.ok(splash.every((e) => e.tgt !== tf));
});

test("Taliyah's wave uses a real stun effect", () => {
  const unit = { championState: { taliyahCasts: 2 } } as unknown as UnitRuntime;
  const effects = taliyahBehavior.abilityEffectsForCast!(unit);
  assert.ok(effects.some((effect) => effect.kind === "stun"));
});

test("Evelynn never teleports off the board", () => {
  const unit = { championState: {}, position: { col: 0, row: 0 } } as unknown as UnitRuntime;
  const target = { position: { col: 0, row: 1 } } as unknown as UnitRuntime;
  evelynnBehavior.onFirstTargetAcquired!(unit, target, () => {});
  assert.ok(inBounds(unit.position.col, unit.position.row));
});
