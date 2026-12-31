import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

const SUMMON_ATTACKERS = 9; // 8-man orchestra + Riff Herald

// Baron Nashor — knocks up all enemies and splits physical/magic slam damage
// across them, then his nine minions land four attacks each.
export const baronNashorBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const knockup = abilityValue(unit, "KnockupDuration", 1);
    const attacksPerMinion = Math.max(1, Math.round(abilityValue(unit, "NumAttacksPerSummon", 4)));
    const configuredTargets = Math.max(1, Math.round(abilityValue(unit, "NumEnemiesToTarget", 4)));
    const ref = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const aliveEnemies = ref?.units
      ? ref.units.filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0).length
      : configuredTargets;
    const spread = Math.max(1, Math.min(configuredTargets, aliveEnemies));
    return [
      { kind: "stun", duration: knockup, targets: "allEnemies" },
      { kind: "status", statusName: "Knockup", displayName: "Knockup", duration: knockup, targets: "allEnemies" },
      {
        kind: "damage",
        amount: abilityValue(unit, "PhysicalDamageCalc2", [550, 825, 2475]),
        damageType: "physical",
        targets: "allEnemies",
        splitAmongTargets: true,
        repeat: 3,
        effectTag: "ensemble",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [650, 1000, 3000]),
        damageType: "magic",
        targets: "allEnemies",
        splitAmongTargets: true,
        repeat: 3,
        effectTag: "ensemble",
      },
      {
        kind: "missiles",
        amount: abilityValue(unit, "ADDamagePerSummonAttack", [35, 55, 250]),
        damageType: "physical",
        targets: "nearestEnemies",
        count: configuredTargets,
        repeat: SUMMON_ATTACKERS * attacksPerMinion,
        primaryShare: 1 / spread,
        canCrit: false,
        effectTag: "minion attack",
      },
    ];
  },
};
