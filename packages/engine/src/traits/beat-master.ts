import { roundDamage } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";

export const BEAT_MASTER_HEAL_INTERVAL = 0.25;
export const BEAT_MASTER_HEAL_TICKS = 6;

export function beatMasterHealPerTick(unit: UnitRuntime, roundTo: number): number {
  return roundDamage(unit.stats.hp / BEAT_MASTER_HEAL_TICKS, roundTo);
}
