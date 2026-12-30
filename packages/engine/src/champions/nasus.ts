import { abilityValue } from "../systems/damage.ts";
import { distance } from "../hex.ts";
import type { ChampionBehavior } from "./types.ts";

// Nasus — Captivates enemies in his field whose max Health is lower than his.
export const nasusBehavior: ChampionBehavior = {
  onCastStart(unit, target, applyStatus) {
    if (!target) return;
    const ref = (unit as unknown as { engineRef?: { units?: readonly import("../types.ts").UnitRuntime[] } }).engineRef;
    const units = ref?.units ?? [];
    const duration = abilityValue(unit, "FieldDuration", 5);
    const targets = units
      .filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0 && other.stats.hp < unit.stats.hp)
      .filter((other) => distance(target.position, other.position) <= abilityValue(unit, "FieldHexRange", 2))
      .sort((a, b) => distance(target.position, a.position) - distance(target.position, b.position) || a.id.localeCompare(b.id))
      .slice(0, 4);
    for (const other of targets) applyStatus(other, "Captivate", unit.id, duration, 1);
  },
};
