import { distance, inBounds, key } from "../hex.ts";
import { augmentStatModifiers } from "../augments/registry.ts";
import { traitStatModifiers } from "../traits/registry.ts";
import { addTimedShield } from "./shields.ts";
import type {
  ChampionDefinition,
  CombatStats,
  EngineDataset,
  StatModifier,
  StarLevel,
  TraitDefinition,
  UnitRuntime,
  UnitSetup,
  SimulationOptions,
} from "../types.ts";

const STAR_HP = [1, 1.8, 3.24] as const;
const STAT_PROPERTIES = [
  "hp",
  "damage",
  "attackSpeed",
  "armor",
  "magicResist",
  "range",
  "critChance",
  "critMultiplier",
  "initialMana",
  "mana",
  "abilityPower",
  "manaRegen",
  "damageAmp",
  "damageReduction",
  "vulnerable",
  "omnivamp",
  "dodgeChance",
] as const;

function baseStats(champion: ChampionDefinition, star: StarLevel): CombatStats {
  const source = champion.stats;
  const damage = champion.damageByStar === undefined
    ? source.damage
    : typeof champion.damageByStar === "number"
      ? champion.damageByStar
      : (champion.damageByStar[star - 1] ?? source.damage);
  const stats: CombatStats = {
    hp: source.hp * STAR_HP[star - 1]!,
    damage,
    attackSpeed: source.attackSpeed,
    armor: source.armor,
    magicResist: source.magicResist,
    range: source.range,
    critChance: source.critChance,
    critMultiplier: source.critMultiplier,
    initialMana: source.initialMana,
    mana: source.mana,
    abilityPower: source.abilityPower,
    manaRegen: source.manaRegen + (champion.manaRegenOverride ?? 0),
  };
  for (const property of ["damageAmp", "damageReduction", "vulnerable", "omnivamp", "dodgeChance"] as const) {
    if (source[property] !== undefined) stats[property] = source[property];
  }
  return stats;
}

export function applyModifier(
  stats: CombatStats,
  modifier: StatModifier | undefined,
  percent: Partial<CombatStats> = {},
): void {
  if (!modifier) return;
  for (const property of STAT_PROPERTIES) {
    const value = modifier[property];
    if (typeof value === "number") stats[property] = (stats[property] ?? 0) + value;
    const percentage = modifier.percent?.[property];
    if (typeof percentage === "number") percent[property] = (percent[property] ?? 0) + percentage;
  }
}

export function applyItemStatMultipliers(stats: CombatStats, items: readonly string[], dataset: EngineDataset): { adMultiplier: number; apMultiplier: number } {
  let adMultiplier = 1;
  let apMultiplier = 1;
  for (const itemId of items) {
    const item = dataset.items[itemId];
    if (!item) continue;
    adMultiplier *= item.adMultiplier ?? 1;
    apMultiplier *= item.apMultiplier ?? 1;
  }
  if (adMultiplier !== 1) stats.damage = Math.round(stats.damage * adMultiplier);
  if (apMultiplier !== 1) stats.abilityPower = Math.round(stats.abilityPower * apMultiplier);
  return { adMultiplier, apMultiplier };
}

// Dynamic AD/AP stacks (Items, augments, passives) still go through Deathblade/Rabadon multipliers.
export function addDynamicDamage(unit: UnitRuntime, amount: number): void {
  unit.stats.damage += amount * (unit.adMultiplier ?? 1);
}

export function addDynamicAbilityPower(unit: UnitRuntime, amount: number): void {
  unit.stats.abilityPower += amount * (unit.apMultiplier ?? 1);
}

export function finalizeStats(stats: CombatStats, percent: Partial<CombatStats>): void {
  for (const property of STAT_PROPERTIES) {
    const value = percent[property];
    if (typeof value === "number") stats[property] = (stats[property] ?? 0) * (1 + value);
  }
  stats.hp = Math.max(1, Math.round(stats.hp));
  stats.damage = Math.max(0, Math.round(stats.damage));
  stats.attackSpeed = Math.max(0.1, Math.round(stats.attackSpeed * 100) / 100);
  stats.armor = Math.max(0, Math.round(stats.armor));
  stats.magicResist = Math.max(0, Math.round(stats.magicResist));
  stats.range = Math.max(1, stats.range);
  stats.critChance = Math.max(0, Math.min(1, stats.critChance));
  stats.critMultiplier = Math.max(1, stats.critMultiplier);
  stats.abilityPower = Math.max(0, Math.round(stats.abilityPower));
  stats.manaRegen = Math.max(0, stats.manaRegen);
}

function activeTraitLevel(trait: TraitDefinition, count: number): number | null {
  let level: number | null = null;
  for (const breakpoint of trait.breakpoints) {
    if (count >= breakpoint) level = breakpoint;
  }
  return level;
}

function traitCounts(units: readonly UnitRuntime[]): Map<string, Map<string, number>> {
  const counts = new Map<string, Map<string, number>>([
    ["0", new Map()],
    ["1", new Map()],
  ]);
  for (const unit of units) {
    const team = counts.get(String(unit.team));
    if (!team) continue;
    for (const traitId of new Set(unit.traits)) team.set(traitId, (team.get(traitId) ?? 0) + 1);
  }
  return counts;
}

function validateSetup(setup: readonly UnitSetup[], options: SimulationOptions): void {
  const occupied = new Set<string>();
  const unitIds = new Set<string>();
  const teamCounts: [number, number] = [0, 0];
  if (!Number.isInteger(options.level) || options.level < 1 || options.level > 12) {
    throw new Error("Team level must be an integer between 1 and 12");
  }
  for (const unit of setup) {
    if (unit.id && unitIds.has(unit.id)) throw new Error(`Duplicate unit id: ${unit.id}`);
    if (unit.id) unitIds.add(unit.id);
    if (unit.star !== undefined && unit.star !== 1 && unit.star !== 2 && unit.star !== 3) {
      throw new Error(`Invalid star level for ${unit.championId}`);
    }
    if (!Number.isInteger(unit.position.col) || !Number.isInteger(unit.position.row) || !inBounds(unit.position.col, unit.position.row)) throw new Error("Unit position is outside the board");
    const positionKey = key(unit.position);
    if (occupied.has(positionKey)) throw new Error(`Duplicate unit position: ${positionKey}`);
    occupied.add(positionKey);
    teamCounts[unit.team] = (teamCounts[unit.team] ?? 0) + 1;
    if ((teamCounts[unit.team] ?? 0) > options.level) throw new Error(`Team ${unit.team} exceeds level ${options.level}`);
  }
  if (teamCounts[0] === 0 || teamCounts[1] === 0) throw new Error("Each team needs at least one unit");
}

function resolveChampion(dataset: EngineDataset, setup: UnitSetup): ChampionDefinition {
  const base = dataset.champions[setup.championId];
  if (!base) throw new Error(`Unknown champion: ${setup.championId}`);
  if (!setup.variant) return base;
  const variant = base.variants?.[setup.variant];
  if (!variant) throw new Error(`Unknown variant ${setup.variant} for ${setup.championId}`);
  return { ...base, ...variant, id: base.id, name: variant.name ?? base.name };
}

function resolveItems(dataset: EngineDataset, champion: ChampionDefinition, setup: UnitSetup, warnings: string[]): string[] {
  const items = setup.items ?? [];
  if (items.length > 3) throw new Error(`${champion.name} has more than 3 item slots`);
  const seen = new Set<string>();
  const traits = new Set(champion.traits);
  let slots = 0;
  for (const itemId of items) {
    const item = dataset.items[itemId];
    if (!item) throw new Error(`Unknown item: ${itemId}`);
    if (item.unique && seen.has(itemId)) throw new Error(`${champion.name} has duplicate unique item ${item.name}`);
    seen.add(itemId);
    const itemSlots = item.slots ?? 1;
    if (slots + itemSlots > 3) throw new Error(`${champion.name} exceeds 3 item slots with ${item.name}`);
    slots += itemSlots;
    if (item.status === "not-simulated") warnings.push(`${item.name} is not simulated`);
    else if (item.status === "partial") warnings.push(`${item.name} is partially simulated`);
    for (const trait of item.traits ?? []) {
      if (traits.has(trait)) throw new Error(`${champion.name} already has trait ${trait}`);
      traits.add(trait);
    }
  }
  return [...items];
}

function roundShield(value: number): number {
  return Math.round(value / 5) * 5;
}

export function initializeUnits(
  dataset: EngineDataset,
  setup: readonly UnitSetup[],
  options: SimulationOptions,
): { units: UnitRuntime[]; warnings: string[] } {
  validateSetup(setup, options);
  const warnings: string[] = [];
  const percentages = new Map<string, Partial<CombatStats>>();
  const units = setup.map((unitSetup, index): UnitRuntime => {
    const champion = resolveChampion(dataset, unitSetup);
    const star = unitSetup.star ?? 1;
    const stats = baseStats(champion, star);
    const baseDamage = stats.damage;
    const items = resolveItems(dataset, champion, unitSetup, warnings);
    const percent: Partial<CombatStats> = {};
    percentages.set(unitSetup.id ?? `u${index + 1}`, percent);
    for (const itemId of items) {
      const item = dataset.items[itemId];
      applyModifier(stats, item?.stats, percent);
      if (item?.adaptiveRoleBonus) {
        const bonus = item.adaptiveRoleBonus;
        if (/Tank|Fighter/i.test(champion.role)) {
          stats.armor += bonus.tankFighter.armor;
          stats.magicResist += bonus.tankFighter.magicResist;
        } else {
          percent.damage = (percent.damage ?? 0) + bonus.other.damage;
          percent.abilityPower = (percent.abilityPower ?? 0) + bonus.other.abilityPower;
        }
      }
    }
    const precisionItems = items.filter((itemId) => dataset.items[itemId]?.triggers?.some((trigger) => trigger.type === "precision")).length;
    if (precisionItems >= 2) stats.critMultiplier += 0.1;
    const traits = new Set(champion.traits);
    for (const itemId of items) for (const trait of dataset.items[itemId]?.traits ?? []) traits.add(trait);
    if (options.collab.includes(champion.id)) traits.add("Collab");
    if (champion.ability.status === "partial") warnings.push(`${champion.name} ability is partially simulated`);
    if (champion.ability.status === "unsupported") warnings.push(`${champion.name} ability is unsupported`);
    return {
      id: unitSetup.id ?? `u${index + 1}`,
      championId: champion.id,
      name: champion.name,
      role: champion.role,
      team: unitSetup.team,
      star,
      position: { ...unitSetup.position },
      items,
      traits: [...traits],
      stats,
      baseDamage,
      baseAttackSpeed: stats.attackSpeed,
      baseMagicResist: stats.magicResist,
      damageReductionSources: [],
      hp: stats.hp,
      mana: stats.initialMana,
      shield: 0,
      shields: [],
      gargoyleTargets: 0,
      guinsooStacks: 0,
      mrdShredAmount: 0,
      mrdShredUntil: 0,
      burnUntil: 0,
      burnSourceId: null,
      nextBurnAt: 0,
      woundUntil: 0,
      statuses: [],
      championState: {},
      abilityAttributes: champion.ability.attributes ?? {},
      ...(champion.ability.calcs ? { abilityCalcs: champion.ability.calcs } : {}),
      state: "IDLE",
      targetId: null,
      targetPosition: unitSetup.target ? { ...unitSetup.target } : null,
      gotoPosition: unitSetup.goto ? { ...unitSetup.goto } : null,
      path: [],
      pathDestination: null,
      attackCooldown: 0,
      attackCount: 0,
      cardAttacks: 0,
      moveCooldown: 0,
      castRemaining: 0,
      castStarted: false,
      cc: {
        stun: 0,
        root: 0,
        disarm: 0,
        silence: 0,
        untargetable: 0,
        invulnerable: 0,
        stealth: 0,
        unstoppable: 0,
        channel: 0,
        manaLock: 0,
      },
      deadAt: null,
      final: null,
      chaseCount: 0,
    };
  });

  const counts = traitCounts(units);
  if (options.traits) {
    for (const team of [0, 1] as const) {
      const teamUnits = units.filter((unit) => unit.team === team);
      const teamCounts = counts.get(String(team));
      const traitIds = new Set(teamUnits.flatMap((unit) => unit.traits));
      const activeTraits = new Set(
        [...traitIds].filter((traitId) => {
          const trait = dataset.traits[traitId];
          return trait && !trait.unique && (teamCounts?.get(traitId) ?? 0) >= (trait.breakpoints[0] ?? Number.POSITIVE_INFINITY);
        }),
      ).size;
      const levels = new Map<string, number>();
      for (const traitId of traitIds) {
        const trait = dataset.traits[traitId];
        if (!trait) {
          warnings.push(`Unknown trait data: ${traitId}`);
          continue;
        }
        let count = trait.unique ? 1 : (teamCounts?.get(traitId) ?? 0);
        if (!trait.unique && trait.countMode === "stars") {
          count = teamUnits.filter((unit) => unit.traits.includes(traitId)).reduce((total, unit) => total + unit.star, 0);
        } else if (!trait.unique && trait.countMode === "activeTraits") {
          count = activeTraits;
        }
        const level = activeTraitLevel(trait, count);
        if (level === null) continue;
        levels.set(traitId, level);
        if (trait.status === "partial") warnings.push(`${trait.name} is partially simulated`);
        else if (trait.status === "unsupported") warnings.push(`${trait.name} is unsupported`);
      }
      for (const unit of teamUnits) {
        const percent = percentages.get(unit.id) ?? {};
        for (const [traitId, level] of levels) {
          const trait = dataset.traits[traitId];
          if (!trait) continue;
          const modifier = unit.traits.includes(traitId)
            ? (trait.levels[level]?.memberModifiers ?? trait.levels[level]?.modifiers)
            : trait.levels[level]?.modifiers;
          applyModifier(unit.stats, modifier, percent);
        }
      }
      for (const grant of traitStatModifiers(dataset, units, team, options.level)) {
        applyModifier(grant.unit.stats, grant.modifier, percentages.get(grant.unit.id) ?? {});
      }
      const twistedFate = teamUnits.find((unit) => unit.championId === "DA_TwistedFate19");
      if (twistedFate) {
        const partner = teamUnits
          .filter((unit) => unit.id !== twistedFate.id)
          .sort((a, b) => distance(twistedFate.position, a.position) - distance(twistedFate.position, b.position) || a.id.localeCompare(b.id))[0];
        if (partner) {
          twistedFate.partnerId = partner.id;
          const percent = percentages.get(partner.id) ?? {};
          percent.attackSpeed = (percent.attackSpeed ?? 0) + 0.15;
        }
      }
    }
  }

  for (const holder of units) {
    for (const itemId of holder.items) {
      const aura = dataset.items[itemId]?.aura;
      if (!aura) continue;
      for (const target of units) {
        if (target.team !== holder.team) continue;
        if (!aura.includeHolder && target.id === holder.id) continue;
        if (aura.sameRow && target.position.row !== holder.position.row) continue;
        if (distance(holder.position, target.position) > aura.radius) continue;
        applyModifier(target.stats, aura.modifier, percentages.get(target.id) ?? {});
      }
    }
  }

  for (const team of [0, 1] as const) {
    for (const grant of augmentStatModifiers(dataset, units, team, options.augments[team], options.level)) {
      applyModifier(grant.unit.stats, grant.modifier, percentages.get(grant.unit.id) ?? {});
    }
  }

  for (const unit of units) {
    for (const augmentId of options.augments[unit.team]) {
      const augment = dataset.augments[augmentId];
      if (!augment) {
        warnings.push(`Unknown augment: ${augmentId}`);
        continue;
      }
      if (augment.status === "empty") warnings.push(`${augment.name} is not implemented`);
      else if (augment.status === "partial") warnings.push(`${augment.name} is partially implemented`);
      applyModifier(unit.stats, augment.modifiers, percentages.get(unit.id) ?? {});
    }
    finalizeStats(unit.stats, percentages.get(unit.id) ?? {});
    const multipliers = applyItemStatMultipliers(unit.stats, unit.items, dataset);
    unit.adMultiplier = multipliers.adMultiplier;
    unit.apMultiplier = multipliers.apMultiplier;
    const champion = dataset.champions[unit.championId];
    for (const itemId of unit.items) {
      const cap = dataset.items[itemId]?.attackSpeedCap;
      if (cap !== undefined) unit.stats.attackSpeed = cap;
    }
    unit.hp = unit.stats.hp;
    unit.mana = champion?.ability.canCast === false
      ? unit.stats.initialMana
      : Math.min(unit.stats.mana, unit.stats.initialMana);
    unit.baseAttackSpeed = unit.stats.attackSpeed;
    unit.baseMagicResist = unit.stats.magicResist;
    for (const itemId of unit.items) {
      const item = dataset.items[itemId];
      if (item?.shieldPercent) {
        addTimedShield(unit, unit.id, roundShield(unit.stats.hp * item.shieldPercent * (1 + (item.healingShieldingMultiplier ?? 0))), item.shieldDuration ?? Number.POSITIVE_INFINITY);
      }
      if (item?.timedResistBuff) {
        unit.stats.armor += item.timedResistBuff.armor;
        unit.stats.magicResist += item.timedResistBuff.magicResist;
        unit.championState[`timedResist:${itemId}:applied`] = 1;
      }
      if (item?.isolatedBonus) {
        const isolated = !units.some((ally) => ally.id !== unit.id && ally.team === unit.team && distance(unit.position, ally.position) <= 1);
        if (isolated) {
          const bonus = item.isolatedBonus;
          unit.stats.hp += bonus.hp;
          unit.hp += bonus.hp;
          unit.stats.damage = Math.round(unit.stats.damage * (1 + bonus.damagePercent));
          unit.stats.abilityPower = Math.round(unit.stats.abilityPower * (1 + bonus.abilityPowerPercent));
        }
      }
    }
  }

  return { units, warnings: [...new Set(warnings)] };
}
