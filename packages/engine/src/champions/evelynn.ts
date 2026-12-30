import { inBounds } from "../hex.ts";
import { abilityValue } from "../systems/damage.ts";
import type { UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

export const evelynnBehavior: ChampionBehavior = {
  onFirstTargetAcquired(unit, target, applyStatus) {
    if (unit.championState.evelynnTeleported) return;
    unit.championState.evelynnTeleported = 1;

    const dx = target.position.col - unit.position.col;
    const dy = target.position.row - unit.position.row;
    const behindCol = Math.max(0, Math.min(6, target.position.col + dx));
    const behindRow = Math.max(0, Math.min(3, target.position.row + dy));
    if (inBounds(behindCol, behindRow)) unit.position = { col: behindCol, row: behindRow };

    const duration = abilityValue(unit, "PassiveDuration", 15);
    const durability = abilityValue(unit, "PassiveDurability", 0.5);
    applyStatus(unit, "untargetable", unit.id, duration, 1, { actionLockDuration: 0 });
    const engine = (unit as UnitRuntime & { engineRef?: { units?: readonly UnitRuntime[] } }).engineRef;
    const livingAllies = engine?.units
      ? engine.units.filter((ally) => ally.id !== unit.id && ally.team === unit.team && ally.deadAt === null).length
      : Number(abilityValue(unit, "PassiveNumAllies", 3));
    if (livingAllies >= abilityValue(unit, "PassiveNumAllies", 3)) {
      applyStatus(unit, "durability", unit.id, duration, 1, {
        statModifiers: { damageReduction: durability },
      });
    }
  },
};