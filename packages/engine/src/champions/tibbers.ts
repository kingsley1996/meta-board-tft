import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Tibbers — at 30% Health becomes enraged: gains max Health, Attack Damage,
// and Attack Speed for the rest of combat (AS decay approximated as a buff).
export const tibbersBehavior: ChampionBehavior = {
  onDamageTaken(unit, _source, _damage, _isAbility, _now) {
    if (unit.championState.tibbersEnraged) return;
    const threshold = abilityValue(unit, "EnrageThreshold", 0.3);
    if (unit.stats.hp <= 0 || unit.hp / unit.stats.hp > threshold) return;
    unit.championState.tibbersEnraged = 1;
    const bonusHp = abilityValue(unit, "EnrageHealth", [300, 500, 800]);
    unit.stats.hp += bonusHp;
    unit.hp += bonusHp;
    unit.stats.damage = Math.round(unit.stats.damage * (1 + abilityValue(unit, "EnrageAD", 1)));
    unit.stats.attackSpeed *= 1 + abilityValue(unit, "EnrageAS", 2);
  },
};
