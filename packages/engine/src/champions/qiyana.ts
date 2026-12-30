import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

const RING_COLORS = ["Red", "Green", "Blue", "Gold"] as const;

export function qiyanaRingColor(unit: { championState: Record<string, number> }): string {
  return RING_COLORS[(unit.championState.qiyanaRingIndex ?? 0) % RING_COLORS.length]!;
}

// Qiyana — ring cycles every 1.5s between Red (+20% damage), Green (heal 20%
// of damage dealt), Blue (refund 10 Mana on cast) and Gold.
export const qiyanaBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    unit.championState.qiyanaRingIndex = 0;
    unit.championState.qiyanaNextRingAt = abilityValue(unit, "TimeRingChange", 1.5);
  },

  onUpdate(unit, now) {
    const interval = Math.max(0.1, abilityValue(unit, "TimeRingChange", 1.5));
    let next = unit.championState.qiyanaNextRingAt ?? interval;
    let index = unit.championState.qiyanaRingIndex ?? 0;
    while (next <= now + 1e-9) {
      index = (index + 1) % RING_COLORS.length;
      next += interval;
    }
    unit.championState.qiyanaRingIndex = index;
    unit.championState.qiyanaNextRingAt = next;
  },

  damageAmp(unit) {
    if (qiyanaRingColor(unit) !== "Red") return 0;
    return abilityValue(unit, "RedBonusDamagePercent", 0.2);
  },

  postDamage(unit, _target, healthDamage) {
    if (healthDamage <= 0 || qiyanaRingColor(unit) !== "Green") return;
    const engine = (unit as unknown as { engineRef?: { heal?: Function } }).engineRef;
    engine?.heal?.(unit, unit, healthDamage * abilityValue(unit, "GreenHealPercent", 0.2), "Qiyana");
  },

  onCastComplete(unit) {
    if (qiyanaRingColor(unit) !== "Blue") return;
    unit.mana = Math.min(unit.stats.mana, unit.mana + abilityValue(unit, "BlueManaRefund", 10));
  },
};
