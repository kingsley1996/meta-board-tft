import type { TraitHook } from "./registry.ts";

function markInspiration(unit: { championState: Record<string, number>; stats: { damage: number; abilityPower: number } }, mechanics: Record<string, unknown>, tier: number, keyPrefix: string): void {
  if (unit.championState[`${keyPrefix}:inspired`]) return;
  const instances = (mechanics.instances as number[] | undefined)?.[tier] ?? 8;
  const count = (unit.championState[`${keyPrefix}:count`] ?? 0) + 1;
  unit.championState[`${keyPrefix}:count`] = count;
  if (count < instances) return;
  const adap = (mechanics.adapByTier as number[] | undefined)?.[tier] ?? 0.12;
  unit.championState[`${keyPrefix}:inspired`] = 1;
  unit.stats.damage = Math.round(unit.stats.damage * (1 + adap));
  unit.stats.abilityPower = Math.round(unit.stats.abilityPower * (1 + adap));
}

// Collab champions become inspired after dealing or taking 8 damage
// instances, gaining AD/AP for the rest of combat.
export const collabHook: TraitHook = {
  postDamage(source, _target, healthDamage, tag, ctx) {
    if (tag === "passive" || healthDamage <= 0 || !source.traits.includes("Collab") || !ctx.mechanics) return;
    markInspiration(source, ctx.mechanics as Record<string, unknown>, ctx.tier, `collab:${ctx.team}`);
  },
  postDamageTaken(target, _source, healthDamage, tag, ctx) {
    if (tag === "passive" || healthDamage <= 0 || !target.traits.includes("Collab") || !ctx.mechanics) return;
    markInspiration(target, ctx.mechanics as Record<string, unknown>, ctx.tier, `collab:${ctx.team}`);
  },
};
