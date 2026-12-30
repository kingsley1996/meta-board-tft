import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Viego — summons NumBaseSwords swords; every KillsToGainSword kills adds a
// permanent sword stack for the rest of combat.
export const viegoBehavior: ChampionBehavior = {
  onKill(unit: UnitRuntime) {
    const kills = (unit.championState.viegoKills ?? 0) + 1;
    unit.championState.viegoKills = kills;
    const needed = Math.max(1, Math.round(abilityValue(unit, "KillsToGainSword", 8)));
    if (kills % needed === 0) {
      unit.championState.viegoSwordStacks = (unit.championState.viegoSwordStacks ?? 0)
        + Math.max(1, Math.round(abilityValue(unit, "SwordPerStack", 1)));
    }
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const swords = Math.max(1, Math.round(abilityValue(unit, "NumBaseSwords", 10)))
      + (unit.championState.viegoSwordStacks ?? 0);
    return [{
      kind: "damage",
      amount: abilityValue(unit, "PhysicalDamageCalc1", [29, 45, 70]),
      damageType: "physical",
      targets: "current",
      repeat: swords,
      effectTag: "sword",
    }];
  },
};
