import assert from "node:assert/strict";
import test from "node:test";
import { omnivampHeal } from "../src/traits/slayer.ts";
import type { UnitRuntime } from "../src/types.ts";

function unit(overrides: Partial<UnitRuntime> & { hp: number; maxHp: number; traits: string[]; omnivamp?: number }) {
  const { maxHp, ...rest } = overrides;
  return {
    ...rest,
    stats: { hp: maxHp, omnivamp: overrides.omnivamp },
  } as unknown as UnitRuntime;
}

test("omnivamp heal applies the base stat and rounds to 5", () => {
  assert.equal(omnivampHeal(unit({ hp: 1000, maxHp: 1000, traits: [], omnivamp: 0.1 }), 105), 10);
  assert.equal(omnivampHeal(unit({ hp: 1000, maxHp: 1000, traits: [], omnivamp: 0 }), 200), 0);
});

test("Slayer omnivamp scales with missing health up to +100%", () => {
  const full = unit({ hp: 1000, maxHp: 1000, traits: ["Slayer"], omnivamp: 0.08 });
  const half = unit({ hp: 500, maxHp: 1000, traits: ["Slayer"], omnivamp: 0.08 });
  const low = unit({ hp: 100, maxHp: 1000, traits: ["Slayer"], omnivamp: 0.08 });
  // base 8% × (1 + missing): full 8% → 16 (rounds 15), half 12% → 24 (25), low 15.2% → 30.4 (30).
  assert.equal(omnivampHeal(full, 200), 15);
  assert.equal(omnivampHeal(half, 200), 25);
  assert.equal(omnivampHeal(low, 200), 30);
});
