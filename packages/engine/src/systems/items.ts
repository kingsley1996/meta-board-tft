import type { EngineDataset, UnitRuntime } from "../types.ts";
import { isAlive } from "./targeting.ts";

// Item-driven dynamic stats that change over the combat. Extracted from the
// engine so item mechanics live in one place; add new item behaviours here.
export function updateDynamicItems(units: readonly UnitRuntime[], dataset: EngineDataset, time: number): void {
  for (const unit of units) {
    if (!isAlive(unit)) continue;
    const guinsoo = unit.items.some((itemId) => (dataset.items[itemId]?.attackSpeedPerSecondPercent ?? 0) > 0);
    if (guinsoo) {
      const stacks = Math.floor(time + 1e-9);
      if (stacks > unit.guinsooStacks) {
        const bonus = (stacks - unit.guinsooStacks) * unit.baseAttackSpeed * 0.07;
        unit.stats.attackSpeed += bonus;
        unit.guinsooStacks = stacks;
      }
    }
    const gargoyle = unit.items.find((itemId) => dataset.items[itemId]?.armorPerTargetingEnemy);
    if (gargoyle) {
      const item = dataset.items[gargoyle]!;
      const targeting = units.filter((enemy) => enemy.team !== unit.team && isAlive(enemy) && enemy.targetId === unit.id).length;
      const difference = targeting - unit.gargoyleTargets;
      if (difference !== 0) {
        unit.stats.armor = Math.max(0, unit.stats.armor + difference * (item.armorPerTargetingEnemy ?? 0));
        unit.stats.magicResist = Math.max(0, unit.stats.magicResist + difference * (item.magicResistPerTargetingEnemy ?? 0));
        unit.gargoyleTargets = targeting;
      }
    }
  }
}