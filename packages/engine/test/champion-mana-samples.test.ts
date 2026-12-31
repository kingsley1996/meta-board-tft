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

// Saved frames show a 7-mana attack jump plus +1 mana every 0.5 s for these casters.
const sevenMana = [
  "DA_Zoe19",
  "DA_Lucian19",
  "DA_Lux19",
  "DA_Ezreal19",
  "DA_Karthus19",
  "DA_Lulu19",
  "DA_RenataGlasc19",
  "DA_Tristana19",
  "DA_Senna19",
  "DA_Syndra19",
  "DA_19_Ahri",
  "DA_Alune19",
  "DA_Malzahar19",
  "DA_Draven19",
  "DA_Seraphine19_Indie",
];
const tenMana = ["DA_Ashe19", "DA_Akali_TrueDamage19", "DA_Kennen19", "DA_Qiyana19"];
// No mana is gained after damage for these sampled units.
const noDamageMana = ["DA_Ashe19", "DA_Akali_TrueDamage19", "DA_Kennen19", "DA_Qiyana19", "DA_Olaf19"];

test("sampled champions keep the reference mana policy", () => {
  for (const id of sevenMana) {
    assert.equal(dataset.champions[id]?.attackMana, 7, `${id} attack mana`);
    assert.equal(dataset.champions[id]?.manaRegenOverride, 2, `${id} mana regen`);
  }
  for (const id of tenMana) assert.equal(dataset.champions[id]?.attackMana, 10, `${id} attack mana`);
  for (const id of noDamageMana) assert.equal(dataset.champions[id]?.damageTakenManaRate, 0, `${id} damage mana`);
});

const MANA = 4;

function frameAt(record: CombatRecord, t: number) {
  return record.frames.reduce((best, frame) => (Math.abs(frame.t - t) < Math.abs(best.t - t) ? frame : best));
}

test("role defaults and sampled regen match the reference mana cadence", () => {
  assert.equal(dataset.champions.DA_KSante19?.attackMana, 5);
  assert.equal(dataset.champions.DA_Swain19?.attackMana, 5);
  assert.equal(dataset.champions.DA_Xayah19?.attackMana, 7);
  assert.equal(dataset.champions.DA_Xayah19?.manaRegenOverride, 2);
  assert.equal(dataset.champions.DA_Teemo19?.attackMana, 7);
  assert.equal(dataset.champions.DA_Teemo19?.manaRegenOverride, 2);

  const swainZone = dataset.champions.DA_Swain19?.ability.effects.find(
    (effect) => effect.kind === "zone" && effect.effectTag === "Demon Form",
  );
  assert.equal(swainZone?.tickInterval, 0.5);
});

test("Zoe's sampled mana cadence matches the reference frames", () => {
  const request = readSample<SimulateRequest>("request-sample1");
  const reference = readSample<{ rec: CombatRecord }>("response-sample1").rec;
  const local = simulateRequest(dataset, request).rec;
  const id = Number(Object.entries(reference.units).find(([, unit]) => unit.name === "Zoe" && !unit.summon)?.[0]);
  assert.ok(id, "Zoe missing from sample 1");
  // 0.35 s: one attack landed, 15 + 7 mana. 1.55 s: two 0.5 s regen ticks.
  for (const t of [0.35, 1.55]) {
    const expected = frameAt(reference, t).u[id]?.[MANA] ?? 0;
    const actual = frameAt(local, t).u[id]?.[MANA] ?? 0;
    assert.ok(Math.abs(actual - expected) <= 1, `Zoe mana at ${t}s: ${actual} vs ${expected}`);
  }
});
