import type { TraitHook } from "./registry.ts";

const STAR_HP = [1, 1.8, 3.24] as const;

// If the strongest Alistar starts combat with over the bonus Health threshold,
// he gains 15% Durability.
export const countryHook: TraitHook = {
  damageReduction(unit, mechanics, _tier, ctx) {
    if (!unit.traits.includes("Country") || unit.championId !== "DA_Alistar19") return 0;
    const roster = ctx.units.filter((candidate) => candidate.team === unit.team && candidate.championId === "DA_Alistar19");
    const strongest = roster.sort((a, b) => b.stats.hp - a.stats.hp || a.id.localeCompare(b.id))[0];
    if (!strongest || strongest.id !== unit.id) return 0;
    const baseHp = (ctx.dataset.champions[unit.championId]?.stats.hp ?? 0) * (STAR_HP[unit.star - 1] ?? 1);
    const bonusHp = unit.stats.hp - baseHp;
    const threshold = Number(mechanics.bonusHealthThreshold ?? 450);
    return bonusHp > threshold ? Number(mechanics.durability ?? 0.15) : 0;
  },
};
