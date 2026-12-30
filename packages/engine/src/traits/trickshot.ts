import { distance } from "../hex.ts";
import { roundDamage } from "../systems/damage.ts";
import { isTargetable } from "../systems/targeting.ts";
import type { EngineDataset, UnitRuntime } from "../types.ts";

export interface TrickshotProc {
  target: UnitRuntime;
  amount: number;
  hit: ReadonlySet<string>;
}

export function resolveTrickshotProc(
  source: UnitRuntime,
  target: UnitRuntime,
  units: readonly UnitRuntime[],
  dataset: EngineDataset,
  tier: number,
  damage: number,
  bounce: number,
  hit: ReadonlySet<string>,
): TrickshotProc | null {
  if (!source.traits.includes("Trickshot") || tier < 0) return null;
  const mechanics = dataset.traits.Trickshot?.mechanics;
  const ricochets = mechanics?.ricochets as number[] | undefined;
  const percentages = mechanics?.damagePercent as number[] | undefined;
  const maxBounces = ricochets?.[tier] ?? 0;
  if (bounce >= maxBounces) return null;
  const next = units
    .filter((unit) => unit.team !== source.team && isTargetable(unit) && !hit.has(unit.id))
    .sort((a, b) => distance(target.position, a.position) - distance(target.position, b.position) || a.id.localeCompare(b.id))[0];
  if (!next) return null;
  const percent = percentages?.[tier] ?? 0.22;
  const nextHit = new Set(hit);
  nextHit.add(next.id);
  return {
    target: next,
    amount: roundDamage(damage * percent, 5),
    hit: nextHit,
  };
}
