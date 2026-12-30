import { distance } from "../hex.ts";
import { isTargetable } from "../systems/targeting.ts";
import type { UnitRuntime } from "../types.ts";

export interface TrickshotProc {
  target: UnitRuntime;
  amount: number;
  hit: ReadonlySet<string>;
}

export function resolveTrickshotProc(
  source: UnitRuntime,
  target: UnitRuntime,
  units: readonly UnitRuntime[],
  tier: number,
  damage: number,
  bounce: number,
  hit: ReadonlySet<string>,
): TrickshotProc | null {
  if (!source.traits.includes("Trickshot") || tier < 0 || bounce >= Math.max(1, tier)) return null;
  const next = units
    .filter((unit) => unit.team !== source.team && isTargetable(unit) && !hit.has(unit.id))
    .sort((a, b) => distance(target.position, a.position) - distance(target.position, b.position) || a.id.localeCompare(b.id))[0];
  if (!next) return null;
  const nextHit = new Set(hit);
  nextHit.add(next.id);
  return {
    target: next,
    amount: Math.round(damage * 0.35 / 5) * 5,
    hit: nextHit,
  };
}
