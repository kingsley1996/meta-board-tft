import { activeTraitTier } from "../systems/traits.ts";
import { isAlive } from "../systems/targeting.ts";
import { roundDamage } from "../systems/damage.ts";
import type { EngineDataset, Team, UnitRuntime } from "../types.ts";
import type { TraitHook } from "./registry.ts";

export interface DiscoHeal {
  source: UnitRuntime;
  target: UnitRuntime;
  amount: number;
}

export function discoHeals(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  roundTo: number,
): DiscoHeal[] {
  if (activeTraitTier(dataset, units, team, "Disco") < 0) return [];
  const source = units.find((unit) => unit.team === team && unit.traits.includes("Disco"));
  if (!source) return [];

  return units
    .filter((unit) => unit.team === team && isAlive(unit) && unit.hp < unit.stats.hp)
    .map((target) => ({
      source,
      target,
      amount: roundDamage(target.stats.hp * 0.008, roundTo),
    }));
}

export const DISCO_FEVER_CASTS = 6;
export const DISCO_FEVER_ATTACK_SPEED_BONUS = 1.25;

export const discoHook: TraitHook = {
  onCast(_caster, mechanics, _tier, ctx) {
    const castsKey = `disco:casts:${ctx.team}`;
    const feverKey = `disco:fever:${ctx.team}`;
    const casts = (ctx.state.get(castsKey) ?? 0) + 1;
    ctx.state.set(castsKey, casts);
    if (ctx.state.get(feverKey)) return;
    const needed = Number(mechanics.castsToFever ?? DISCO_FEVER_CASTS);
    if (casts < needed) return;
    ctx.state.set(feverKey, 1);
    const bonus = Number(mechanics.attackSpeedBonus ?? DISCO_FEVER_ATTACK_SPEED_BONUS);
    for (const unit of ctx.units) {
      if (unit.team === ctx.team && isAlive(unit)) unit.stats.attackSpeed *= 1 + bonus;
    }
  },
};
