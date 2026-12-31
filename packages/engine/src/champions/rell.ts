import { abilityValue } from "../systems/damage.ts";
import { euclideanDistance, distance as hexDistance } from "../hex.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

interface RellEngine {
  time?: number;
  units?: readonly UnitRuntime[];
  damage?: (
    source: UnitRuntime,
    target: UnitRuntime,
    amount: number,
    damageType: "physical" | "magic" | "true",
    crit: boolean,
    tag: "attack" | "spell" | "ricochet" | "dot" | "passive",
    bounce?: number,
    hit?: ReadonlySet<string>,
    effectTag?: string,
  ) => void;
}

function isMounted(unit: UnitRuntime): boolean {
  return unit.statuses.some((status) => status.effectType === "Mounted");
}

function beatMasterDamage(unit: UnitRuntime): number {
  const level = Math.min(3, Math.max(1, unit.star ?? 1));
  const fallback = level === 1 ? 0.7 : level === 2 ? 1.05 : 5;
  const percent = abilityValue(unit, `Trait_LineDamagePercentArmorMR_Level${level}`, fallback);
  return (unit.stats.armor + unit.stats.magicResist) * percent;
}

// Rell — unmounted casts Rhythm Blaster (shield + 3 speakers for 4s);
// Beat Master mounts her at 50% Health, switching casts to Metal Pony Club.
export const rellBehavior: ChampionBehavior = {
  onCombatStart(unit) {
    unit.championState.rellAttackCount = 0;
    unit.championState.rellSpeakerTicksLeft = 0;
  },

  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "shield",
      amount: abilityValue(unit, "ShieldCalc1", [650, 800, 2000]),
      duration: abilityValue(unit, "ShieldDuration", 4),
      targets: "self",
    }];
  },

  onCastStart(unit) {
    if (isMounted(unit)) return;
    const engine = (unit as unknown as { engineRef?: RellEngine }).engineRef;
    const now = engine?.time ?? 0;
    unit.championState.rellSpeakerNextAt = now + 1.3;
    unit.championState.rellSpeakerTicksLeft = Math.max(1, Math.round(abilityValue(unit, "ShieldDuration", 4)));
  },

  onUpdate(unit, now) {
    let ticks = unit.championState.rellSpeakerTicksLeft ?? 0;
    if (ticks <= 0) return;
    let nextAt = unit.championState.rellSpeakerNextAt ?? Number.POSITIVE_INFINITY;
    const engine = (unit as unknown as { engineRef?: RellEngine }).engineRef;
    const units = engine?.units ?? [];
    const enemies = units
      .filter((other) => other.team !== unit.team && other.deadAt === null && other.hp > 0 && other.cc.untargetable <= 0 && other.cc.stealth <= 0)
      .sort((a, b) => euclideanDistance(unit.position, a.position) - euclideanDistance(unit.position, b.position) || a.id.localeCompare(b.id));
    const amount = abilityValue(unit, "MagicDamageCalc1", [104, 156, 1950]);
    while (ticks > 0 && now >= nextAt - 1e-9) {
      if (enemies.length && engine?.damage) {
        for (let speaker = 0; speaker < 3; speaker += 1) {
          const target = enemies[speaker % enemies.length]!;
          engine.damage(unit, target, amount, "magic", false, "spell", 0, new Set(), "speaker");
        }
      }
      ticks -= 1;
      nextAt += 1;
    }
    unit.championState.rellSpeakerTicksLeft = ticks;
    unit.championState.rellSpeakerNextAt = nextAt;
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    if (!isMounted(unit)) return [];
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc3", [124.8, 187.2, 39000]),
        damageType: "magic",
        targets: "current",
        delay: 0.5,
        effectTag: "Metal Pony Club",
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc2", [187.2, 280.8, 39000]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius: 2,
        center: "target",
        includeCenter: true,
        splitAmongTargets: true,
        delay: 0.5,
        effectTag: "split",
      },
    ];
  },

  onBasicAttackHit(unit) {
    if (!isMounted(unit)) return undefined;
    unit.championState.rellAttackCount = (unit.championState.rellAttackCount ?? 0) + 1;
    if (unit.championState.rellAttackCount % 3 !== 0) return undefined;
    return {
      bonusDamage: {
        amount: beatMasterDamage(unit),
        damageType: "magic",
        effectTag: "Beat Master",
        canCrit: false,
        abilityDamage: true,
      },
    };
  },

  onBasicAttackArea(unit, target, units) {
    if (!isMounted(unit)) return [];
    if ((unit.championState.rellAttackCount ?? 0) % 3 !== 0) return [];
    const amount = beatMasterDamage(unit);
    return units
      .filter((other) => other.id !== target.id && other.team !== unit.team && other.hp > 0 && hexDistance(target.position, other.position) <= 2)
      .map((other) => ({
        target: other,
        amount,
        damageType: "magic" as const,
        effectTag: "Beat Master",
        canCrit: false,
        abilityDamage: true,
      }));
  },
};
