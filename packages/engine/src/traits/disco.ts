import { activeTraitTier } from "../systems/traits.ts";
import { isAlive } from "../systems/targeting.ts";
import { roundDamage } from "../systems/damage.ts";
import type { EngineDataset, Team, UnitRuntime } from "../types.ts";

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
