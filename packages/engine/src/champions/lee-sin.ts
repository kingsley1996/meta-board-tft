import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

const FIRST_DELAY = 0.3666666666666667;
const SECOND_DELAY = 0.8666666666666667;
const THIRD_DELAY = 1.2;
const FOLLOW_UP_STEP = 0.4;

function moveDelay(index: number): number {
  if (index === 0) return FIRST_DELAY;
  if (index === 1) return SECOND_DELAY;
  if (index === 2) return THIRD_DELAY;
  return THIRD_DELAY + (index - 2) * FOLLOW_UP_STEP;
}

// Lee Sin — cycles Dragon Slam → Tempest Spin → Celestial Punch, growing the
// combo by one move each cast. Slam/Spin splash nearby enemies, Spin knocks up,
// and a Punch on an already marked target deals bonus true damage.
export const leeSinBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = unit.championState.leeSinCasts ?? 0;
    unit.championState.leeSinCasts = casts + 1;
    const baseMoves = Math.round(abilityValue(unit, "BaseComboMoves", [2, 2, 99]));
    const extraMoves = Math.round(abilityValue(unit, "ExtraMovesPerCast", 1));
    const moves = Math.min(99, Math.max(1, 1 + baseMoves + extraMoves * casts));
    const slam = abilityValue(unit, "PhysicalDamageCalc1", [215, 340, 10560]);
    const spin = abilityValue(unit, "PhysicalDamageCalc2", [290.25, 459, 14256]);
    const punch = abilityValue(unit, "PhysicalDamageCalc3", [483.75, 765, 23760]);
    const knockup = abilityValue(unit, "SpinKnockupDuration", [1, 1, 10]);
    const punchBonus = abilityValue(unit, "PunchBonusPercent", 4);
    const effects: AbilityEffect[] = [];
    for (let index = 0; index < moves; index += 1) {
      const delay = moveDelay(index);
      const move = index % 3;
      if (move === 0) {
        effects.push({
          kind: "damage",
          amount: slam,
          damageType: "physical",
          targets: "current",
          delay,
          effectTag: "Dragon Slam",
        });
        effects.push({
          kind: "damage",
          amount: slam * abilityValue(unit, "SlamAOEPercent", 0.4),
          damageType: "physical",
          targets: "adjacentEnemies",
          radius: abilityValue(unit, "SlamHexRange", 2),
          center: "target",
          delay,
          effectTag: "Dragon Slam splash",
        });
      } else if (move === 1) {
        effects.push({
          kind: "damage",
          amount: spin,
          damageType: "physical",
          targets: "current",
          delay,
          effectTag: "Tempest Spin",
        });
        effects.push({
          kind: "damage",
          amount: spin * abilityValue(unit, "SpinAOEPercent", 0.5),
          damageType: "physical",
          targets: "adjacentEnemies",
          radius: abilityValue(unit, "SpinHexRange", 1),
          center: "target",
          delay,
          effectTag: "Tempest Spin splash",
        });
        effects.push({ kind: "stun", duration: knockup, targets: "current", delay });
        effects.push({
          kind: "status",
          statusName: "Knockup",
          displayName: "Knockup",
          duration: knockup,
          targets: "current",
          delay,
        });
      } else {
        effects.push({
          kind: "status",
          statusName: "Lee Sin Mark",
          displayName: "Lee Sin Mark",
          targets: "current",
          unlessStatus: "Lee Sin Mark",
          delay,
        });
        effects.push({
          kind: "damage",
          amount: punch,
          damageType: "physical",
          targets: "current",
          delay,
          effectTag: "Celestial Punch",
        });
        effects.push({
          kind: "damage",
          amount: punch * punchBonus,
          damageType: "true",
          targets: "current",
          requiresStatus: "Lee Sin Mark",
          consumesStatus: "Lee Sin Mark",
          delay,
          effectTag: "Celestial Punch core",
        });
      }
    }
    return effects;
  },
};
