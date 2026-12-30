import { abilityValue } from "../systems/damage.ts";
import { hasStatus } from "../systems/status.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Senna — "Senna Mark": blast and mark the target; casting on a marked target
// detonates the mark instead and grants 8% Damage Amp until end of combat.
export const sennaBehavior: ChampionBehavior = {
  onCastStart(unit, target) {
    unit.championState.sennaDetonate = target && hasStatus(target, "Senna Mark") ? 1 : 0;
  },

  onKill(unit, victim) {
    if (!victim.statuses.some((status) => status.effectType === "Senna Mark")) return;
    return [{
      kind: "status",
      statusName: "Senna Damage Amp",
      displayName: "Senna Damage Amp",
      statusModifiers: { damageAmp: abilityValue(unit, "BonusDA", 0.08) },
      targets: "self",
    }];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    if (unit.championState.sennaDetonate === 1) {
      return [
        {
          kind: "damage",
          amount: abilityValue(unit, "PhysicalDamageCalc2", [300, 450, 765]),
          damageType: "physical",
          targets: "current",
          effectTag: "detonate",
        },
        { kind: "removeStatus", statusName: "Senna Mark", targets: "current" },
        {
          kind: "status",
          statusName: "Senna Damage Amp",
          displayName: "Senna Damage Amp",
          statusModifiers: { damageAmp: abilityValue(unit, "BonusDA", 0.08) },
          targets: "self",
        },
      ];
    }
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [200, 300, 510]),
        damageType: "physical",
        targets: "current",
      },
      {
        kind: "status",
        statusName: "Senna Mark",
        displayName: "Senna Mark",
        duration: abilityValue(unit, "Duration", 10),
        targets: "current",
      },
    ];
  },
};
