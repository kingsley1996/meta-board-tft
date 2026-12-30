import type { TraitHook } from "./registry.ts";

export const SWIFTSTRIKER_STACK_INTERVAL = 2;
export const SWIFTSTRIKER_MAX_STACKS = 5;

export const swiftstrikerHook: TraitHook = {
  onUpdate(unit, mechanics, tier, ctx) {
    if (!unit.traits.includes("Swiftstriker") || ctx.time <= 0) return;
    const perStack = (mechanics.tiers as number[] | undefined)?.[tier] ?? 0;
    if (perStack <= 0) return;
    const key = "swiftstriker:stacks";
    const nextKey = "swiftstriker:next";
    let stacks = unit.championState[key] ?? 0;
    let next = unit.championState[nextKey] ?? SWIFTSTRIKER_STACK_INTERVAL;
    while (stacks < SWIFTSTRIKER_MAX_STACKS && next <= ctx.time + 1e-9) {
      unit.stats.attackSpeed += unit.baseAttackSpeed * perStack;
      stacks += 1;
      next += SWIFTSTRIKER_STACK_INTERVAL;
    }
    unit.championState[key] = stacks;
    unit.championState[nextKey] = next;
  },
};
