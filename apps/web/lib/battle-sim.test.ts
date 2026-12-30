import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { simulateRequest } from '@tftiq/engine';
import type { CombatRecord, EngineDataset } from '@tftiq/engine';
import {
  builderToSetup,
  compToSetup,
  requestSimulation,
  summarize,
  unitStatesAt,
  type SimComp,
} from './battle-sim.ts';

const dataset = JSON.parse(
  readFileSync(new URL('../../../packages/shared/data/set19.dataset.json', import.meta.url), 'utf8'),
) as EngineDataset;

const COMP: SimComp = {
  id: 'test',
  name: 'Test comp',
  nameVi: null,
  units: [
    { name: 'Braum', row: 0, col: 4, items: ['Gargoyle Stoneplate'] },
    { name: 'Jinx', row: 3, col: 6, items: [] },
  ],
};

test('compToSetup maps comp rows onto the team half of the 7x8 board', () => {
  const team0 = compToSetup(COMP, 0, 2);
  assert.deepEqual(team0, [
    { name: 'Braum', team: 0, col: 4, row: 4, star: 2, items: ['Gargoyle Stoneplate'] },
    { name: 'Jinx', team: 0, col: 6, row: 7, star: 2 },
  ]);
  const team1 = compToSetup(COMP, 1, 3);
  assert.deepEqual(team1, [
    { name: 'Braum', team: 1, col: 4, row: 3, star: 3, items: ['Gargoyle Stoneplate'] },
    { name: 'Jinx', team: 1, col: 6, row: 0, star: 3 },
  ]);
});

test('builderToSetup decodes the ?b= payload onto team 0 with the same row formula', () => {
  const payload = Buffer.from(JSON.stringify({
    u: [
      ['Braum', 0, 4, null, ['Gargoyle Stoneplate']],
      ['Jinx', 3, 6, 3, []],
    ],
    c: 'Jinx',
  })).toString('base64url');
  assert.deepEqual(builderToSetup(payload, 2), [
    { name: 'Braum', team: 0, col: 4, row: 4, star: 2, items: ['Gargoyle Stoneplate'] },
    { name: 'Jinx', team: 0, col: 6, row: 7, star: 2 },
  ]);
  assert.deepEqual(builderToSetup('not-base64', 2), []);
});

const REQUEST = {
  setup: [
    { name: 'Braum', team: 0 as const, col: 4, row: 4, star: 2 as const, items: ["Gargoyle Stoneplate", "Warmog's Armor"] },
    { name: 'Jinx', team: 0 as const, col: 6, row: 7, star: 2 as const, items: ["Guinsoo's Rageblade"] },
    { name: 'Elise', team: 1 as const, col: 4, row: 3, star: 2 as const },
    { name: 'Olaf', team: 1 as const, col: 5, row: 3, star: 2 as const, items: ['Bloodthirster'] },
  ],
  seed: 1,
  opts: { targeting: 'path' as const },
};
const RECORD = simulateRequest(dataset, REQUEST).rec;

test('the same seed reproduces the same record', () => {
  const again = simulateRequest(dataset, REQUEST).rec;
  assert.deepEqual(again, RECORD);
});

test('summarize totals match the event stream and report survivors', () => {
  const summary = summarize(RECORD);
  const damageTotal = RECORD.ev.filter((event) => event.k === 'dmg').reduce((total, event) => total + (event.v ?? 0), 0);
  const healingTotal = RECORD.ev.filter((event) => event.k === 'heal').reduce((total, event) => total + (event.v ?? 0), 0);
  assert.ok(damageTotal > 0);
  assert.ok(healingTotal > 0);
  assert.equal(summary.units.reduce((total, unit) => total + unit.damage, 0), damageTotal);
  assert.equal(summary.units.reduce((total, unit) => total + unit.healing, 0), healingTotal);
  assert.equal(summary.units.length, Object.keys(RECORD.units).length);
  assert.equal(summary.duration, RECORD.end);
  assert.ok(summary.winner === 0 || summary.winner === 1);
  const winnerAlive = summary.units.filter((unit) => unit.team === summary.winner && unit.alive);
  const loserAlive = summary.units.filter((unit) => unit.team !== summary.winner && unit.alive);
  assert.ok(winnerAlive.length > 0);
  assert.equal(loserAlive.length, 0);
});

test('unitStatesAt starts on the first frame, interpolates between frames and ends on final states', () => {
  const start = unitStatesAt(RECORD, 0);
  for (const state of start) {
    const tuple = RECORD.frames[0]!.u[String(state.uid)];
    if (!tuple) continue;
    assert.equal(state.x, tuple[0]);
    assert.equal(state.y, tuple[1]);
    assert.equal(state.hp, tuple[2]);
    assert.equal(state.maxHp, tuple[3]);
  }

  const movingId = Object.keys(RECORD.frames[0]!.u).find((id) => RECORD.frames[0]!.u[id] && RECORD.frames[1]!.u[id])!;
  const now = RECORD.frames[0]!.u[movingId]!;
  const after = RECORD.frames[1]!.u[movingId]!;
  const middle = unitStatesAt(RECORD, RECORD.dt / 2).find((state) => state.uid === Number(movingId))!;
  assert.ok(Math.abs(middle.x - (now[0] + after[0]) / 2) < 1e-9);
  assert.ok(Math.abs(middle.y - (now[1] + after[1]) / 2) < 1e-9);
  assert.ok(Math.abs(middle.hp - (now[2] + after[2]) / 2) < 1e-9);

  const ended = unitStatesAt(RECORD, RECORD.end + 100);
  const dead = Object.values(RECORD.units).filter((unit) => unit.deadAt !== undefined);
  assert.ok(dead.length > 0);
  for (const unit of dead) {
    const state = ended.find((entry) => entry.uid === unit.uid)!;
    assert.equal(state.alive, false);
    assert.equal(state.hp, 0);
    if (unit.final) {
      assert.equal(state.x, unit.final[0]);
      assert.equal(state.y, unit.final[1]);
    }
  }
});

function stubFetch(handler: (input: string, init?: RequestInit) => Promise<Response>) {
  const original = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    handler(String(input), init)) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

test('requestSimulation sends targeting path and parses a 200 response', async () => {
  let seenUrl = '';
  let seenBody: Record<string, unknown> = {};
  const restore = stubFetch(async (url, init) => {
    seenUrl = url;
    seenBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return new Response(JSON.stringify({ rec: { winner: 0 } as unknown as CombatRecord, warnings: ['one'] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });
  try {
    const result = await requestSimulation({ setup: REQUEST.setup, seed: 2 });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.rec.winner, 0);
      assert.deepEqual(result.warnings, ['one']);
    }
    assert.equal(seenUrl, '/api/simulate');
    assert.equal(seenBody.seed, 2);
    assert.deepEqual((seenBody.opts as Record<string, unknown>).targeting, 'path');
  } finally {
    restore();
  }
});

test('requestSimulation reports 400, 429 and network failures', async () => {
  let restore = stubFetch(async () => new Response(JSON.stringify({ error: 'Unknown champion: X' }), { status: 400 }));
  try {
    assert.deepEqual(await requestSimulation({ setup: REQUEST.setup }), {
      ok: false,
      status: 400,
      error: 'Unknown champion: X',
    });
  } finally {
    restore();
  }

  restore = stubFetch(async () => new Response(JSON.stringify({ error: 'rate_limited', retryAfter: 17 }), { status: 429 }));
  try {
    assert.deepEqual(await requestSimulation({ setup: REQUEST.setup }), {
      ok: false,
      status: 429,
      error: 'rate_limited',
      retryAfter: 17,
    });
  } finally {
    restore();
  }

  restore = stubFetch(async () => {
    throw new Error('offline');
  });
  try {
    assert.deepEqual(await requestSimulation({ setup: REQUEST.setup }), { ok: false, status: 0, error: 'network' });
  } finally {
    restore();
  }
});
