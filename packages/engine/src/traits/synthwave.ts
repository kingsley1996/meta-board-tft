import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Synthwave — at 35% Health, gain a shield for 6s equal to 50% of Healing and
// Shielding received this combat.
export const synthwaveHook: TraitHook = {
  onTeamUpdate(_mechanics, _tier, ctx) {
    for (const unit of ctx.units) {
      if (unit.team !== ctx.team || !isAlive(unit) || !unit.traits.includes("Synthwave")) continue;
      if (unit.championState.synthwaveTriggered) continue;
      if (unit.stats.hp <= 0 || unit.hp / unit.stats.hp > 0.35) continue;
      unit.championState.synthwaveTriggered = 1;
      const received = Number(unit.championState.healingShieldReceived ?? 0);
      ctx.shield?.(unit, unit, received * 0.5, 6);
    }
  },
};
