import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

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
    if (unit.championState.ekkoLastDamageTime === undefined) return;
    if (now - unit.championState.ekkoLastDamageTime > 4) {
      unit.championState.ekkoRewindDamage = 0;
      unit.championState.ekkoLastDamageTime = 0;
      return;
    }
    // Passive rewind: heal 30% of accumulated damage over 4 seconds.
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
    if (unit.championState.ekkoLastDamageTime === undefined) unit.championState.ekkoLastDamageTime = now;
    unit.championState.ekkoRewindDamage += damage * 0.3;
    unit.championState.ekkoLastDamageTime = now;
  },
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const now = unit.championState.ekkoCurrentTime ?? 0;
    const lastDamageTime = unit.championState.ekkoLastDamageTime ?? 0;
    const rewindDamage = unit.championState.ekkoLastDamageTime !== undefined && now - lastDamageTime <= 4
      ? (unit.championState.ekkoRewindDamage ?? 0)
      : 0;
    unit.championState.ekkoRewindDamage = 0;
    unit.championState.ekkoLastDamageTime = 0;
    const flatHeal = abilityValue(unit, "HealthCalc1", [125, 150, 200]);
    return [
      {
        kind: "heal",
        amount: Math.round(rewindDamage + flatHeal),
        targets: "self",
        delay: 0.13333333333333333,
        effectTag: "ekko-rewind",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [230, 345, 675]),
        damageType: "magic",
        targets: "current",
      },
    ];
  },
};
