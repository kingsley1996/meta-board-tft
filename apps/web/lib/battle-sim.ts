import type { CombatRecord, SimulateRequest, StarLevel } from '@tftiq/engine';

export type SimStar = StarLevel;

export interface SimCompUnit {
  name: string;
  row: number;
  col: number;
  items: string[];
}

export interface SimComp {
  id: string;
  name: string;
  nameVi: string | null;
  units: SimCompUnit[];
}

export interface SimSetupUnit {
  name: string;
  team: 0 | 1;
  col: number;
  row: number;
  star: SimStar;
  items?: string[];
}

export interface SimInitial {
  a?: string;
  b?: string;
  board?: string;
  vs?: string;
  star: SimStar;
  seed: number;
}

export type SimulationResult =
  | { ok: true; rec: CombatRecord; warnings: string[] }
  | { ok: false; status: number; error: string; retryAfter?: number };

// Row 0 of a comp is the front line. Team 0 stands on rows 4-7, team 1 on 0-3.
export function compToSetup(comp: SimComp, team: 0 | 1, star: SimStar): SimSetupUnit[] {
  return comp.units.map((unit) => ({
    name: unit.name,
    team,
    col: unit.col,
    row: team === 0 ? 4 + unit.row : 3 - unit.row,
    star,
    ...(unit.items.length ? { items: unit.items } : {}),
  }));
}

// Builder board state is `?b=` as base64url JSON: { u: [[name,row,col,stars,[items]]], c }.
// The builder board is 4x7 with row 0 as the front line, so it maps to team 0 like a comp.
export function builderToSetup(payload: string, star: SimStar): SimSetupUnit[] {
  try {
    const binary = atob(payload.replaceAll('-', '+').replaceAll('_', '/'));
    const parsed = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))) as { u?: unknown };
    if (!parsed || !Array.isArray(parsed.u)) return [];
    return parsed.u.flatMap((entry): SimSetupUnit[] => {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string') return [];
      const row = Number(entry[1]) || 0;
      const col = Number(entry[2]) || 0;
      const items = Array.isArray(entry[4])
        ? entry[4].filter((item): item is string => typeof item === 'string').slice(0, 3)
        : [];
      return [{
        name: entry[0],
        team: 0,
        col,
        row: 4 + row,
        star,
        ...(items.length ? { items } : {}),
      }];
    });
  } catch {
    return [];
  }
}

export async function requestSimulation(body: SimulateRequest): Promise<SimulationResult> {
  try {
    const response = await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...body, opts: { ...body.opts, targeting: 'path' } }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { rec?: CombatRecord; warnings?: string[]; error?: string; retryAfter?: number }
      | null;
    if (response.ok && payload?.rec) return { ok: true, rec: payload.rec, warnings: payload.warnings ?? [] };
    return {
      ok: false,
      status: response.status,
      error: typeof payload?.error === 'string' ? payload.error : `HTTP ${response.status}`,
      ...(typeof payload?.retryAfter === 'number' ? { retryAfter: payload.retryAfter } : {}),
    };
  } catch {
    return { ok: false, status: 0, error: 'network' };
  }
}

export interface UnitSummary {
  uid: number;
  name: string;
  team: 0 | 1;
  star: SimStar;
  cost: number;
  summon: boolean;
  items: string[];
  damage: number;
  healing: number;
  alive: boolean;
}

export interface BattleSummary {
  winner: 0 | 1 | -1;
  duration: number;
  units: UnitSummary[];
}

export function summarize(rec: CombatRecord): BattleSummary {
  const damage = new Map<number, number>();
  const healing = new Map<number, number>();
  for (const event of rec.ev) {
    if (event.src === undefined) continue;
    if (event.k === 'dmg') damage.set(event.src, (damage.get(event.src) ?? 0) + (event.v ?? 0));
    else if (event.k === 'heal') healing.set(event.src, (healing.get(event.src) ?? 0) + (event.v ?? 0));
  }
  return {
    winner: rec.winner,
    duration: rec.end,
    units: Object.values(rec.units).map((unit) => ({
      uid: unit.uid,
      name: unit.name,
      team: unit.team,
      star: unit.star,
      cost: unit.cost,
      summon: unit.summon,
      items: unit.items,
      damage: damage.get(unit.uid) ?? 0,
      healing: healing.get(unit.uid) ?? 0,
      alive: unit.deadAt === undefined,
    })),
  };
}

export interface UnitState {
  uid: number;
  name: string;
  team: 0 | 1;
  cost: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  alive: boolean;
}

export function unitStatesAt(rec: CombatRecord, t: number): UnitState[] {
  if (!rec.frames.length) return [];
  const time = Math.max(0, Math.min(t, rec.end));
  const index = Math.min(rec.frames.length - 1, Math.max(0, Math.floor(time / rec.dt)));
  const frame = rec.frames[index]!;
  const next = rec.frames[Math.min(rec.frames.length - 1, index + 1)]!;
  const span = next.t - frame.t;
  const ratio = span > 0 ? Math.max(0, Math.min(1, (time - frame.t) / span)) : 0;
  const lerp = (a: number, b: number) => a + (b - a) * ratio;
  return Object.entries(rec.units).map(([id, unit]) => {
    const now = frame.u[id];
    if (!now) {
      const final = unit.final;
      return {
        uid: unit.uid,
        name: unit.name,
        team: unit.team,
        cost: unit.cost,
        x: final?.[0] ?? 0,
        y: final?.[1] ?? 0,
        hp: 0,
        maxHp: final?.[3] ?? 0,
        alive: false,
      };
    }
    const after = next.u[id];
    return {
      uid: unit.uid,
      name: unit.name,
      team: unit.team,
      cost: unit.cost,
      x: after ? lerp(now[0], after[0]) : now[0],
      y: after ? lerp(now[1], after[1]) : now[1],
      hp: after ? lerp(now[2], after[2]) : now[2],
      maxHp: now[3],
      alive: now[2] > 0,
    };
  });
}
