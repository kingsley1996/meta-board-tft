import type { EngineDataset, UnitRuntime } from "../types.ts";
import { addDynamicAbilityPower } from "./modifiers.ts";
import { isAlive } from "./targeting.ts";

// Item-driven dynamic stats that change over the combat. Extracted from the
// engine so item mechanics live in one place; add new item behaviours here.
export function updateDynamicItems(units: readonly UnitRuntime[], dataset: EngineDataset, time: number): void {
  for (const unit of units) {
    if (!isAlive(unit)) continue;
    const guinsooRate = unit.items.reduce(
      (total, itemId) => total + (dataset.items[itemId]?.attackSpeedPerSecondPercent ?? 0),
      0,
    );
    if (guinsooRate > 0) {
      const stacks = Math.floor(time + 1e-9);
      if (stacks > unit.guinsooStacks) {
        const bonus = (stacks - unit.guinsooStacks) * unit.baseAttackSpeed * guinsooRate;
        unit.stats.attackSpeed += bonus;
        unit.guinsooStacks = stacks;
      }
    }
    const archangel = unit.items
      .map((itemId) => dataset.items[itemId])
      .find((item) => (item?.abilityPowerPercentPerInterval ?? 0) > 0);
    if (archangel) {
      const interval = archangel.abilityPowerInterval ?? 5;
      const stacks = Math.floor((time + 1e-9) / interval);
      const applied = unit.championState["archangel:stacks"] ?? 0;
      if (stacks > applied) {
        for (let index = applied; index < stacks; index += 1) {
          addDynamicAbilityPower(unit, 100 * (archangel.abilityPowerPercentPerInterval ?? 0));
        }
        unit.championState["archangel:stacks"] = stacks;
      }
    }
    const steadfast = unit.items
      .map((itemId) => dataset.items[itemId])
      .find((item) => item?.durabilityThreshold);
    if (steadfast?.durabilityThreshold) {
      const threshold = steadfast.durabilityThreshold;
      const target = unit.hp > unit.stats.hp * threshold.hpRatio ? threshold.high : threshold.low;
      const applied = unit.championState["steadfast:dr"] ?? 0;
      if (Math.abs(target - applied) > 1e-9) {
        unit.stats.damageReduction = Math.max(0, (unit.stats.damageReduction ?? 0) + target - applied);
        unit.championState["steadfast:dr"] = target;
      }
    }
    const hoj = unit.items
      .map((itemId) => dataset.items[itemId])
      .find((item) => item?.handOfJusticeBonus)?.handOfJusticeBonus;
    if (hoj) {
      const above = unit.hp > unit.stats.hp * 0.5;
      const appliedDmg = unit.championState["hoj:dmg"] ?? 0;
      const appliedAp = unit.championState["hoj:ap"] ?? 0;
      const appliedOmni = unit.championState["hoj:omni"] ?? 0;
      const baseDamage = unit.baseDamage ?? (unit.stats.damage - appliedDmg) / (1 + hoj.damage);
      const targetDmg = above ? baseDamage * hoj.damage * (unit.adMultiplier ?? 1) : 0;
      const targetAp = above ? 100 * hoj.abilityPower * (unit.apMultiplier ?? 1) : 0;
      const targetOmni = above ? 0 : hoj.omnivamp;
      if (Math.abs(targetDmg - appliedDmg) > 1e-9) {
        unit.stats.damage += targetDmg - appliedDmg;
        unit.championState["hoj:dmg"] = targetDmg;
      }
      if (Math.abs(targetAp - appliedAp) > 1e-9) {
        unit.stats.abilityPower += targetAp - appliedAp;
        unit.championState["hoj:ap"] = targetAp;
      }
      if (Math.abs(targetOmni - appliedOmni) > 1e-9) {
        unit.stats.omnivamp = (unit.stats.omnivamp ?? 0) + targetOmni - appliedOmni;
        unit.championState["hoj:omni"] = targetOmni;
      }
    }
    for (const itemId of unit.items) {
      const item = dataset.items[itemId];
      const scale = item?.missingHealthAttackSpeedScale;
      if (scale) {
        const missing = unit.stats.hp > 0 ? Math.max(0, Math.min(1, 1 - unit.hp / unit.stats.hp)) : 0;
        const target = unit.baseAttackSpeed * scale * missing;
        const key = `item:${itemId}:missingAs`;
        const applied = unit.championState[key] ?? 0;
        if (Math.abs(target - applied) > 1e-9) {
          unit.stats.attackSpeed += target - applied;
          unit.championState[key] = target;
        }
      }
      const buff = item?.timedResistBuff;
      if (!buff) continue;
      const key = `timedResist:${itemId}:applied`;
      const active = time < buff.duration;
      const applied = unit.championState[key] === 1;
      if (!active && applied) {
        unit.stats.armor = Math.max(0, unit.stats.armor - buff.armor);
        unit.stats.magicResist = Math.max(0, unit.stats.magicResist - buff.magicResist);
        unit.championState[key] = 0;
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