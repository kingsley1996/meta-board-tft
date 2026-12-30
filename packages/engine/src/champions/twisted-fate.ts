import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import { hasStatus } from "../systems/status.ts";
import type { ChampionBehavior } from "./types.ts";
import type { UnitRuntime } from "../types.ts";

const tangoBurnedTargets = new Map<string, Map<string, number>>();

export function resetTangoBurnedTargets(): void {
  tangoBurnedTargets.clear();
}

function getPartner(leader: UnitRuntime, teammates: readonly UnitRuntime[]): UnitRuntime | null {
  if (!leader.position) return null;
  return teammates
    .filter((unit) => unit.id !== leader.id && isAlive(unit) && unit.position)
    .sort((a, b) => distance(leader.position, a.position) - distance(leader.position, b.position) || a.id.localeCompare(b.id))[0] ?? null;
}

export const twistedFateBehavior: ChampionBehavior = {
  modifyBasicAttack(unit, attack) {
    if (unit.cardAttacks <= 0) return attack;
    unit.cardAttacks -= 1;
    unit.championState.tfCard = 1;
    return { amount: unit.stats.abilityPower * 1.65, damageType: "magic" };
  },

  onCastComplete(unit) {
    unit.cardAttacks = 5;
  },

  onPassiveFx(unit, trigger, _target, _units, emit) {
    if (trigger !== "attackHit") return;
    if (!unit.championState.tfCard) return;
    unit.championState.tfCard = 0;
    emit({ kind: "beam", color: "gold", width: 0.04, duration: 0.15, anchor: "target" });
    emit({ kind: "burst", color: "gold", radius: 0.5, duration: 0.3, anchor: "target" });
  },

  onTeamAllyDamage(leader, source, target, teammates, applyStatus, now: number) {
    const partner = getPartner(leader, teammates);
    if (partner?.id !== source.id) return;
    
    const leaderTargets = tangoBurnedTargets.get(leader.id) ?? new Map();
    const lastBurn = leaderTargets.get(target.id);
    if (lastBurn !== undefined && now - lastBurn < 15) return;
    
    if (!hasStatus(target, "burn")) {
      applyStatus(target, "burn", source.id, 3, 0.01);
      leaderTargets.set(target.id, now);
    }
    if (!hasStatus(target, "wound")) {
      applyStatus(target, "wound", source.id, 3, 0.33);
      leaderTargets.set(target.id, now);
    }
    tangoBurnedTargets.set(leader.id, leaderTargets);
  },
};