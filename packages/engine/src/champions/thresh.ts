import { distance } from "../hex.ts";
import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Thresh passive: every 6 seconds Captivate the farthest non-Captivated enemy
// for 12 seconds.
export const threshBehavior: ChampionBehavior = {
  onUpdate(unit, now, api) {
    if (!api) return;
    const timer = Math.max(0.1, abilityValue(unit, "CaptivateTimer", 6));
    const duration = abilityValue(unit, "CaptivateDuration", 12);
    const key = "thresh:captivateNext";
    let next = unit.championState[key] ?? timer;
    while (next <= now + 1e-9) {
      const target = api.units
        .filter((candidate) =>
          candidate.team !== unit.team &&
          candidate.deadAt === null &&
          candidate.hp > 0 &&
          candidate.cc.untargetable <= 0 &&
          !candidate.statuses.some((status) => status.effectType === "Captivate"))
        .sort((a, b) => distance(unit.position, b.position) - distance(unit.position, a.position) || a.id.localeCompare(b.id))[0];
      if (target) api.applyStatus(target, "Captivate", unit.id, duration, 1);
      next += timer;
    }
    unit.championState[key] = next;
  },
};
