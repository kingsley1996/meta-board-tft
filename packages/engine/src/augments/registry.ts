import { distance } from "../hex.ts";
import { isAlive } from "../systems/targeting.ts";
import { addDynamicAbilityPower, addDynamicDamage } from "../systems/modifiers.ts";
import { isFrontTwoRows } from "../traits/choreographer.ts";
import type { AugmentDefinition, EngineDataset, StatModifier, Team, TraitMechanics, UnitRuntime } from "../types.ts";

export interface AugmentHookContext {
  dataset: EngineDataset;
  units: readonly UnitRuntime[];
  team: Team;
  time: number;
  state: Map<string, number>;
  playerLevel: number;
  applyStatus?(target: UnitRuntime, effectType: string, sourceId: string | null, duration: number, value: number): void;
  heal?(source: UnitRuntime, target: UnitRuntime, amount: number, tag?: string): void;
  damage?(source: UnitRuntime, target: UnitRuntime, amount: number, damageType: "physical" | "magic" | "true", tag?: string): void;
  shield?(source: UnitRuntime, target: UnitRuntime, amount: number, duration: number): void;
}

export interface AugmentStatGrant {
  unit: UnitRuntime;
  modifier: StatModifier;
}

export interface AugmentHook {
  statModifiers?(augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): AugmentStatGrant[];
  precision?(unit: UnitRuntime, augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): boolean;
  onCombatStart?(augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
  onUpdate?(augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
  onUnitDeath?(deadUnit: UnitRuntime, augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
  onCast?(source: UnitRuntime, augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
  onDamageTaken?(target: UnitRuntime, source: UnitRuntime, amount: number, isAttack: boolean, augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
  onKill?(source: UnitRuntime, victim: UnitRuntime, augment: AugmentDefinition, mechanics: TraitMechanics, ctx: AugmentHookContext): void;
}

function isBackRow(unit: UnitRuntime): boolean {
  return unit.team === 0 ? unit.position.row === 7 : unit.position.row === 0;
}

function activeTraitIds(ctx: AugmentHookContext, bronzeOnly = false): string[] {
  const roster = teamUnits(ctx);
  const traitIds = new Set(roster.flatMap((unit) => unit.traits));
  const active: string[] = [];
  for (const traitId of traitIds) {
    const trait = ctx.dataset.traits[traitId];
    if (!trait || trait.unique) continue;
    const members = roster.filter((unit) => unit.traits.includes(traitId));
    const count = trait.countMode === "stars" ? members.reduce((total, unit) => total + unit.star, 0) : members.length;
    if (count < (trait.breakpoints[0] ?? Number.POSITIVE_INFINITY)) continue;
    let tier = 0;
    for (let index = 0; index < trait.breakpoints.length; index += 1) {
      if (count >= trait.breakpoints[index]!) tier = index;
    }
    if (!bronzeOnly || tier === 0) active.push(traitId);
  }
  return active;
}

function teamUnits(ctx: AugmentHookContext): UnitRuntime[] {
  return ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
}

function faceOffUnits(ctx: AugmentHookContext): UnitRuntime[] {
  return ctx.units.filter((unit) => unit.team !== ctx.team && isAlive(unit));
}

function grantAll(ctx: AugmentHookContext, modifier: StatModifier): AugmentStatGrant[] {
  return teamUnits(ctx).map((unit) => ({ unit, modifier }));
}

function once(ctx: AugmentHookContext, key: string): boolean {
  if (ctx.state.get(key)) return false;
  ctx.state.set(key, 1);
  return true;
}

function frontRowCount(ctx: AugmentHookContext): number {
  return teamUnits(ctx).filter((unit) => isFrontTwoRows(unit)).length;
}

function aloneInRow(unit: UnitRuntime, units: readonly UnitRuntime[]): boolean {
  return !units.some((other) => other.id !== unit.id && other.team === unit.team && isAlive(other) && other.position.row === unit.position.row);
}

function isCenterFront(unit: UnitRuntime): boolean {
  if (unit.team === 0) return unit.position.row === 4 && unit.position.col === 3;
  return unit.position.row === 3 && unit.position.col === 3;
}

function hasEmblem(unit: UnitRuntime, dataset: EngineDataset): boolean {
  return unit.items.some((itemId) => dataset.items[itemId]?.category === "emblem");
}

const AUGMENT_HOOKS: Record<string, AugmentHook> = {
  boxingLessons: {
    statModifiers(_augment, mechanics, ctx) {
      const count = frontRowCount(ctx);
      return grantAll(ctx, { hp: Number(mechanics.hpPerFrontRow ?? 30) * count });
    },
  },
  makeshiftArmor: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        armor: Number(mechanics.armor ?? 30),
        magicResist: Number(mechanics.magicResist ?? 30),
      };
      return teamUnits(ctx).filter((unit) => unit.items.length === 0).map((unit) => ({ unit, modifier }));
    },
  },
  celestialBlessing: {
    statModifiers(_augment, mechanics, ctx) {
      return grantAll(ctx, { omnivamp: Number(mechanics.omnivamp ?? 0.12) });
    },
  },
  critRune: {
    statModifiers(_augment, mechanics, ctx) {
      return grantAll(ctx, { critChance: Number(mechanics.critChance ?? 0.01) });
    },
  },
  bodyguardTraining: {
    statModifiers(_augment, mechanics, ctx) {
      const amount = Number(mechanics.base ?? 15) + Number(mechanics.perLevel ?? 2) * ctx.playerLevel;
      return grantAll(ctx, { armor: amount, magicResist: amount });
    },
  },
  cyberneticImplants: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        hp: Number(mechanics.hp ?? 100),
        percent: { damage: Number(mechanics.damage ?? 0.15) },
      };
      return teamUnits(ctx).filter((unit) => unit.items.length > 0).map((unit) => ({ unit, modifier }));
    },
  },
  cyberneticUplink: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = { hp: Number(mechanics.hp ?? 100), manaRegen: Number(mechanics.manaRegen ?? 2) };
      return teamUnits(ctx).filter((unit) => unit.items.length > 0).map((unit) => ({ unit, modifier }));
    },
  },
  findYourCenter: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        damageAmp: Number(mechanics.damageAmp ?? 0.15),
        percent: { hp: Number(mechanics.maxHealthPercent ?? 0.25) },
      };
      return teamUnits(ctx).filter(isCenterFront).map((unit) => ({ unit, modifier }));
    },
  },
  twinGuardians: {
    statModifiers(_augment, mechanics, ctx) {
      const front = teamUnits(ctx).filter(isFrontTwoRows);
      if (front.length !== 2) return [];
      const modifier: StatModifier = {
        hp: Number(mechanics.hp ?? 100),
        armor: Number(mechanics.armor ?? 35),
        magicResist: Number(mechanics.magicResist ?? 35),
      };
      return front.map((unit) => ({ unit, modifier }));
    },
  },
  verticality: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = teamUnits(ctx);
      return roster.map((unit) => {
        const shared = roster.filter((other) => other.id !== unit.id && other.traits.some((trait) => unit.traits.includes(trait))).length;
        return {
          unit,
          modifier: {
            armor: Number(mechanics.armor ?? 1.5) * shared,
            magicResist: Number(mechanics.magicResist ?? 1.5) * shared,
            percent: {
              damage: Number(mechanics.damage ?? 0.01) * shared,
              abilityPower: Number(mechanics.abilityPower ?? 0.01) * shared,
            },
          },
        };
      });
    },
  },
  focusedFire: {
    statModifiers(_augment, mechanics, ctx) {
      return grantAll(ctx, { percent: { damage: Number(mechanics.damage ?? 0.1) } });
    },
    onUpdate(augment, mechanics, ctx) {
      const interval = Number(mechanics.interval ?? 5);
      const stacks = Math.floor((ctx.time + 1e-9) / interval);
      const key = `aug:${augment.id}:focused`;
      const applied = ctx.state.get(key) ?? 0;
      if (stacks <= applied) return;
      const rate = Number(mechanics.perInterval ?? 0.04);
      for (const unit of teamUnits(ctx)) {
        const base = unit.championState[`aug:${augment.id}:baseDamage`] ?? unit.stats.damage;
        unit.championState[`aug:${augment.id}:baseDamage`] = base;
        addDynamicDamage(unit, base * rate * (stacks - applied));
      }
      ctx.state.set(key, stacks);
    },
  },
  delayedDamageAmp: {
    onUpdate(augment, mechanics, ctx) {
      if (ctx.time + 1e-9 < Number(mechanics.delay ?? 12)) return;
      if (!once(ctx, `aug:${augment.id}:fired`)) return;
      const amount = Number(mechanics.damageAmp ?? 0.2);
      for (const unit of teamUnits(ctx)) unit.stats.damageAmp = (unit.stats.damageAmp ?? 0) + amount;
    },
  },
  espresso: {
    statModifiers(_augment, mechanics, ctx) {
      return grantAll(ctx, { percent: { attackSpeed: Number(mechanics.attackSpeed ?? 0.1) } });
    },
    onUpdate(augment, mechanics, ctx) {
      if (ctx.time + 1e-9 < Number(mechanics.delay ?? 12)) return;
      if (!once(ctx, `aug:${augment.id}:fired`)) return;
      const bonus = Number(mechanics.bonusAfterDelay ?? 0.2);
      for (const unit of teamUnits(ctx)) unit.stats.attackSpeed += unit.baseAttackSpeed * bonus;
    },
  },
  cryMeARiver: {
    statModifiers(_augment, mechanics, ctx) {
      return grantAll(ctx, { manaRegen: Number(mechanics.manaRegen ?? 1) });
    },
    onUpdate(augment, mechanics, ctx) {
      if (ctx.time + 1e-9 < Number(mechanics.delay ?? 12)) return;
      if (!once(ctx, `aug:${augment.id}:fired`)) return;
      const extra = Number(mechanics.extraAfterDelay ?? 2);
      for (const unit of teamUnits(ctx)) unit.stats.manaRegen += extra;
    },
  },
  earlyLearnings: {
    statModifiers(_augment, mechanics, ctx) {
      return teamUnits(ctx).map((unit) => {
        const double = ctx.dataset.champions[unit.championId]?.cost === 1;
        const factor = double ? 2 : 1;
        return {
          unit,
          modifier: {
            percent: {
              damage: Number(mechanics.damage ?? 0.03) * factor,
              abilityPower: Number(mechanics.abilityPower ?? 0.03) * factor,
            },
          },
        };
      });
    },
  },
  lateGameScaling: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        percent: { hp: Number(mechanics.hpPercent ?? 0.12), attackSpeed: Number(mechanics.attackSpeed ?? 0.12) },
      };
      return teamUnits(ctx).filter((unit) => ctx.dataset.champions[unit.championId]?.cost === 5).map((unit) => ({ unit, modifier }));
    },
  },
  gildedSteel: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = teamUnits(ctx);
      if (!roster.some((unit) => ctx.dataset.champions[unit.championId]?.cost === 5)) return [];
      return roster
        .filter((unit) => (ctx.dataset.champions[unit.championId]?.cost ?? 5) <= 4)
        .map((unit) => ({ unit, modifier: { damageReduction: Number(mechanics.damageReduction ?? 0.08) } }));
    },
  },
  jeweledLotus: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = { critChance: Number(mechanics.critChance ?? 0.15) };
      if (mechanics.critMultiplier !== undefined) modifier.critMultiplier = Number(mechanics.critMultiplier);
      return grantAll(ctx, modifier);
    },
    precision(unit, _augment, _mechanics, ctx) {
      return unit.team === ctx.team;
    },
  },
  legionOfThrees: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        hp: Number(mechanics.hp ?? 150),
        percent: { attackSpeed: Number(mechanics.attackSpeed ?? 0.12) },
      };
      return teamUnits(ctx)
        .filter((unit) => ctx.dataset.champions[unit.championId]?.cost === 3 || hasEmblem(unit, ctx.dataset))
        .map((unit) => ({ unit, modifier }));
    },
  },
  plotArmor: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = {
        armor: Number(mechanics.baseArmor ?? 10),
        magicResist: Number(mechanics.baseMagicResist ?? 10),
      };
      return grantAll(ctx, modifier);
    },
    onUpdate(augment, mechanics, ctx) {
      for (const unit of teamUnits(ctx)) {
        if (unit.hp > unit.stats.hp * 0.5) continue;
        const key = `aug:${augment.id}:${unit.id}:toggled`;
        if (ctx.state.get(key)) continue;
        ctx.state.set(key, 1);
        unit.stats.armor += Number(mechanics.bonusArmor ?? 30);
        unit.stats.magicResist += Number(mechanics.bonusMagicResist ?? 30);
      }
    },
  },
  doubleTrouble: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = teamUnits(ctx);
      const counts = new Map<string, number>();
      for (const unit of roster) counts.set(unit.championId, (counts.get(unit.championId) ?? 0) + 1);
      const modifier: StatModifier = {
        armor: Number(mechanics.armor ?? 30),
        magicResist: Number(mechanics.magicResist ?? 30),
        percent: { damage: Number(mechanics.damage ?? 0.3), abilityPower: Number(mechanics.abilityPower ?? 0.3) },
      };
      return roster.filter((unit) => counts.get(unit.championId) === 2).map((unit) => ({ unit, modifier }));
    },
  },
  soloPlate: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = teamUnits(ctx);
      return roster
        .filter((unit) => unit.items.some((itemId) => ctx.dataset.items[itemId]?.armorPerTargetingEnemy) && aloneInRow(unit, roster))
        .map((unit) => ({ unit, modifier: { percent: { hp: Number(mechanics.maxHealthPercent ?? 0.17) } } }));
    },
  },
  traitMemberStats: {
    statModifiers(_augment, mechanics, ctx) {
      const trait = String(mechanics.trait ?? "");
      const modifier: StatModifier = {
        percent: { damage: Number(mechanics.damage ?? 0), abilityPower: Number(mechanics.abilityPower ?? 0) },
      };
      return teamUnits(ctx).filter((unit) => unit.traits.includes(trait)).map((unit) => ({ unit, modifier }));
    },
  },
  corrosion: {
    onUpdate(augment, mechanics, ctx) {
      const interval = Number(mechanics.interval ?? 2);
      const ticks = Math.floor((ctx.time + 1e-9) / interval);
      const key = `aug:${augment.id}:ticks`;
      const applied = ctx.state.get(key) ?? 0;
      if (ticks <= applied) return;
      const amount = Number(mechanics.amount ?? 3) * (ticks - applied);
      for (const enemy of faceOffUnits(ctx)) {
        if (!isFrontTwoRows(enemy)) continue;
        enemy.stats.armor = Math.max(0, enemy.stats.armor - amount);
        enemy.stats.magicResist = Math.max(0, enemy.stats.magicResist - amount);
      }
      ctx.state.set(key, ticks);
    },
  },
  arcaneViktory: {
    onUpdate(augment, mechanics, ctx) {
      const first = Number(mechanics.firstDelay ?? 8);
      const second = Number(mechanics.secondDelay ?? 18);
      const duration = Number(mechanics.stunDuration ?? 1.5);
      for (const [tag, delay] of [["first", first], ["second", second]] as const) {
        if (ctx.time + 1e-9 < delay) continue;
        if (!once(ctx, `aug:${augment.id}:${tag}`)) continue;
        for (const enemy of faceOffUnits(ctx)) ctx.applyStatus?.(enemy, "stun", null, duration, 1);
      }
    },
  },
  theDrop: {
    onUpdate(augment, mechanics, ctx) {
      if (ctx.time + 1e-9 < Number(mechanics.delay ?? 12)) return;
      if (!once(ctx, `aug:${augment.id}:fired`)) return;
      const roster = teamUnits(ctx);
      const source = roster[0];
      if (!source) return;
      const healPercent = Number(mechanics.healPercent ?? 0.12);
      for (const unit of roster) ctx.heal?.(unit, unit, unit.stats.hp * healPercent, "augment");
      const damagePercent = Number(mechanics.enemyDamagePercent ?? 0.08);
      for (const enemy of faceOffUnits(ctx)) {
        ctx.damage?.(source, enemy, enemy.stats.hp * damagePercent, "true", "The Drop");
      }
    },
  },
  glassCannon: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier: StatModifier = { damageAmp: Number(mechanics.damageAmp ?? 0.16) };
      return teamUnits(ctx).filter(isBackRow).map((unit) => ({ unit, modifier }));
    },
    onCombatStart(_augment, mechanics, ctx) {
      const ratio = Number(mechanics.startHealthPercent ?? 0.8);
      for (const unit of teamUnits(ctx)) if (isBackRow(unit)) unit.hp = Math.round(unit.stats.hp * ratio);
    },
  },
  standUnited: {
    statModifiers(_augment, mechanics, ctx) {
      const count = activeTraitIds(ctx).length;
      const amount = Number(mechanics.perTrait ?? 0.02) * count;
      return grantAll(ctx, { percent: { damage: amount, abilityPower: amount } });
    },
  },
  bronzeForLife: {
    statModifiers(_augment, mechanics, ctx) {
      const count = activeTraitIds(ctx, true).length;
      const modifier: StatModifier = { damageAmp: Number(mechanics.perTrait ?? 0.03) * count };
      if (mechanics.armorPerTrait !== undefined) {
        modifier.armor = Number(mechanics.armorPerTrait) * count;
        modifier.magicResist = Number(mechanics.armorPerTrait) * count;
      }
      return grantAll(ctx, modifier);
    },
  },
  knowYourEnemy: {
    statModifiers(_augment, mechanics, ctx) {
      const own = new Set(activeTraitIds(ctx));
      const opponentRoster = faceOffUnits(ctx);
      const opponentTraits = new Set(opponentRoster.flatMap((unit) => unit.traits));
      const shared = [...own].some((traitId) => opponentTraits.has(traitId));
      return grantAll(ctx, { damageAmp: Number(shared ? mechanics.sharedDamageAmp ?? 0.15 : mechanics.damageAmp ?? 0.08) });
    },
  },
  wandOverflow: {
    statModifiers(_augment, mechanics, ctx) {
      const perRod = Number(mechanics.attackSpeedPerRod ?? 0.05);
      return teamUnits(ctx)
        .map((unit) => ({
          unit,
          rods: unit.items.filter((itemId) => ctx.dataset.items[itemId]?.name === "Needlessly Large Rod").length,
        }))
        .filter((entry) => entry.rods > 0)
        .map((entry) => ({ unit: entry.unit, modifier: { percent: { attackSpeed: perRod * entry.rods } } }));
    },
  },
  healingOrbs: {
    onUnitDeath(deadUnit, _augment, mechanics, ctx) {
      if (deadUnit.team === ctx.team) return;
      const roster = teamUnits(ctx);
      if (!roster.length) return;
      const nearby = roster.filter((unit) => distance(unit.position, deadUnit.position) <= 2);
      const pool = nearby.length ? nearby : roster;
      const ally = pool.sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || distance(a.position, deadUnit.position) - distance(b.position, deadUnit.position) || a.id.localeCompare(b.id))[0];
      if (ally) ctx.heal?.(ally, ally, Number(mechanics.heal ?? 250), "augment");
    },
  },
  groupHug: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
      const amount = Number(mechanics.amount ?? 7);
      const grants: AugmentStatGrant[] = [];
      for (const unit of roster) {
        const adjacent = roster.filter((other) => other.id !== unit.id && distance(unit.position, other.position) <= 1).length;
        if (adjacent === 0) continue;
        grants.push({ unit, modifier: { armor: amount * adjacent, magicResist: amount * adjacent } });
      }
      return grants;
    },
  },
  challengerGrace: {
    onCombatStart(_augment, mechanics, ctx) {
      const bonus = Number(mechanics.attackSpeed ?? 0.3);
      for (const unit of ctx.units) {
        if (unit.team !== ctx.team || !isAlive(unit)) continue;
        const gain = unit.baseAttackSpeed * bonus;
        unit.stats.attackSpeed += gain;
        unit.championState["augment:challengerGrace:gain"] = gain;
      }
      ctx.state.set(`augment:challengerGrace:${ctx.team}:expires`, Number(mechanics.duration ?? 4));
    },
    onUpdate(augment, _mechanics, ctx) {
      const key = `augment:challengerGrace:${ctx.team}:expired`;
      if (ctx.state.get(key)) return;
      const expires = ctx.state.get(`augment:challengerGrace:${ctx.team}:expires`) ?? Infinity;
      if (ctx.time + 1e-9 < expires) return;
      ctx.state.set(key, 1);
      for (const unit of ctx.units) {
        if (unit.team !== ctx.team) continue;
        const gain = unit.championState["augment:challengerGrace:gain"] ?? 0;
        unit.stats.attackSpeed = Math.max(0.1, unit.stats.attackSpeed - gain);
      }
      void augment;
    },
  },
  fighterFlight: {
    onUpdate(augment, mechanics, ctx) {
      const rate = Number(mechanics.attackSpeed ?? 0.1);
      for (const unit of teamUnits(ctx)) {
        if (!/Fighter|Assassin/i.test(unit.role)) continue;
        const low = unit.hp <= unit.stats.hp * 0.5;
        const key = `aug:${augment.id}:extra`;
        const applied = unit.championState[key] ?? 0;
        const target = low ? unit.baseAttackSpeed * rate * 2 : unit.baseAttackSpeed * rate;
        if (Math.abs(target - applied) > 1e-9) {
          unit.stats.attackSpeed += target - applied;
          unit.championState[key] = target;
        }
      }
    },
  },
  clockwork: {
    onUpdate(augment, mechanics, ctx) {
      const interval = Number(mechanics.interval ?? 3);
      const ticks = Math.floor((ctx.time + 1e-9) / interval);
      const key = `aug:${augment.id}:ticks`;
      const applied = ctx.state.get(key) ?? 0;
      if (ticks <= applied) return;
      const rate = Number(mechanics.attackSpeed ?? 0.12);
      for (const unit of teamUnits(ctx)) {
        unit.stats.attackSpeed += unit.baseAttackSpeed * rate * (ticks - applied);
      }
      ctx.state.set(key, ticks);
    },
  },
  retribution: {
    statModifiers(_augment, mechanics, ctx) {
      const modifier = { critChance: Number(mechanics.critChance ?? 0.15) };
      return teamUnits(ctx)
        .filter((unit) => unit.items.some((itemId) => /HandOfJustice/i.test(itemId)))
        .map((unit) => ({ unit, modifier }));
    },
    precision(unit, _augment, _mechanics, ctx) {
      return unit.team === ctx.team && unit.items.some((itemId) => /HandOfJustice/i.test(itemId));
    },
  },
  holdTheLine: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
      const frontRow = (unit: UnitRuntime) => (ctx.team === 0 ? unit.position.row === 4 : unit.position.row === 3);
      const backTwoRows = (unit: UnitRuntime) => (ctx.team === 0 ? unit.position.row >= 6 : unit.position.row <= 1);
      const frontCount = roster.filter(frontRow).length;
      if (frontCount === 0) return [];
      const amount = Number(mechanics.perFront ?? 0.11) * frontCount;
      return roster.filter(backTwoRows).map((unit) => ({
        unit,
        modifier: { percent: { damage: amount, abilityPower: amount } },
      }));
    },
  },
  soulAwakening: {
    onUpdate(augment, mechanics, ctx) {
      const stacks = Math.min(10, Math.floor(ctx.time + 1e-9));
      const key = `aug:${augment.id}:stacks:${ctx.team}`;
      const applied = ctx.state.get(key) ?? 0;
      if (stacks <= applied) return;
      const perStack = Number(mechanics.perStack ?? 0.015);
      for (const unit of teamUnits(ctx)) {
        const baseKey = `aug:${augment.id}:base:${unit.id}`;
        const baseDamage = unit.championState[baseKey] ?? unit.stats.damage;
        const baseApKey = `${baseKey}:ap`;
        const baseAp = unit.championState[baseApKey] ?? unit.stats.abilityPower;
        unit.championState[baseKey] = baseDamage;
        unit.championState[baseApKey] = baseAp;
        // store applied ratio separately per unit to preserve other buffs
        const unitKey = `aug:${augment.id}:applied:${unit.id}`;
        const prev = unit.championState[unitKey] ?? 0;
        const next = stacks * perStack;
        addDynamicDamage(unit, baseDamage * (next - prev));
        addDynamicAbilityPower(unit, baseAp * (next - prev));
        unit.championState[unitKey] = next;
        if (stacks >= 10 && !unit.championState[`aug:${augment.id}:max`]) {
          unit.championState[`aug:${augment.id}:max`] = 1;
          unit.stats.damageAmp = (unit.stats.damageAmp ?? 0) + Number(mechanics.maxBonus ?? 0.1);
        }
      }
      ctx.state.set(key, stacks);
    },
  },
  strangeDuet: {
    statModifiers(_augment, mechanics, ctx) {
      const roster = ctx.units.filter((unit) => unit.team === ctx.team && isAlive(unit));
      const adjacency = new Map<string, string[]>();
      for (const unit of roster) {
        adjacency.set(unit.id, roster.filter((other) => other.id !== unit.id && distance(unit.position, other.position) <= 1).map((other) => other.id));
      }
      const pairIds = new Set<string>();
      const visited = new Set<string>();
      for (const unit of roster) {
        if (visited.has(unit.id)) continue;
        const component: string[] = [];
        const queue = [unit.id];
        visited.add(unit.id);
        while (queue.length) {
          const current = queue.shift()!;
          component.push(current);
          for (const neighbor of adjacency.get(current) ?? []) {
            if (visited.has(neighbor)) continue;
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
        if (component.length === 2) for (const id of component) pairIds.add(id);
      }
      const modifier = {
        damageReduction: Number(mechanics.durability ?? 0.03),
        damageAmp: Number(mechanics.damageAmp ?? 0.05),
      };
      return roster.filter((unit) => pairIds.has(unit.id)).map((unit) => ({ unit, modifier }));
    },
  },
  sweetTreats: {
    statModifiers(_augment, mechanics, ctx) {
      const items = teamUnits(ctx).reduce((total, unit) => total + unit.items.length, 0);
      const bonus = Number(mechanics.hpPerItem ?? 16) * items;
      if (bonus <= 0) return [];
      return teamUnits(ctx).map((unit) => ({ unit, modifier: { hp: bonus } }));
    },
  },
  itemOverflow: {
    statModifiers(_augment, mechanics, ctx) {
      const itemPattern = new RegExp(String(mechanics.itemPattern ?? "BFSword"));
      const modifier = mechanics.mode === "health"
        ? { hp: Number(mechanics.amount ?? 85) }
        : { percent: { attackSpeed: Number(mechanics.amount ?? 0.04) } };
      const grants: AugmentStatGrant[] = [];
      for (const unit of teamUnits(ctx)) {
        const count = unit.items.filter((itemId) => itemPattern.test(itemId)).length;
        if (count <= 0) continue;
        const scaled = mechanics.mode === "health"
          ? { hp: Number(mechanics.amount ?? 85) * count }
          : { percent: { attackSpeed: Number(mechanics.amount ?? 0.04) * count } };
        grants.push({ unit, modifier: scaled as StatModifier });
      }
      void modifier;
      return grants;
    },
  },
  baronsLair: {
    onUpdate(augment, mechanics, ctx) {
      if (ctx.time + 1e-9 < 8) return;
      const stacks = Math.floor(ctx.time - 8 + 1e-9) + 1;
      const key = `aug:${augment.id}:stacks:${ctx.team}`;
      const applied = ctx.state.get(key) ?? 0;
      if (stacks <= applied) return;
      const rate = Number(mechanics.perSecond ?? 0.04);
      for (const unit of teamUnits(ctx)) {
        const baseKey = `aug:${augment.id}:base:${unit.id}`;
        const baseDamage = unit.championState[baseKey] ?? unit.stats.damage;
        const baseApKey = `${baseKey}:ap`;
        const baseAp = unit.championState[baseApKey] ?? unit.stats.abilityPower;
        unit.championState[baseKey] = baseDamage;
        unit.championState[baseApKey] = baseAp;
        const prev = unit.championState[`aug:${augment.id}:applied:${unit.id}`] ?? 0;
        const next = rate * stacks;
        addDynamicDamage(unit, baseDamage * (next - prev));
        addDynamicAbilityPower(unit, baseAp * (next - prev));
        unit.championState[`aug:${augment.id}:applied:${unit.id}`] = next;
      }
      ctx.state.set(key, stacks);
    },
  },
  goldenDragon: {
    statModifiers(_augment, mechanics, ctx) {
      // The +1 team slot is a setup constraint; combat stats are modeled.
      return teamUnits(ctx)
        .filter((unit) => unit.items.some((itemId) => /MogulsMail/.test(itemId)))
        .map((unit) => ({
          unit,
          modifier: {
            hp: Number(mechanics.hp ?? 600),
            damageReduction: Number(mechanics.durability ?? 0.15),
          },
        }));
    },
  },
  itsMeBaby: {
    statModifiers(_augment, mechanics, ctx) {
      const target = teamUnits(ctx).find((unit) => (ctx.team === 0
        ? unit.position.col === 6 && unit.position.row === 7
        : unit.position.col === 0 && unit.position.row === 0));
      if (!target) return [];
      return [{
        unit: target,
        modifier: {
          damageAmp: Number(mechanics.damageAmp ?? 0.15),
          percent: { attackSpeed: Number(mechanics.attackSpeed ?? 0.15) },
        },
      }];
    },
  },
  madScience: {
    statModifiers(_augment, _mechanics, ctx) {
      return teamUnits(ctx).map((unit) => {
        const hash = [...unit.id].reduce((total, char) => total + char.charCodeAt(0), 0);
        if (hash % 2 === 0) {
          return {
            unit,
            modifier: { percent: { hp: 0.12, damage: 0.20, abilityPower: 0.20 } },
          };
        }
        return {
          unit,
          modifier: { damageReduction: 0.11, percent: { attackSpeed: 0.20 } },
        };
      });
    },
  },
  spiritOfRedemption: {
    onUpdate(augment, mechanics, ctx) {
      const holders = teamUnits(ctx).filter((unit) => unit.items.some((itemId) => /SpiritVisage/i.test(itemId)));
      if (!holders.length) return;
      const interval = Number(mechanics.interval ?? 5);
      const key = `aug:${augment.id}:next:${ctx.team}`;
      let next = ctx.state.get(key) ?? interval;
      while (next <= ctx.time + 1e-9) {
        for (const holder of holders) {
          for (const ally of teamUnits(ctx)) {
            if (distance(holder.position, ally.position) > 1) continue;
            ctx.heal?.(holder, ally, Math.max(0, ally.stats.hp - ally.hp) * Number(mechanics.healPercent ?? 0.08), "spirit of redemption");
          }
        }
        next += interval;
      }
      ctx.state.set(key, next);
    },
  },
  submitToThePit: {
    onUpdate(augment, mechanics, ctx) {
      const ticks = Math.floor(ctx.time + 1e-9);
      const key = `aug:${augment.id}:ticks:${ctx.team}`;
      const applied = ctx.state.get(key) ?? 0;
      if (ticks <= applied) return;
      const rate = Number(mechanics.perSecond ?? 0.03);
      for (const unit of teamUnits(ctx)) {
        const inPit = ctx.team === 0 ? unit.position.row === 4 || unit.position.row === 5 : unit.position.row === 2 || unit.position.row === 3;
        if (!inPit) continue;
        const baseKey = `aug:${augment.id}:base:${unit.id}`;
        const baseDamage = unit.championState[baseKey] ?? unit.stats.damage;
        const baseApKey = `${baseKey}:ap`;
        const baseAp = unit.championState[baseApKey] ?? unit.stats.abilityPower;
        unit.championState[baseKey] = baseDamage;
        unit.championState[baseApKey] = baseAp;
        const unitKey = `aug:${augment.id}:applied:${unit.id}`;
        const prev = unit.championState[unitKey] ?? 0;
        const next = rate * ticks;
        addDynamicDamage(unit, baseDamage * (next - prev));
        addDynamicAbilityPower(unit, baseAp * (next - prev));
        unit.championState[unitKey] = next;
      }
      ctx.state.set(key, ticks);
    },
  },
  battleOfTheBands: {
    statModifiers(_augment, mechanics, ctx) {
      const bands = activeTraitIds(ctx).filter((traitId) => /band/i.test(ctx.dataset.traits[traitId]?.name ?? ""));
      if (bands.length < 2) return [];
      const percent = Number(mechanics.percent ?? 0.18);
      return grantAll(ctx, { percent: { damage: percent, abilityPower: percent } });
    },
  },
  electrocharge: {
    statModifiers(_augment, _mechanics, ctx) {
      return grantAll(ctx, {});
    },
    onDamageTaken(target, _source, _amount, isAttack, augment, mechanics, ctx) {
      if (!isAttack || !isAlive(target)) return;
      const key = `aug:${augment.id}:attacks:${target.id}`;
      const attacks = (target.championState[key] ?? 0) + 1;
      if (attacks < Number(mechanics.every ?? 4)) {
        target.championState[key] = attacks;
        return;
      }
      target.championState[key] = 0;
      const cooldownKey = `aug:${augment.id}:cooldown:${target.id}`;
      if ((target.championState[cooldownKey] ?? -Infinity) > ctx.time + 1e-9) return;
      target.championState[cooldownKey] = ctx.time + Number(mechanics.cooldown ?? 1);
      // Stage is approximated from player level because combat options carry level, not stage.
      const stage = Math.max(2, Math.min(6, Math.ceil(ctx.playerLevel / 2)));
      const base = Number(mechanics.base ?? 25);
      const max = Number(mechanics.max ?? 80);
      const amount = base + (max - base) * ((stage - 2) / 4);
      const enemies = ctx.units.filter((unit) => unit.team !== ctx.team && isAlive(unit) && distance(unit.position, target.position) <= Number(mechanics.radius ?? 1));
      for (const enemy of enemies) ctx.damage?.(target, enemy, amount, "magic", "Electrocharge");
    },
  },
  theTower: {
    onUpdate(augment, mechanics, ctx) {
      const interval = Number(mechanics.interval ?? 4);
      const ticks = Math.floor((ctx.time + 1e-9) / interval);
      const key = `aug:${augment.id}:ticks`;
      const applied = ctx.state.get(key) ?? 0;
      if (ticks <= applied) return;
      const source = teamUnits(ctx)[0];
      if (!source) return;
      const targets = faceOffUnits(ctx)
        .sort((a, b) => distance(source.position, a.position) - distance(source.position, b.position) || a.id.localeCompare(b.id))
        .slice(0, Number(mechanics.targets ?? 3));
      const percent = Number(mechanics.percentMaxHealth ?? 0.05);
      for (let tick = applied; tick < ticks; tick += 1) {
        for (const enemy of targets) ctx.damage?.(source, enemy, enemy.stats.hp * percent, "true", "The Tower");
      }
      ctx.state.set(key, ticks);
    },
  },
  ourHeartsAligned: {
    onCast(source, augment, mechanics, ctx) {
      if (!source.traits.includes("Ionic Spark")) return;
      const key = `aug:${augment.id}:mana`;
      let total = (ctx.state.get(key) ?? 0) + source.stats.mana;
      const threshold = Number(mechanics.manaThreshold ?? 650);
      while (total >= threshold) {
        total -= threshold;
        const percent = Number(mechanics.shieldPercent ?? 0.10);
        const duration = Number(mechanics.duration ?? 6);
        for (const unit of teamUnits(ctx).filter((ally) => ally.traits.includes("Ionic Spark"))) {
          ctx.shield?.(source, unit, unit.stats.hp * percent, duration);
        }
      }
      ctx.state.set(key, total);
    },
  },
  deadlierBlades: {
    onKill(source) {
      if (!source.items.some((itemId) => /Deathblade/i.test(itemId))) return;
      source.stats.damage *= 1.01;
    },
  },
  deadlierCaps: {
    onKill(source) {
      if (!source.items.some((itemId) => /Rabadon|Deathcap/i.test(itemId))) return;
      source.stats.abilityPower *= 1.01;
      source.stats.manaRegen += 1;
    },
  },
  lightUpTheSky: {
    onUpdate(augment, mechanics, ctx) {
      const interval = Number(mechanics.interval ?? 3);
      const ticks = Math.floor((ctx.time + 1e-9) / interval);
      const key = `aug:${augment.id}:ticks`;
      const applied = ctx.state.get(key) ?? 0;
      if (ticks <= applied) return;
      const source = teamUnits(ctx)[0];
      if (!source) return;
      const ionicCount = teamUnits(ctx).filter((unit) => unit.traits.includes("Ionic Spark")).length;
      const percent = Number(mechanics.basePercent ?? 0.05) + Number(mechanics.perIonic ?? 0.01) * ionicCount;
      const targets = faceOffUnits(ctx).sort((a, b) => b.stats.hp - a.stats.hp || a.id.localeCompare(b.id)).slice(0, Number(mechanics.targets ?? 3));
      for (let tick = applied; tick < ticks; tick += 1) {
        for (const enemy of targets) ctx.damage?.(source, enemy, enemy.stats.hp * percent, "magic", "Light up the Sky");
      }
      ctx.state.set(key, ticks);
    },
  },
};

function mechanicsFor(dataset: EngineDataset, augmentId: string): { augment: AugmentDefinition; mechanics: TraitMechanics; hook: AugmentHook } | null {
  const augment = dataset.augments[augmentId];
  const mechanics = augment?.mechanics;
  if (!mechanics) return null;
  const hook = AUGMENT_HOOKS[mechanics.kind];
  if (!hook) return null;
  return { augment, mechanics, hook };
}

function contextFor(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  playerLevel: number,
  time: number,
  state: Map<string, number>,
  callbacks?: Partial<Pick<AugmentHookContext, "applyStatus" | "heal" | "damage" | "shield">>,
): AugmentHookContext {
  return { dataset, units, team, time, state, playerLevel, ...callbacks };
}

export function augmentStatModifiers(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
): AugmentStatGrant[] {
  const grants: AugmentStatGrant[] = [];
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.statModifiers) continue;
    grants.push(...entry.hook.statModifiers(entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, 0, new Map())));
  }
  return grants;
}

export function augmentHasPrecision(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  unit: UnitRuntime,
  augmentIds: readonly string[],
): boolean {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.precision) continue;
    const ctx = contextFor(dataset, units, unit.team, 1, 0, new Map());
    if (entry.hook.precision(unit, entry.augment, entry.mechanics, ctx)) return true;
  }
  return false;
}

export function updateAugmentCombatStart(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  state: Map<string, number>,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onCombatStart) continue;
    entry.hook.onCombatStart(entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, 0, state));
  }
}

export function onAugmentUnitDeath(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  deadUnit: UnitRuntime,
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  state: Map<string, number>,
  callbacks: Pick<AugmentHookContext, "applyStatus" | "heal" | "damage" | "shield">,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onUnitDeath) continue;
    entry.hook.onUnitDeath(deadUnit, entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, 0, state, callbacks));
  }
}

export function updateAugmentMechanics(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  time: number,
  state: Map<string, number>,
  callbacks: Pick<AugmentHookContext, "applyStatus" | "heal" | "damage" | "shield">,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onUpdate) continue;
    entry.hook.onUpdate(entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, time, state, callbacks));
  }
}

export function onAugmentCast(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  time: number,
  state: Map<string, number>,
  source: UnitRuntime,
  callbacks: Pick<AugmentHookContext, "shield">,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onCast) continue;
    entry.hook.onCast(source, entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, time, state, callbacks));
  }
}

export function onAugmentDamageTaken(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  time: number,
  state: Map<string, number>,
  target: UnitRuntime,
  source: UnitRuntime,
  amount: number,
  isAttack: boolean,
  callbacks: Pick<AugmentHookContext, "damage">,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onDamageTaken) continue;
    entry.hook.onDamageTaken(target, source, amount, isAttack, entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, time, state, callbacks));
  }
}

export function onAugmentKill(
  dataset: EngineDataset,
  units: readonly UnitRuntime[],
  team: Team,
  augmentIds: readonly string[],
  playerLevel: number,
  time: number,
  state: Map<string, number>,
  source: UnitRuntime,
  victim: UnitRuntime,
): void {
  for (const augmentId of augmentIds) {
    const entry = mechanicsFor(dataset, augmentId);
    if (!entry?.hook.onKill) continue;
    entry.hook.onKill(source, victim, entry.augment, entry.mechanics, contextFor(dataset, units, team, playerLevel, time, state));
  }
}
