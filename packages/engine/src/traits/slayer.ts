import { roundDamage } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";

// Slayer Omnivamp grows with missing Health up to +100% (base x (1 + missing HP ratio)).
// Sample heals are per damage event and rounded to 5.
// shortcut: scales the whole omnivamp stat, so a Slayer's item Omnivamp also scales; no sampled item case yet.
export function omnivampHeal(unit: UnitRuntime, healthDamage: number): number {
  const base = unit.stats.omnivamp ?? 0;
  if (base <= 0 || healthDamage <= 0) return 0;
  const missing = unit.stats.hp > 0 ? Math.max(0, 1 - unit.hp / unit.stats.hp) : 0;
  const scaled = unit.traits.includes("Slayer") ? base * (1 + missing) : base;
  return roundDamage(healthDamage * scaled);
}
