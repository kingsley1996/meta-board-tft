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

// Frame tuple: 3 = max health, 11 = ability power, 12 = attack speed, 13 = armor, 14 = magic resist.
const HP = 3, AP = 11, AS = 12, ARMOR = 13, MR = 14;

const cases: Array<{ sample: number; stats: number[]; units: string[] }> = [
  // Frontman level 2 team health, Slayer level 2 member attack speed.
  { sample: 1, stats: [HP], units: ["Elise", "Kennen", "Olaf"] },
  { sample: 1, stats: [AS], units: ["Kayn", "Katarina"] },
  // Indie (unique) health goes to Seraphine only; Hyperpop health and attack speed go to its members.
  { sample: 2, stats: [HP], units: ["Seraphine", "Lulu", "Tristana", "Annie", "Ashe"] },
  { sample: 2, stats: [AS], units: ["Lulu", "Tristana"] },
  // Bodyguard armor/MR, Illbeats ability power, Jazz health.
  { sample: 3, stats: [HP, AP, ARMOR, MR], units: ["Amumu", "Braum", "K'Sante", "Bard", "Ekko", "Viego"] },
];

function frameAt(record: CombatRecord, t: number) {
  return record.frames.reduce((best, frame) => (Math.abs(frame.t - t) < Math.abs(best.t - t) ? frame : best));
}

function unitId(record: CombatRecord, name: string) {
  const entry = Object.entries(record.units).find(([, unit]) => unit.name === name && !unit.summon);
  assert.ok(entry, `unit ${name} missing from record`);
  return Number(entry[0]);
}

test("sample trait bonuses match the reference opening stats", () => {
  for (const { sample, stats, units } of cases) {
    const request = readSample<SimulateRequest>(`request-sample${sample}`);
    const reference = readSample<{ rec: CombatRecord }>(`response-sample${sample}`).rec;
    const local = simulateRequest(dataset, request).rec;
    const expected = frameAt(reference, 0.1);
    const actual = frameAt(local, 0.1);
    for (const name of units) {
      const id = unitId(reference, name);
      for (const stat of stats) {
        // The saved PBE reference predates the Heartsteel team bonuses. In
        // sample 1 Sett grants the blue team +75 Health before percentage HP.
        const heartsteelDelta = sample === 1 && stat === HP
          ? (name === "Elise" ? 86 : 75)
          : sample === 3 && (stat === ARMOR || stat === MR) && ["Amumu", "Braum", "K'Sante"].includes(name)
            ? 8
            : 0;
        assert.equal(
          actual.u[id]?.[stat],
          (expected.u[id]?.[stat] ?? 0) + heartsteelDelta,
          `sample ${sample} ${name} frame stat ${stat}`,
        );
      }
    }
  }
});
