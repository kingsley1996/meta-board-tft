import { inBounds } from "../hex.ts";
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

    applyStatus(unit, "untargetable", unit.id, 15, 1, { actionLockDuration: 0 });
    applyStatus(unit, "durability", unit.id, 15, 1);
  },
};