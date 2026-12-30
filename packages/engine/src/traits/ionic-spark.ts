import { isAlive } from "../systems/targeting.ts";
import type { TraitHook } from "./registry.ts";

// Ionic Spark — fans send gifts every 4s: Ionic Spark members heal 2% max
// Health and gain 7% Attack Speed. At 5+ members, each also gets a
// personalized gift of +22% Attack Damage or Ability Power.
export const ionicSparkHook: TraitHook = {
  onUpdate(_unit, mechanics, tier, ctx) {
    const members = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit) && unit.traits.includes("Ionic Spark"));
    if (!members.length) return;
    if (tier >= 1) {
      for (const member of members) {
        const key = `trait:ionic:gift:${ctx.team}:${member.id}`;
        if (member.championState[key]) continue;
        member.championState[key] = 1;
        const bonus = Number(mechanics.giftPercent ?? 0.22);
        if (/Attack/i.test(member.role)) {
          member.stats.damage = Math.round(member.stats.damage * (1 + bonus));
        } else {
          member.stats.abilityPower = Math.round(member.stats.abilityPower * (1 + bonus));
        }
      }
    }
    const interval = Number(mechanics.interval ?? 4);
    const tickKey = `trait:ionic:${ctx.team}:next`;
    let next = ctx.state.get(tickKey) ?? interval;
    while (next <= ctx.time + 1e-9) {
      for (const member of members) {
        ctx.heal?.(member, member, member.stats.hp * Number(mechanics.letterHealPercent ?? 0.02), "ionic spark");
        member.stats.attackSpeed += member.baseAttackSpeed * Number(mechanics.letterAsGain ?? 0.07);
      }
      next += interval;
    }
    ctx.state.set(tickKey, next);
  },
};
