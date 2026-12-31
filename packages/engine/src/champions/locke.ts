import { abilityValue } from "../systems/damage.ts";
import { distance as hexDistance } from "../hex.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

function markCount(target: UnitRuntime): number {
  const status = target.statuses.find((entry) => entry.effectType === "Locke Mark");
  return status ? Math.max(1, status.stacks ?? 1) : 0;
}

function furthestTarget(unit: UnitRuntime, range: number): UnitRuntime | undefined {
  const ref = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
  const enemies = (ref?.units ?? [])
    .filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0)
    .filter((other) => hexDistance(unit.position, other.position) <= range)
    .sort((a, b) => hexDistance(unit.position, b.position) - hexDistance(unit.position, a.position) || a.id.localeCompare(b.id, undefined, { numeric: true }));
  return enemies[0];
}

// Locke — passive attacks deal bonus magic damage; each Soul Nail mark on a
// target amplifies all damage Locke deals to it. Active fires 3 nails at the
// furthest enemy within SearchHexRange; each nail hits a 1-hex area around it
// and stacks a mark on every enemy hit. Locke then blinks to that target.
export const lockeBehavior: ChampionBehavior = {
  onBasicAttackHit(unit) {
    return {
      bonusDamage: {
        amount: abilityValue(unit, "MagicDamageCalc2", [50, 75, 500]),
        damageType: "magic",
        canCrit: false,
        effectTag: "Locke passive",
        abilityDamage: true,
      },
    };
  },

  damageAmp(unit, target) {
    const marks = markCount(target);
    return marks * abilityValue(unit, "BonusPercentPerNail", 0.15);
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const range = abilityValue(unit, "SearchHexRange", 4);
    const locked = furthestTarget(unit, range);
    const baseDelay = 0.7666666666666666;
    const step = 1 / 3;
    const effects: AbilityEffect[] = [];
    for (let index = 0; index < 3; index += 1) {
      const delay = baseDelay + index * step;
      const area = locked
        ? {
            targets: "adjacentEnemies" as const,
            radius: 1,
            center: "target" as const,
            includeCenter: true,
            targetId: locked.id,
          }
        : { targets: "farthestEnemy" as const, radius: range };
      effects.push({
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [15, 22, 400]),
        damageType: "magic",
        ...area,
        delay,
        effectTag: "nail",
      });
      effects.push({
        kind: "status",
        statusName: "Locke Mark",
        displayName: "Locke Mark",
        ...area,
        delay,
        stackStatus: true,
        stacks: 1,
      });
    }
    return effects;
  },
};
