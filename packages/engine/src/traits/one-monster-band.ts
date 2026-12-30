import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// One Monster Band — Baron Nashor is unstoppable; after his first cast he
// steals AD/AP/Attack Speed/Crit Chance from all enemies.
export const oneMonsterBandHook: TraitHook = {
  combatStartEffects(_mechanics, _tier, ctx) {
    const baron = ctx.units.find((unit) => unit.team === ctx.team && unit.traits.includes("One Monster Band"));
    if (!baron) return [];
    return [{
      kind: "status",
      target: baron,
      duration: 999,
      effectType: "unstoppable",
      value: 1,
    }];
  },

  onCast(caster, mechanics, _tier, ctx) {
    if (!caster.traits.includes("One Monster Band")) return;
    const key = `one-monster-band:${ctx.team}:stolen`;
    if (ctx.state.get(key)) return;
    const percents = (mechanics.stealByStar as number[] | undefined) ?? [0.05, 0.3, 0.3];
    const percent = percents[caster.star - 1] ?? percents[0]!;
    ctx.state.set(key, 1);
    for (const enemy of ctx.units) {
      if (enemy.team === caster.team || !isAlive(enemy)) continue;
      const stolenDamage = enemy.stats.damage * percent;
      const stolenAp = enemy.stats.abilityPower * percent;
      const stolenAs = enemy.stats.attackSpeed * percent;
      const stolenCrit = enemy.stats.critChance * percent;
      enemy.stats.damage -= stolenDamage;
      enemy.stats.abilityPower -= stolenAp;
      enemy.stats.attackSpeed -= stolenAs;
      enemy.stats.critChance -= stolenCrit;
      caster.stats.damage += stolenDamage;
      caster.stats.abilityPower += stolenAp;
      caster.stats.attackSpeed += stolenAs;
      caster.stats.critChance += stolenCrit;
    }
  },
};
