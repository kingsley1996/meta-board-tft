import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Gu Feng champions gain stats scaling with player level; at 3 members they
// also gain Health per level.
export const guFengHook: TraitHook = {
  statModifiers(mechanics, tier, ctx) {
    const adapPerLevel = Number(mechanics.damageApPerLevel ?? 0.02);
    const defensesPerLevel = Number(mechanics.armorMrPerLevel ?? 2);
    const hpPerLevel = Number(mechanics.healthPercentPerLevel ?? 0.02);
    const level = ctx.playerLevel;
    const grants: { unit: (typeof ctx.units)[number]; modifier: Record<string, unknown> }[] = [];
    for (const unit of ctx.units) {
      if (unit.team !== ctx.team || !isAlive(unit) || !unit.traits.includes("Gu Feng")) continue;
      const percent: Record<string, number> = {
        damage: adapPerLevel * level,
        abilityPower: adapPerLevel * level,
      };
      if (tier >= 1) percent.hp = hpPerLevel * level;
      grants.push({
        unit,
        modifier: {
          armor: defensesPerLevel * level,
          magicResist: defensesPerLevel * level,
          percent,
        },
      });
    }
    return grants as never;
  },
};
