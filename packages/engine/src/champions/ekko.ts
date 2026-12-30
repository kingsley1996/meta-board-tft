import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";
import type { UnitRuntime } from "../types.ts";

function getEngine(unit: UnitRuntime): CombatEngine | null {
  return (unit as any).engineRef ?? null;
}

interface CombatEngine {
  heal(source: UnitRuntime, target: UnitRuntime, amount: number, tag?: string): void;
}

export const ekkoBehavior: ChampionBehavior = {
  onUpdate(unit, now) {
    const engine = getEngine(unit);
    if (!engine) return;
    unit.championState.ekkoCurrentTime = now;
    if (!unit.championState.ekkoRewindDamage) return;
    if (!unit.championState.ekkoLastDamageTime) return;
    if (now - unit.championState.ekkoLastDamageTime > 4) {
      unit.championState.ekkoRewindDamage = 0;
      unit.championState.ekkoLastDamageTime = 0;
      return;
    }
    // Passive rewind: heal 30% of accumulated damage over 4 seconds
    // Tick every 0.5s (every 15 ticks at 30Hz) to match reference heal event count
    const tickInterval = 0.5;
    const lastHealTick = unit.championState.ekkoLastHealTick ?? 0;
    if (now - lastHealTick >= tickInterval) {
      const healPerTick = (unit.championState.ekkoRewindDamage / 4) * tickInterval;
      if (healPerTick > 0) {
        engine.heal(unit, unit, healPerTick, "ekko-rewind-passive");
        unit.championState.ekkoRewindDamage -= healPerTick;
        unit.championState.ekkoLastHealTick = now;
      }
    }
  },
  onDamageTaken(unit, _source, damage, _isAbility) {
    const now = unit.championState.ekkoCurrentTime ?? 0;
    if (!unit.championState.ekkoRewindDamage) unit.championState.ekkoRewindDamage = 0;
    if (!unit.championState.ekkoLastDamageTime) unit.championState.ekkoLastDamageTime = 0;
    unit.championState.ekkoRewindDamage += damage * 0.3;
    unit.championState.ekkoLastDamageTime = now;
  },
  abilityEffectsForCast(unit) {
    const now = unit.championState.ekkoCurrentTime ?? 0;
    const rewindDamage = unit.championState.ekkoRewindDamage ?? 0;
    const lastDamageTime = unit.championState.ekkoLastDamageTime ?? 0;
    if (rewindDamage <= 0 || now - lastDamageTime > 4) {
      return [];
    }
    const flatHeal = abilityValue(unit, "HealthCalc1", [125, 150, 200]);
    const totalHeal = Math.round(rewindDamage + flatHeal);
    unit.championState.ekkoRewindDamage = 0;
    unit.championState.ekkoLastDamageTime = 0;
    return [
      {
        kind: "heal",
        amount: totalHeal,
        targets: "self",
        effectTag: "ekko-rewind",
      },
    ];
  },
};