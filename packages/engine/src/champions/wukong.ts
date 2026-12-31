import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Wukong — heals, sends clones at the nearest enemies to steal Armor/MR, and
// gains the defenses stolen from every target hit.
export const wukongBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const steal = abilityValue(unit, "ResistStealPerHit", 5);
    const clones = Math.max(1, Math.round(abilityValue(unit, "NumClones", 6)));
    const ref = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const aliveEnemies = ref?.units
      ? ref.units.filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0).length
      : 3;
    const targets = Math.max(1, Math.min(3, aliveEnemies));
    const repeat = Math.max(1, Math.round(clones / targets));
    return [
      {
        kind: "heal",
        amount: abilityValue(unit, "HealthCalc1", [508, 608, 2108]),
        targets: "self",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc1", [30, 45, 2500]),
        damageType: "physical",
        targets: "nearestEnemies",
        count: targets,
        repeat,
      },
      {
        kind: "status",
        statusName: "Wukong Resist Steal",
        displayName: "Wukong Resist Steal",
        duration: 5,
        targets: "nearestEnemies",
        count: targets,
        statusModifiers: { armor: -steal, magicResist: -steal },
      },
      {
        kind: "status",
        statusName: "Wukong Stolen Defenses",
        displayName: "Wukong Stolen Defenses",
        duration: 5,
        targets: "self",
        statusModifiers: { armor: steal * targets, magicResist: steal * targets },
      },
    ];
  },
};
