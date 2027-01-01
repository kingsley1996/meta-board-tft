import { tileFromNumber } from "./hex.ts";
import { simulateBattle } from "./engine.ts";
import { initializeUnits } from "./systems/modifiers.ts";
import type {
  BattleInput,
  BattleRecord,
  EngineDataset,
  HexPosition,
  SimulationOptions,
  StarLevel,
  TargetPolicy,
  UnitFrameTuple,
  UnitSetup,
  VisualEffect,
  VisualEffectDescriptor,
} from "./types.ts";

export interface OriginalUnitSetup {
  id?: string | number;
  name: string;
  team: 0 | 1;
  col: number;
  row: number;
  star?: StarLevel;
  items?: string[];
  plant?: string;
  variant?: string;
  target?: string;
  goto?: string;
}

export interface OriginalSimulationOptions {
  seed?: number;
  traits?: boolean;
  critAvg?: boolean;
  targeting?: TargetPolicy;
  hype?: number;
  level?: number;
  collab?: string[];
  augments?: Array<Array<string | { name: string }>>;
}

export interface SimulateRequest {
  setup: OriginalUnitSetup[];
  seed?: number;
  opts?: OriginalSimulationOptions;
}

export interface Quota {
  used: number;
  limit: number;
  left: number;
}

export type ReferenceUnitFrameTuple = [
  x: number,
  y: number,
  hp: number,
  maxHp: number,
  mana: number,
  maxMana: number,
  shield: number,
  flags: number,
  state: number,
  target: number | null,
  ad: number,
  ap: number,
  as: number,
  armor: number,
  mr: number,
];

export interface ReferenceUnit {
  uid: number;
  name: string;
  team: 0 | 1;
  star: StarLevel;
  items: string[];
  summon: boolean;
  cost: number;
  label: string;
  variant: string | null;
  deadAt?: number;
  final?: ReferenceUnitFrameTuple;
}

export type ReferenceStatus = [name: string, remaining: number, count: number, cc: number];

export interface ReferenceFrame {
  t: number;
  u: Record<string, ReferenceUnitFrameTuple | null>;
  st: Record<string, ReferenceStatus[]>;
  p: Array<[projectileId: number, x: number, y: number]>;
}

export interface ReferenceProjectile {
  kind: "homing";
  from: number;
  target: number;
  team: 0 | 1;
  style: null;
  color: string;
  t0: number;
  speed: number;
  t1: number;
}

export interface ReferenceFx extends VisualEffectDescriptor {
  id: string;
  src: number;
  tgt?: number;
  t0: number;
  t1: number;
}

export interface ReferenceEvent {
  k: string;
  t: number;
  u?: number;
  src?: number;
  tgt?: number | null;
  by?: number;
  v?: number;
  rawDamage?: number;
  actualHpDamage?: number;
  killed?: boolean;
  abs?: number;
  type?: string;
  crit?: boolean;
  ab?: boolean;
  atk?: boolean;
  dot?: boolean;
  tag?: string | null;
  sim?: boolean;
  name?: string;
  dur?: number;
  cc?: boolean;
  from?: HexPosition;
  to?: HexPosition;
}

export interface ReferenceTrait {
  name: string;
  count: number;
  tier: number;
  bp: number | null;
  next: number | null;
  breakpoints: number[];
}

export interface ReferenceLog {
  t: number;
  msg: string;
  cat: "dmg" | "skill" | "cc" | "heal" | "target" | "death" | "info";
}

export interface CombatRecord {
  seed: number;
  dt: number;
  units: Record<string, ReferenceUnit>;
  frames: ReferenceFrame[];
  proj: Record<string, ReferenceProjectile>;
  fx: ReferenceFx[];
  ev: ReferenceEvent[];
  log: ReferenceLog[];
  traits: Record<string, ReferenceTrait[]>;
  end: number;
  winner: 0 | 1 | -1;
}

export interface SimulateResponse {
  quota: Quota;
  warnings: string[];
  rec: CombatRecord;
}

function referencePosition(value: string | undefined): HexPosition | undefined {
  if (!value) return undefined;
  const match = value.trim().match(/^([XxĐd])(\d+)$/);
  if (!match) return undefined;
  const number = Number(match[2]);
  if (number < 1 || number > 28) return undefined;
  return tileFromNumber(number, /^[Xx]/.test(value.trim()) ? 0 : 1);
}

export function normalizeSimulateRequest(dataset: EngineDataset, request: SimulateRequest): BattleInput {
  const championByName = new Map(Object.values(dataset.champions).map((champion) => [champion.name, champion]));
  const itemByName = new Map(Object.values(dataset.items).map((item) => [item.name, item]));
  const augmentByName = new Map(Object.values(dataset.augments).map((augment) => [augment.name, augment]));
  const options = request.opts ?? {};
  const setup = request.setup.filter((unit) => !unit.plant).map((unit, index): UnitSetup => {
    const champion = championByName.get(unit.name);
    if (!champion) throw new Error(`Unknown champion: ${unit.name}`);
    const mapped: UnitSetup = {
      id: String(index + 1),
      championId: champion.id,
      team: unit.team,
      position: { col: unit.col, row: unit.row },
      star: unit.star ?? 1,
      items: (unit.items ?? []).map((name) => {
        const item = itemByName.get(name);
        if (!item) throw new Error(`Unknown item: ${name}`);
        return item.id;
      }),
    };
    const target = referencePosition(unit.target);
    const goto = referencePosition(unit.goto);
    if (target) mapped.target = target;
    if (goto) mapped.goto = goto;
    if (unit.variant && champion.variants?.[unit.variant]) mapped.variant = unit.variant;
    return mapped;
  });
  const augments = [0, 1].map((team) => (options.augments?.[team] ?? [])
    .map((augment) => augmentByName.get(typeof augment === "string" ? augment : augment.name)?.id)
    .filter((id): id is string => Boolean(id)));
  const defaultLevel = Math.max(
    8,
    ...([0, 1] as const).map((team) => setup.filter((unit) => unit.team === team).length),
  );
  const normalizedOptions: SimulationOptions = {
    seed: request.seed ?? options.seed ?? 1,
    traits: options.traits ?? true,
    critAvg: options.critAvg ?? false,
    targeting: options.targeting ?? "euclidean",
    hype: options.hype ?? 0,
    level: Math.max(options.level ?? defaultLevel, defaultLevel),
    collab: (options.collab ?? []).map((name) => championByName.get(name)?.id).filter((id): id is string => Boolean(id)),
    augments: [augments[0] ?? [], augments[1] ?? []],
    maxTime: 45,
  };
  return { setup, options: normalizedOptions };
}

function traitSummary(dataset: EngineDataset, record: BattleRecord): Record<string, ReferenceTrait[]> {
  const result: Record<string, ReferenceTrait[]> = {};
  for (const team of [0, 1] as const) {
    const units = Object.values(record.units).filter((unit) => unit.team === team);
    const traitIds = [...new Set(units.flatMap((unit) => unit.traits))];
    const unitCounts = new Map(traitIds.map((traitId) => [traitId, units.filter((unit) => unit.traits.includes(traitId)).length]));
    const activeCount = traitIds.filter((traitId) => {
      const trait = dataset.traits[traitId];
      return trait && !trait.unique && (unitCounts.get(traitId) ?? 0) >= (trait.breakpoints[0] ?? Number.POSITIVE_INFINITY);
    }).length;
    const rows = traitIds.flatMap((traitId): ReferenceTrait[] => {
      const trait = dataset.traits[traitId];
      if (!trait) return [];
      let count = trait.unique ? 1 : (unitCounts.get(traitId) ?? 0);
      if (!trait.unique && trait.countMode === "stars") {
        count = units.filter((unit) => unit.traits.includes(traitId)).reduce((total, unit) => total + unit.star, 0);
      } else if (!trait.unique && trait.countMode === "activeTraits") {
        count = activeCount;
      }
      let tier = -1;
      for (let index = 0; index < trait.breakpoints.length; index += 1) {
        if (count >= trait.breakpoints[index]!) tier = index;
      }
      return [{
        name: trait.name,
        count,
        tier,
        bp: tier >= 0 ? trait.breakpoints[tier]! : null,
        next: tier + 1 < trait.breakpoints.length ? trait.breakpoints[tier + 1]! : null,
        breakpoints: [...trait.breakpoints],
      }];
    });
    rows.sort((a, b) => Number(b.tier >= 0) - Number(a.tier >= 0) || b.count - a.count || a.name.localeCompare(b.name));
    result[String(team)] = rows;
  }
  return result;
}

export function serializeBattleRecord(dataset: EngineDataset, record: BattleRecord): CombatRecord {
  const unitIds = new Map(Object.keys(record.units).map((id, index) => [id, index + 1]));
  const projectileIds = new Map(Object.keys(record.proj).map((id, index) => [id, index + 1]));
  const itemNameById = new Map(Object.values(dataset.items).map((item) => [item.id, item.name]));
  const uid = (id: string | undefined): number | undefined => id ? unitIds.get(id) : undefined;
  const mapFxUnitReference = (reference: string | number): string | number =>
    typeof reference === "string" ? uid(reference) ?? reference : reference;
  const fx: ReferenceFx[] = record.fx.map((effect: VisualEffect) => {
    const { id, src, tgt, t, duration, unit, a, b, ...details } = effect;
    const target = uid(tgt);
    return {
      ...details,
      id,
      src: uid(src) ?? 0,
      ...(target !== undefined ? { tgt: target } : {}),
      ...(unit !== undefined ? { unit: mapFxUnitReference(unit) } : {}),
      ...(a !== undefined ? { a: mapFxUnitReference(a) } : {}),
      ...(b !== undefined ? { b: mapFxUnitReference(b) } : {}),
      t0: t,
      t1: t + duration,
    };
  });
  const mapTuple = (tuple: UnitFrameTuple): ReferenceUnitFrameTuple => {
    const mapped = [...tuple] as unknown as ReferenceUnitFrameTuple;
    if (typeof mapped[9] === "string") mapped[9] = unitIds.get(mapped[9]) ?? null;
    return mapped;
  };
  const units: Record<string, ReferenceUnit> = {};
  for (const [id, unit] of Object.entries(record.units)) {
    const numericId = unitIds.get(id)!;
    const champion = dataset.champions[unit.championId];
    units[String(numericId)] = {
      uid: numericId,
      name: unit.name,
      team: unit.team,
      star: unit.star,
      items: unit.items.map((itemId) => itemNameById.get(itemId) ?? itemId),
      summon: unit.summon,
      cost: champion?.cost ?? 0,
      label: unit.label || unit.name,
      variant: null,
      ...(unit.deadAt !== null ? { deadAt: unit.deadAt } : {}),
      ...(unit.final ? { final: mapTuple(unit.final) } : {}),
    };
  }
  const projectiles: Record<string, ReferenceProjectile> = {};
  for (const [id, projectile] of Object.entries(record.proj)) {
    const numericId = projectileIds.get(id)!;
    const source = record.units[projectile.src];
    const duration = Math.max(0.0001, projectile.t2 - projectile.t1);
    const distance = Math.hypot(projectile.toPos[0] - projectile.fromPos[0], projectile.toPos[1] - projectile.fromPos[1]);
    projectiles[String(numericId)] = {
      kind: "homing",
      from: uid(projectile.src) ?? 0,
      target: uid(projectile.from) ?? 0,
      team: source?.team ?? 0,
      style: null,
      color: projectile.kind === "attack" ? "attack" : "skill",
      t0: projectile.t1,
      speed: distance / duration,
      t1: projectile.t2,
    };
  }
  const events: ReferenceEvent[] = [];
  for (const event of record.ev) {
    const source = uid(event.src);
    const target = uid(event.tgt);
    if (event.k === "attack") {
      events.push({ k: "attack", t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "attackRelease") {
      events.push({ k: "attackRelease", t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "projectileLaunch" || event.k === "projectileImpact") {
      events.push({ k: event.k, t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "dodge") {
      events.push({ k: "dodge", t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "targetChanged") {
      events.push({ k: "targetChanged", t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "movement") {
      events.push({
        k: "movement",
        t: event.t,
        u: source ?? 0,
        ...(event.from ? { from: event.from } : {}),
        ...(event.to ? { to: event.to } : {}),
        ...(event.duration !== undefined ? { dur: event.duration } : {}),
      });
    } else if (event.k === "battleEnd") {
      events.push({ k: "battleEnd", t: event.t });
    } else if (event.k === "castStart" || event.k === "cast") {
      events.push({ k: event.k, t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "death") {
      events.push({ k: "death", t: event.t, u: target ?? 0, by: source ?? 0 });
    } else if (event.k === "revive") {
      events.push({ k: "revive", t: event.t, u: target ?? 0 });
    } else if (event.k === "summon") {
      events.push({ k: "summon", t: event.t, u: source ?? 0, tgt: target ?? null });
    } else if (event.k === "statusApplied") {
      events.push({
        k: "st",
        t: event.t,
        src: source ?? 0,
        tgt: target ?? 0,
        name: event.name ?? "Status",
        ...(event.duration !== undefined ? { dur: event.duration } : {}),
        cc: false,
      });
    } else if (event.k === "statusRemoved") {
      events.push({ k: "statusRemoved", t: event.t, src: source ?? 0, tgt: target ?? 0, name: event.name ?? "Status" });
    } else if (event.k === "dmg") {
      if (event.tag === "attack" && event.emitHitEvent !== false) {
        events.push({ k: "hit", t: event.t, u: source ?? 0, tgt: target ?? null, sim: false });
      }
      const amount = event.amount ?? 0;
      events.push({
        k: "dmg",
        t: event.t,
        src: source ?? 0,
        tgt: target ?? 0,
        v: amount,
        ...(event.rawDamage !== undefined ? { rawDamage: event.rawDamage } : {}),
        ...(event.actualHpDamage !== undefined ? { actualHpDamage: event.actualHpDamage } : {}),
        ...(event.killed !== undefined ? { killed: event.killed } : {}),
        abs: event.absorbed ?? 0,
        type: event.damageType ?? "true",
        crit: Boolean(event.crit),
        ab: event.tag === "spell" || event.abilityDamage === true,
        atk: event.tag === "attack",
        dot: event.tag === "dot",
        tag: event.effectTag ?? null,
      });
    } else if (event.k === "heal") {
      events.push({ k: "heal", t: event.t, src: source ?? 0, tgt: target ?? 0, v: event.amount ?? 0, ...(event.tag ? { tag: event.tag } : {}) });
    } else if (event.k === "shield") {
      events.push({ k: "shield", t: event.t, src: source ?? 0, tgt: target ?? 0, v: event.amount ?? 0, dur: event.duration ?? 4 });
    } else if (event.k === "cc") {
      const name = event.cc ? event.cc[0]!.toUpperCase() + event.cc.slice(1) : "Status";
      const duration = event.duration ?? 0;
      events.push({ k: "st", t: event.t, src: source ?? 0, tgt: target ?? 0, name, dur: duration, cc: true });
      events.push({ k: "status", t: event.t, src: source ?? 0, tgt: target ?? 0, name, dur: duration });
    }
  }
  type ActiveStatus = { name: string; expiresAt: number; cc: boolean };
  const activeStatuses = new Map<string, Map<string, ActiveStatus>>();
  const setStatus = (unitId: string, name: string, expiresAt: number, cc: boolean) => {
    let entries = activeStatuses.get(unitId);
    if (!entries) {
      entries = new Map();
      activeStatuses.set(unitId, entries);
    }
    entries.set(name, { name, expiresAt, cc });
  };
  const allUnits = Object.values(record.units);
  for (const unit of allUnits) {
    for (const traitId of unit.traits) {
      const trait = dataset.traits[traitId];
      if (trait?.unique) setStatus(unit.id, trait.name, Number.POSITIVE_INFINITY, false);
    }
  }
  const firstFrame = record.frames[0];
  for (const team of [0, 1] as const) {
    const leader = allUnits.find((unit) => unit.team === team && unit.championId === "DA_TwistedFate19");
    if (!leader) continue;
    const leaderPos = firstFrame?.u[leader.id];
    if (!leaderPos) continue;
    const partner = allUnits
      .filter((unit) => unit.team === team && unit.id !== leader.id)
      .sort((a, b) => {
        const ap = firstFrame?.u[a.id];
        const bp = firstFrame?.u[b.id];
        return Math.hypot((ap?.[0] ?? 0) - leaderPos[0], (ap?.[1] ?? 0) - leaderPos[1])
          - Math.hypot((bp?.[0] ?? 0) - leaderPos[0], (bp?.[1] ?? 0) - leaderPos[1]);
      })[0];
    if (partner) setStatus(partner.id, "Tango Partner", Number.POSITIVE_INFINITY, false);
  }
  const statusEvents: Array<{ t: number; tgt: string; name: string; expiresAt: number; cc: boolean }> = [];
  for (const event of record.ev) {
    if ((event.k !== "cc" && event.k !== "statusApplied") || !event.tgt) continue;
    const name = event.cc ? event.cc[0]!.toUpperCase() + event.cc.slice(1) : (event.name ?? "Status");
    statusEvents.push({
      t: event.t,
      tgt: event.tgt,
      name,
      expiresAt: event.duration === undefined ? Number.POSITIVE_INFINITY : event.t + event.duration,
      cc: event.k === "cc",
    });
  }
  let statusIndex = 0;
  const frames: ReferenceFrame[] = record.frames.map((frame) => {
    while (statusIndex < statusEvents.length && statusEvents[statusIndex]!.t <= frame.t) {
      const event = statusEvents[statusIndex++]!;
      setStatus(event.tgt, event.name, event.expiresAt, event.cc);
    }
    const outputStatuses: Record<string, ReferenceStatus[]> = {};
    for (const [id, entries] of activeStatuses) {
      const numericId = unitIds.get(id);
      if (!numericId || entries.size === 0) continue;
      const list: ReferenceStatus[] = [];
      for (const [name, entry] of entries) {
        if (entry.expiresAt < frame.t) {
          entries.delete(name);
          continue;
        }
        const remaining = Number.isFinite(entry.expiresAt) ? Math.max(0, entry.expiresAt - frame.t) : -1;
        list.push([name, remaining, 1, entry.cc ? 1 : 0]);
      }
      if (list.length) outputStatuses[String(numericId)] = list;
    }
    return {
      t: frame.t,
      u: Object.fromEntries(Object.entries(frame.u).map(([id, state]) => [String(unitIds.get(id)), state ? mapTuple(state) : null])),
      st: outputStatuses,
      p: frame.p.map(([id, x, y]) => [projectileIds.get(id) ?? 0, x, y]),
    };
  });
  const category = { combat: "dmg", cast: "skill", death: "death", system: "info" } as const;
  const log: ReferenceLog[] = record.log.map((entry) => ({
    t: entry.t,
    msg: entry.cat === "system" && entry.msg.startsWith("Battle started") ? `Bắt đầu trận · seed ${record.seed}` : entry.msg,
    cat: category[entry.cat] ?? "info",
  }));
  return {
    seed: record.seed,
    dt: record.dt,
    units,
    frames,
    proj: projectiles,
    fx,
    ev: events,
    log,
    traits: traitSummary(dataset, record),
    end: record.end,
    winner: record.winner,
  };
}

export function simulateRequest(
  dataset: EngineDataset,
  request: SimulateRequest,
  quota: Quota = { used: 0, limit: 100, left: 100 },
): SimulateResponse {
  const input = normalizeSimulateRequest(dataset, request);
  const record = simulateBattle(dataset, input);
  return { quota, warnings: record.warnings, rec: serializeBattleRecord(dataset, record) };
}

/** Dry-runs the request checks (names, items, stars, hex positions, team sizes) without simulating. */
export function validateSimulateRequest(dataset: EngineDataset, request: SimulateRequest): void {
  const input = normalizeSimulateRequest(dataset, request);
  initializeUnits(dataset, input.setup, input.options);
}
