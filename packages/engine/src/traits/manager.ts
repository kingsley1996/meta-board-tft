import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import type { UnitRuntime } from "../types.ts";
import type { TraitHook } from "./registry.ts";

function spotlightUnit(ctx: { units: readonly UnitRuntime[]; team: 0 | 1 }): UnitRuntime | undefined {
  const rows = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
  if (!rows.length) return undefined;
  const center = { col: 3, row: ctx.team === 0 ? 4 : 3 };
  return rows
    .sort((a, b) => distance(a.position, center) - distance(b.position, center) || a.id.localeCompare(b.id))[0];
}

// Manager: the ally in the spotlight hex gains 6% AD/AP and, at 3 Managers,
// 8 Mana every 5 seconds.
export const managerHook: TraitHook = {
  statModifiers(mechanics, _tier, ctx) {
    const target = spotlightUnit(ctx);
    if (!target) return [];
    const adap = Number(mechanics.adap ?? 0.06);
    return [{
      unit: target,
      modifier: { percent: { damage: adap, abilityPower: adap } },
    }];
  },

  onUpdate(_unit, mechanics, tier, ctx) {
    if (tier < 1) return;
    const interval = Number(mechanics.interval ?? 5);
    const key = `trait:manager:${ctx.team}:next`;
    let next = ctx.state.get(key) ?? interval;
    const target = spotlightUnit(ctx);
    if (!target) return;
    while (next <= ctx.time + 1e-9) {
      ctx.addMana?.(target, Number(mechanics.mana ?? 8));
      next += interval;
    }
    ctx.state.set(key, next);
  },
};
