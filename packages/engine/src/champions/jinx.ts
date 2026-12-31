import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

interface EngineRef {
  dataset?: { champions?: Record<string, { stats?: { attackSpeed?: number } }> };
}

// Jinx — fires BaseMissiles plus one extra missile per BonusASPerBonusMissile
// of bonus Attack Speed at the three nearest enemies.
export const jinxBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const ref = (unit as unknown as { engineRef?: EngineRef }).engineRef;
    const baseAs = ref?.dataset?.champions?.[unit.championId]?.stats?.attackSpeed ?? unit.baseAttackSpeed;
    const bonusAs = baseAs > 0 ? Math.max(0, unit.stats.attackSpeed / baseAs - 1) : 0;
    const baseMissiles = Math.round(abilityValue(unit, "BaseMissiles", 16));
    const perMissile = abilityValue(unit, "BonusASPerBonusMissile", 0.35);
    const extra = perMissile > 0 ? Math.floor((bonusAs + 1e-9) / perMissile) : 0;
    const repeat = Math.max(1, baseMissiles + extra);
    return [{
      kind: "missiles",
      amount: abilityValue(unit, "PhysicalDamageCalc1", [51, 77, 380]),
      damageType: "physical",
      targets: "nearestEnemies",
      count: 3,
      repeat,
      primaryShare: abilityValue(unit, "PercentMissilesOnCurrentTarget", 0.75),
      effectTag: "missile",
    }];
  },
};
