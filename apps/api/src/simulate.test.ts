import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import test, { type TestContext } from 'node:test';
import express from 'express';
import { simulateRouter } from './simulate.ts';

const VALID = {
  setup: [
    { name: 'Braum', team: 0, col: 4, row: 4, star: 2, items: ['Gargoyle Stoneplate'] },
    { name: 'Jinx', team: 1, col: 6, row: 0, star: 2, items: [] },
  ],
  seed: 1,
  opts: { traits: true, critAvg: false, targeting: 'path' },
};

function clientIp(base: string): string {
  const port = Number(new URL(base).port);
  return `10.${(port >> 8) & 255}.${port & 255}.1`;
}

async function withServer(t: TestContext, authenticated = true): Promise<string> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json());
  app.use((req, _res, next) => {
    (req as { authUser?: unknown }).authUser = authenticated ? { id: 'test-user', email: 'test@example.com' } : null;
    next();
  });
  app.use('/api', simulateRouter);
  const server: Server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${(server.address() as { port: number }).port}`;
}

async function post(base: string, body: unknown): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await fetch(`${base}/api/simulate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': clientIp(base) },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

test('returns a combat record for a valid setup', async (t) => {
  const base = await withServer(t);
  const res = await post(base, VALID);
  assert.equal(res.status, 200);
  const rec = res.body.rec as { winner: number; frames: unknown[]; units: Record<string, unknown> };
  assert.ok([0, 1, -1].includes(rec.winner));
  assert.ok(Array.isArray(rec.frames) && rec.frames.length > 0);
  assert.ok(Object.keys(rec.units).length >= 2);
  assert.ok(Array.isArray(res.body.warnings));
});

test('compresses responses and caches encoded variants with a data version', async (t) => {
  const base = await withServer(t);
  const body = { ...VALID, seed: 987654 };
  const send = async (encoding: string) => {
    const res = await fetch(`${base}/api/simulate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'accept-encoding': encoding, 'x-forwarded-for': clientIp(base) },
      body: JSON.stringify(body),
    });
    return {
      encoding: res.headers.get('content-encoding'),
      cache: res.headers.get('x-simulate-cache'),
      version: res.headers.get('x-sim-version'),
      vary: res.headers.get('vary'),
      body: (await res.json()) as Record<string, unknown>,
    };
  };
  const br = await send('br');
  assert.equal(br.encoding, 'br');
  assert.equal(br.cache, 'miss');
  assert.match(br.version ?? '', /^[0-9a-f]{12}\./);
  assert.match(br.vary ?? '', /Accept-Encoding/i);
  assert.ok(br.body.rec);
  const gzip = await send('gzip');
  assert.equal(gzip.encoding, 'gzip');
  assert.equal(gzip.cache, 'hit');
  assert.deepEqual(gzip.body, br.body);
  const identity = await send('identity');
  assert.equal(identity.encoding, null);
  assert.equal(identity.cache, 'hit');
  assert.deepEqual(identity.body, br.body);
});

test('reuses an identical simulated setup from cache', async (t) => {
  const base = await withServer(t);
  const body = { ...VALID, seed: 424242 };
  const send = async () => {
    const res = await fetch(`${base}/api/simulate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': clientIp(base) },
      body: JSON.stringify(body),
    });
    return { cache: res.headers.get('x-simulate-cache'), body: await res.json() };
  };
  const first = await send();
  const second = await send();
  assert.equal(first.cache, 'miss');
  assert.equal(second.cache, 'hit');
  assert.deepEqual(second.body, first.body);
});

test('runs concurrent simulations through the worker pool', async (t) => {
  const base = await withServer(t);
  const results = await Promise.all([111, 222, 333].map((seed) => post(base, { ...VALID, seed })));
  for (const result of results) {
    assert.equal(result.status, 200);
    assert.ok(Array.isArray((result.body.rec as { frames: unknown[] }).frames));
  }
  const winners = results.map((result) => (result.body.rec as { seed: number }).seed);
  assert.deepEqual(winners, [111, 222, 333]);
});

test('rejects an unknown champion with 400', async (t) => {
  const base = await withServer(t);
  const res = await post(base, { ...VALID, setup: [{ ...VALID.setup[0], name: 'Not A Champion' }, VALID.setup[1]] });
  assert.equal(res.status, 400);
  assert.match(String(res.body.error), /Unknown champion/);
});

test('rejects a fractional hex position with 400', async (t) => {
  const base = await withServer(t);
  const res = await post(base, { ...VALID, setup: [{ ...VALID.setup[0], col: 1.5 }, VALID.setup[1]] });
  assert.equal(res.status, 400);
  assert.match(String(res.body.error), /outside the board/);
});

test('rejects non-array items with 400', async (t) => {
  const base = await withServer(t);
  const res = await post(base, { ...VALID, setup: [{ ...VALID.setup[0], items: 'Gargoyle Stoneplate' }, VALID.setup[1]] });
  assert.equal(res.status, 400);
  assert.match(String(res.body.error), /items/);
});

test('rejects a malformed body with 400', async (t) => {
  const base = await withServer(t);
  const res = await post(base, { setup: [VALID.setup[0]] });
  assert.equal(res.status, 400);
  assert.match(String(res.body.error), /2 to 56/);
});

test('simulation share rejects missing, oversized or malformed payloads', async (t) => {
  const base = await withServer(t);
  const save = async (body: unknown) => {
    const res = await fetch(`${base}/api/simulations`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  const missing = await save({});
  assert.equal(missing.status, 400);
  const huge = await save({ text: 'x'.repeat(20_001) });
  assert.equal(huge.status, 400);
  const badId = await fetch(`${base}/api/simulations/bad`);
  assert.equal(badId.status, 404);
});

test('requires a signed-in account for simulate and share endpoints', async (t) => {
  const base = await withServer(t, false);
  const simulation = await post(base, VALID);
  assert.equal(simulation.status, 401);
  assert.equal(simulation.body.error, 'unauthenticated');
  const save = await fetch(`${base}/api/simulations`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Xanh: Braum@25 2★\nĐỏ: Jinx@1 2★' }),
  });
  assert.equal(save.status, 401);
  assert.equal(((await save.json()) as Record<string, unknown>).error, 'unauthenticated');
  const read = await fetch(`${base}/api/simulations/abcdef`);
  assert.equal(read.status, 401);
});

test('rate limits a burst from one IP with 429 and retryAfter', async (t) => {
  const base = await withServer(t);
  let limited: Record<string, unknown> | undefined;
  let allowed = 0;
  for (let i = 0; i < 20 && !limited; i += 1) {
    const res = await post(base, VALID);
    if (res.status === 429) limited = res.body;
    else {
      assert.equal(res.status, 200);
      allowed += 1;
    }
  }
  assert.ok(limited, 'expected a 429 within 20 requests');
  assert.equal(limited.error, 'rate_limited');
  assert.ok(typeof limited.retryAfter === 'number' && limited.retryAfter > 0);
  assert.ok(allowed <= 12);
});
