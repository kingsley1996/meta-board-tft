import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Bodyguard bonuses stay active while at least one Bodyguard is alive.
export const bodyguardHook: TraitHook = {
  onTeamUpdate(_mechanics, tier, ctx) {
    const trait = ctx.dataset.traits.Bodyguard;
    const levelKey = trait?.breakpoints[tier];
    const level = levelKey === undefined ? undefined : trait?.levels[levelKey];
    if (!level) return;
    const roster = ctx.units.filter((unit) => unit.team === ctx.team);
    const hasLivingBodyguard = roster.some((unit) => unit.traits.includes("Bodyguard") && isAlive(unit));
    const key = `trait:bodyguard:${ctx.team}:disabled`;
    const disabled = ctx.state.get(key) === 1;
    if (hasLivingBodyguard === !disabled) return;
    const sign = hasLivingBodyguard ? 1 : -1;
    for (const unit of roster) {
      const modifier = unit.traits.includes("Bodyguard") ? level.memberModifiers : level.modifiers;
      if (modifier?.armor) unit.stats.armor = Math.max(0, unit.stats.armor + sign * modifier.armor);
      if (modifier?.magicResist) unit.stats.magicResist = Math.max(0, unit.stats.magicResist + sign * modifier.magicResist);
    }
    ctx.state.set(key, hasLivingBodyguard ? 0 : 1);
  },
};
