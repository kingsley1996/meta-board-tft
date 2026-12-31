import { abilityValue } from "../systems/damage.ts";
import { euclideanDistance } from "../hex.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

const bombTargets = new WeakMap<UnitRuntime, string[]>();

// Tristana — locks the three nearest enemies at cast start, then detonates three
// bombs on them (the final bomb uses PhysicalDamageCalc2).
export const tristanaBehavior: ChampionBehavior = {
  onCastStart(unit, target) {
    const ref = (unit as unknown as { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const enemies = (ref?.units ?? [])
      .filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0)
      .sort((a, b) =>
        euclideanDistance(unit.position, a.position) - euclideanDistance(unit.position, b.position)
        || a.id.localeCompare(b.id))
      .slice(0, 3)
      .map((other) => other.id);
    if (!enemies.length && target) enemies.push(target.id);
    if (enemies.length) bombTargets.set(unit, enemies);
    else bombTargets.delete(unit);
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const targets = bombTargets.get(unit) ?? [];
    const first = abilityValue(unit, "PhysicalDamageCalc1", [155, 230, 345]);
    const final = abilityValue(unit, "PhysicalDamageCalc2", [310, 460, 690]);
    const bombs = [
      { amount: first, delay: 1.2666666666666666 },
      { amount: first, delay: 2.8 },
      { amount: final, delay: 3.9 },
    ];
    return bombs.map((bomb, index) => {
      const targetId = targets[Math.min(index, targets.length - 1)];
      return {
        kind: "damage" as const,
        amount: bomb.amount,
        damageType: "physical" as const,
        targets: "current" as const,
        ...(targetId ? { targetId } : {}),
        delay: bomb.delay,
      };
    });
  },
};
