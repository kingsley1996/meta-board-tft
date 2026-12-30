import type { UnitRuntime } from "../types.ts";
import type { TraitHook } from "./registry.ts";

// Slayer Omnivamp grows with missing Health up to +100% (base x (1 + missing HP ratio)).
// Sample heals are per damage event and rounded to 5.
// shortcut: scales the whole omnivamp stat, so a Slayer's item Omnivamp also scales; no sampled item case yet.
export function omnivampHeal(unit: UnitRuntime, healthDamage: number): number {
  const base = unit.stats.omnivamp ?? 0;
  if (base <= 0 || healthDamage <= 0) return 0;
  const missing = unit.stats.hp > 0 ? Math.max(0, 1 - unit.hp / unit.stats.hp) : 0;
  const scaled = unit.traits.includes("Slayer") ? base * (1 + missing) : base;
  return Math.round(healthDamage * scaled / 5) * 5;
}

// Slayer Attack Speed also ramps up to +100% with missing Health.
export const slayerHook: TraitHook = {
  onUpdate(unit, mechanics, tier) {
    if (!unit.traits.includes("Slayer")) return;
    const tiers = mechanics.attackSpeedTiers as number[] | undefined;
    const baseBonus = tiers?.[tier] ?? 0;
    if (baseBonus <= 0) return;
    const missing = unit.stats.hp > 0 ? Math.max(0, Math.min(1, 1 - unit.hp / unit.stats.hp)) : 0;
    const target = (unit.baseAttackSpeed / (1 + baseBonus)) * baseBonus * missing;
    const applied = unit.championState["slayer:asExtra"] ?? 0;
    if (Math.abs(target - applied) < 1e-9) return;
    unit.stats.attackSpeed += target - applied;
    unit.championState["slayer:asExtra"] = target;
  },
};
