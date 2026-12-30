import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Ahri — starts with BaseFoxFires, gains FoxFiresPerCast after each cast up
// to MaxFoxFires, and launches them (plus a heart after entering the flow).
export const ahriBehavior: ChampionBehavior = {
  onCombatStart(unit: UnitRuntime) {
    unit.championState.ahriFoxFires = abilityValue(unit, "BaseFoxFires", 6);
    unit.championState.ahriCasts = 0;
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = unit.championState.ahriCasts ?? 0;
    const fires = Math.min(
      Math.round(abilityValue(unit, "MaxFoxFires", 14)),
      (unit.championState.ahriFoxFires ?? abilityValue(unit, "BaseFoxFires", 6))
        + Math.round(abilityValue(unit, "FoxFiresPerCast", [2, 2, 4])),
    );
    unit.championState.ahriFoxFires = fires;
    unit.championState.ahriCasts = casts + 1;
    const effects: AbilityEffect[] = [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [27, 40, 400]),
      damageType: "magic",
      targets: "current",
      repeat: fires,
      effectTag: "fox-fire",
    }];
    if (casts > 0) {
      effects.push({
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc2", [235, 350, 2000]),
        damageType: "magic",
        targets: "current",
        effectTag: "heart",
      });
    }
    return effects;
  },
};
