import type { TraitHook } from "./registry.ts";

// Pentakill executes the first few enemies that drop below 10% Health.
export const pentakillHook: TraitHook = {
  postDamage(source, target, _healthDamage, _tag, ctx) {
    if (target.team === source.team || target.deadAt !== null || target.hp <= 0) return;
    if (target.championState["pentakill:executing"]) return;
    const threshold = Number(ctx.mechanics?.threshold ?? 0.1);
    if (target.hp > target.stats.hp * threshold) return;
    const limits = ctx.mechanics?.executions as number[] | undefined;
    const limit = limits?.[ctx.tier] ?? 2;
    const key = `trait:pentakill:executed:${source.team}`;
    const executed = ctx.state.get(key) ?? 0;
    if (executed >= limit) return;
    ctx.state.set(key, executed + 1);
    target.championState["pentakill:executing"] = 1;
    const amount = target.hp + target.shield + (target.shields ?? []).reduce((total, shield) => total + shield.remaining, 0);
    ctx.damage?.(source, target, amount, "true", "Pentakill");
  },
};
