import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Smeech — attacks build Beats; his cast strikes the target 4 times, each
// adding DamagePerBeat for every stored Beat.
export const smeechBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    const min = Math.max(1, Math.round(abilityValue(unit, "BeatGainMin", [1, 1, 4])));
    const max = Math.max(min, Math.round(abilityValue(unit, "BeatGainMax", [4, 4, 10])));
    const span = max - min + 1;
    const gain = min + (unit.attackCount % span);
    unit.championState.smeechBeats = (unit.championState.smeechBeats ?? 0) + gain;
    return undefined;
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const strikes = Math.max(1, Math.round(abilityValue(unit, "MaxStrikes", 4)));
    const base = abilityValue(unit, "PhysicalDamageCalc3", [215, 330, 2600]);
    const perBeat = abilityValue(unit, "DamagePerBeat", [10, 15, 350]);
    const beats = unit.championState.smeechBeats ?? 0;
    return Array.from({ length: strikes }, () => ({
      kind: "damage" as const,
      amount: base + perBeat * beats,
      damageType: "physical" as const,
      targets: "current" as const,
    }));
  },
};
