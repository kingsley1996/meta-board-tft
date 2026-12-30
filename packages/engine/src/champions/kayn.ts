import { abilityValue } from "../systems/damage.ts";
import type { ChampionBehavior } from "./types.ts";

// Kayn — Heartsteel Upgrade: at 70% Health becomes the Shadow Assassin,
// briefly untargetable and dealing 35% bonus damage for the rest of combat.
export const kaynBehavior: ChampionBehavior = {
  onDamageTaken(unit, _source, _damage, _isAbility, _now) {
    if (unit.championState.shadowAssassin) return;
    if (unit.stats.hp <= 0 || unit.hp / unit.stats.hp > abilityValue(unit, "HeartsteelStan_PercentHealthTrigger", 0.7)) return;
    const engineRef = (unit as unknown as { engineRef?: { units?: readonly { team: number; traits: string[] }[] } }).engineRef;
    const allies = (engineRef?.units ?? []).filter((ally) => ally.team === unit.team && ally.traits.includes("Heartsteel"));
    if (allies.length < 3) return;
    unit.championState.shadowAssassin = 1;
    const bonus = abilityValue(unit, "HeartsteelStan_MagicDamagePostTransform", 0.35);
    unit.stats.damageAmp = (unit.stats.damageAmp ?? 0) + bonus;
  },
};
