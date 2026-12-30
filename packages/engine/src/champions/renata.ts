import { abilityValue } from "../systems/damage.ts";
import { hasStatus } from "../systems/status.ts";
import { distance } from "../hex.ts";
import type { ChampionBehavior } from "./types.ts";

// Renata Glasc — applying Toxin Captivates enemies for 3s (6s if their star
// level is below Renata's). Secondary targets are 2 nearby unpoisoned enemies.
export const renataBehavior: ChampionBehavior = {
  onCastStart(unit, target, applyStatus) {
    if (!target) return;
    const long = abilityValue(unit, "CaptivateDurationLong", 6);
    const short = abilityValue(unit, "CaptivateDurationShort", 3);
    const durationFor = (other: { star: number }) => (other.star < unit.star ? long : short);
    applyStatus(target, "Captivate", unit.id, durationFor(target), 1);

    const ref = (unit as unknown as { engineRef?: { units?: readonly import("../types.ts").UnitRuntime[] } }).engineRef;
    const others = (ref?.units ?? [])
      .filter((other) => other.team !== unit.team && other.id !== target.id && other.deadAt === null && other.hp > 0)
      .sort((a, b) =>
        Number(hasStatus(a, "Toxin")) - Number(hasStatus(b, "Toxin"))
        || distance(target.position, a.position) - distance(target.position, b.position)
        || a.id.localeCompare(b.id))
      .slice(0, Math.max(0, Math.round(abilityValue(unit, "NumSecondaryTargets", 2))));
    for (const other of others) applyStatus(other, "Captivate", unit.id, durationFor(other), 1);
  },
};
