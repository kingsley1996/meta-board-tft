import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { availableParallelism, cpus } from 'node:os';
import { promisify } from 'node:util';
import { brotliCompress, constants as zlibConstants, gzip } from 'node:zlib';
import { Router, type Request, type Response } from 'express';
import { normalizeSimulateRequest, serializeBattleRecord, simulateBattle, validateSimulateRequest } from '@tftiq/engine';
import type { EngineDataset, SimulateRequest } from '@tftiq/engine';
import { checkRateLimit } from './assistant/rate-limit.ts';
import { currentAccountUser, type AuthedRequest } from './auth-routes.ts';
import { pool } from './db.ts';
import { sharedDataPath } from './shared-data.ts';
import { SimulateBusyError, simulateInPool } from './simulate-pool.ts';

function cgroupSnapshot(): { quota: string; throttledUsec: number; usageUsec: number } {
  try {
    const stat = readFileSync('/sys/fs/cgroup/cpu.stat', 'utf8');
    const num = (key: string) => Number(stat.match(new RegExp(`^${key}\\s+(\\d+)`, 'm'))?.[1] ?? 0);
    return { quota: readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim().replace(/\s+/g, '/'), throttledUsec: num('throttled_usec'), usageUsec: num('usage_usec') };
  } catch {
    return { quota: 'n/a', throttledUsec: -1, usageUsec: -1 };
  }
}

const datasetPath = sharedDataPath('set19.dataset.json');
const datasetRaw = readFileSync(datasetPath, 'utf8');
const dataset = JSON.parse(datasetRaw) as EngineDataset;
// Cache keys, client caches and local-vs-prod diffs all key off this version;
// the dataset hash catches data refreshes that don't change the commit.
const DATASET_SHA = createHash('sha256').update(datasetRaw).digest('hex').slice(0, 12);
const ENGINE_COMMIT = (process.env.RENDER_GIT_COMMIT ?? process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev').slice(0, 8);
export const SIMULATION_VERSION = `${DATASET_SHA}.${ENGINE_COMMIT}`;

// The engine is synchronous, so every battle holds the single API process until
// it finishes (~0.2–0.6 s). Caps: 12 requests per minute per IP and 60 per minute
// for the whole process, roughly one battle per second at full load.
const IP_PER_WINDOW = 12;
const ALL_PER_WINDOW = 60;
const MAX_SETUP = 56;
const SHARE_IP_PER_WINDOW = 20;
const SHARE_ALL_PER_WINDOW = 120;
const MAX_SHARE_TEXT = 20_000;
const SHARE_ID = /^[A-Za-z0-9_-]{6,32}$/;

let shareTableReady: Promise<void> | undefined;
function ensureShareTable(): Promise<void> {
  shareTableReady ??= pool.query(`
    CREATE TABLE IF NOT EXISTS simulation_shares (
      id text PRIMARY KEY,
      setup_text text NOT NULL CHECK (char_length(setup_text) BETWEEN 1 AND 20000),
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `).then(() => undefined);
  return shareTableReady.catch((error) => {
    shareTableReady = undefined;
    throw error;
  });
}

// Simulations are deterministic for a normalized input. Keeping the last few
// payloads makes repeat views of the same board (the viewer's default demo, a
// shared comp link, pressing Start twice) answer without the CPU-bound rerun.
// Encoded variants are cached next to the JSON so a cache hit never compresses
// again; 8v8 records are ~1.5 MB JSON but ~90 KB gzip / ~70 KB brotli.
type Encoding = 'br' | 'gzip';
type CachedSimulation = { json: string; encodings: Partial<Record<Encoding, Buffer>> };
const CACHE_MAX_ENTRIES = 16;
const CACHE_MAX_CHARS = 24_000_000;
const simulationCache = new Map<string, CachedSimulation>();
let cachedChars = 0;

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);

async function encodeSimulation(entry: CachedSimulation, encoding: Encoding): Promise<Buffer> {
  const cached = entry.encodings[encoding];
  if (cached) return cached;
  const encoded = encoding === 'br'
    ? await brotliAsync(entry.json, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } })
    : await gzipAsync(entry.json, { level: 6 });
  entry.encodings[encoding] = encoded;
  return encoded;
}

function pickEncoding(req: Request): Encoding | 'identity' {
  const chosen = req.acceptsEncodings('br', 'gzip', 'identity');
  return chosen === 'br' || chosen === 'gzip' ? chosen : 'identity';
}

function cachedSimulation(key: string): CachedSimulation | undefined {
  const hit = simulationCache.get(key);
  if (hit === undefined) return undefined;
  simulationCache.delete(key);
  simulationCache.set(key, hit);
  return hit;
}

function cacheSimulation(key: string, entry: CachedSimulation): void {
  if (entry.json.length > 4_000_000) return;
  simulationCache.set(key, entry);
  cachedChars += entry.json.length;
  while (simulationCache.size > CACHE_MAX_ENTRIES || cachedChars > CACHE_MAX_CHARS) {
    const oldest = simulationCache.entries().next().value;
    if (!oldest) break;
    simulationCache.delete(oldest[0]);
    cachedChars -= oldest[1].json.length;
  }
}

async function sendSimulation(
  req: Request,
  res: Response,
  entry: CachedSimulation,
  cacheStatus: 'hit' | 'miss',
): Promise<void> {
  res.set('x-simulate-cache', cacheStatus);
  res.vary('Accept-Encoding');
  res.set('Cache-Control', 'private, no-store');
  const encoding = pickEncoding(req);
  if (encoding === 'identity') {
    res.type('application/json').send(entry.json);
    return;
  }
  const encoded = await encodeSimulation(entry, encoding);
  res.type('application/json');
  res.set('Content-Encoding', encoding);
  res.send(encoded);
}

export const simulateRouter = Router();
simulateRouter.use((_req, res, next) => {
  res.set('x-sim-version', SIMULATION_VERSION);
  next();
});

async function requireAccount(req: Request, res: Response): Promise<boolean> {
  const authed = req as AuthedRequest;
  const user = 'authUser' in authed ? authed.authUser : await currentAccountUser(req);
  if (user) return true;
  res.status(401).json({ error: 'unauthenticated' });
  return false;
}

function checkShape(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return 'request body must be a JSON object';
  const setup = (body as { setup?: unknown }).setup;
  if (!Array.isArray(setup) || setup.length < 2 || setup.length > MAX_SETUP) {
    return 'setup must be an array of 2 to 56 units';
  }
  for (const entry of setup) {
    if (typeof entry !== 'object' || entry === null) return 'each unit must be an object';
    const { name, team, items } = entry as Record<string, unknown>;
    if (typeof name !== 'string' || name.length === 0) return 'each unit needs a string name';
    if (team !== 0 && team !== 1) return 'team must be 0 or 1';
    if (items !== undefined && !Array.isArray(items)) return 'items must be an array';
  }
  return null;
}

simulateRouter.post('/simulate', async (req, res) => {
  const limit = checkRateLimit(`simulate:ip:${req.ip}`, IP_PER_WINDOW);
  const overall = limit.allowed ? checkRateLimit('simulate:all', ALL_PER_WINDOW) : limit;
  if (!overall.allowed) return res.status(429).json({ error: 'rate_limited', retryAfter: overall.retryAfter });
  if (!(await requireAccount(req, res))) return;
  const shapeError = checkShape(req.body);
  if (shapeError) return res.status(400).json({ error: shapeError });
  const request = req.body as SimulateRequest;
  try {
    validateSimulateRequest(dataset, request);
  } catch (error) {
    return res.status(400).json({ error: (error as Error).message });
  }
  const input = normalizeSimulateRequest(dataset, request);
  const cacheKey = `${SIMULATION_VERSION}:${JSON.stringify(input)}`;
  const cached = cachedSimulation(cacheKey);
  if (cached !== undefined) return sendSimulation(req, res, cached, 'hit');
  const encoding = pickEncoding(req);
  if (req.query.inline === '1') {
    const cg0 = cgroupSnapshot();
    const loopStart = performance.now();
    let loop = 1;
    for (let i = 0; i < 20_000_000; i += 1) loop = (Math.imul(loop, 1664525) + 1013904223) | 0;
    const loopMs = performance.now() - loopStart;
    const allocStart = performance.now();
    let allocTotal = 0;
    for (let round = 0; round < 20; round += 1) {
      const rows: Array<{ id: number; hp: number; name: string }> = [];
      for (let j = 0; j < 100_000; j += 1) rows.push({ id: j, hp: j * 2, name: `u${j}` });
      allocTotal += rows.length;
    }
    const allocMs = performance.now() - allocStart;
    const mem = process.memoryUsage();
    const cg1 = cgroupSnapshot();
    const startedAt = performance.now();
    const record = simulateBattle(dataset, input);
    const t1 = performance.now();
    const serialized = serializeBattleRecord(dataset, record);
    const t2 = performance.now();
    const json = JSON.stringify({ rec: serialized, warnings: record.warnings });
    const t3 = performance.now();
    const entry: CachedSimulation = { json, encodings: {} };
    cacheSimulation(cacheKey, entry);
    if (encoding !== 'identity') await encodeSimulation(entry, encoding);
    const t4 = performance.now();
    const cg2 = cgroupSnapshot();
    res.set('x-sim-cpu', [
      process.version,
      availableParallelism(),
      cpus()[0]?.model ?? 'unknown',
      `quota=${cg0.quota}`,
      `pool=${process.env.UV_THREADPOOL_SIZE ?? 'default'}`,
      `loop=${loopMs.toFixed(1)}ms`,
      `alloc=${allocMs.toFixed(1)}ms`,
      `rss=${(mem.rss / 1048576).toFixed(0)}MB`,
      `heap=${(mem.heapUsed / 1048576).toFixed(0)}MB`,
      `thrAlloc=${((cg1.throttledUsec - cg0.throttledUsec) / 1000).toFixed(0)}ms`,
      `cpuAlloc=${((cg1.usageUsec - cg0.usageUsec) / 1000).toFixed(0)}ms`,
      `thrSim=${((cg2.throttledUsec - cg1.throttledUsec) / 1000).toFixed(0)}ms`,
      `cpuSim=${((cg2.usageUsec - cg1.usageUsec) / 1000).toFixed(0)}ms`,
    ].join('|'));
    res.set('Server-Timing', [
      `sim;dur=${(t1 - startedAt).toFixed(1)}`,
      `ser;dur=${(t2 - t1).toFixed(1)}`,
      `str;dur=${(t3 - t2).toFixed(1)}`,
      `cmp;dur=${(t4 - t3).toFixed(1)}`,
      'mode;desc=inline',
    ].join(', '));
    return sendSimulation(req, res, entry, 'miss');
  }
  const startedAt = performance.now();
  let result: { json: string; body?: Buffer; timings?: { sim: number; ser: number; str: number; cmp: number } };
  try {
    result = await simulateInPool(input, encoding);
  } catch (error) {
    if (error instanceof SimulateBusyError) {
      return res.status(503).json({ error: 'busy', retryAfter: 1 });
    }
    throw error;
  }
  const poolMs = performance.now() - startedAt;
  const timings = result.timings;
  if (timings) {
    const workMs = timings.sim + timings.ser + timings.str + timings.cmp;
    res.set('Server-Timing', [
      `sim;dur=${timings.sim.toFixed(1)}`,
      `ser;dur=${timings.ser.toFixed(1)}`,
      `str;dur=${timings.str.toFixed(1)}`,
      `cmp;dur=${timings.cmp.toFixed(1)}`,
      `ipc;dur=${Math.max(0, poolMs - workMs).toFixed(1)}`,
      'mode;desc=worker',
    ].join(', '));
  }
  const entry: CachedSimulation = { json: result.json, encodings: {} };
  if (encoding !== 'identity' && result.body) entry.encodings[encoding] = result.body;
  cacheSimulation(cacheKey, entry);
  return sendSimulation(req, res, entry, 'miss');
});

// Save a setup text behind a short link. The setup is tiny; the viewer recomputes
// the battle from it on open, so shared links stay small and patch-compatible.
simulateRouter.post('/simulations', async (req, res) => {
  const limit = checkRateLimit(`simshare:ip:${req.ip}`, SHARE_IP_PER_WINDOW);
  const overall = limit.allowed ? checkRateLimit('simshare:all', SHARE_ALL_PER_WINDOW) : limit;
  if (!overall.allowed) return res.status(429).json({ error: 'rate_limited', retryAfter: overall.retryAfter });
  if (!(await requireAccount(req, res))) return;
  const raw = (req.body as { text?: unknown } | null)?.text;
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (!text || text.length > MAX_SHARE_TEXT) {
    return res.status(400).json({ error: `text must be 1 to ${MAX_SHARE_TEXT} characters` });
  }
  try {
    await ensureShareTable();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const id = randomBytes(6).toString('base64url');
      const result = await pool.query(
        'INSERT INTO simulation_shares (id, setup_text) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING RETURNING id',
        [id, text],
      );
      if (result.rows.length) return res.status(201).json({ id });
    }
    return res.status(503).json({ error: 'share_unavailable' });
  } catch (error) {
    console.error('simulation share save failed', error instanceof Error ? error.message : error);
    return res.status(503).json({ error: 'share_unavailable' });
  }
});

simulateRouter.get('/simulations/:id', async (req, res) => {
  if (!(await requireAccount(req, res))) return;
  const id = String(req.params.id ?? '');
  if (!SHARE_ID.test(id)) return res.status(404).json({ error: 'not found' });
  try {
    await ensureShareTable();
    const { rows } = await pool.query<{ setup_text: string }>(
      'SELECT setup_text FROM simulation_shares WHERE id = $1',
      [id],
    );
    if (!rows.length) return res.status(404).json({ error: 'not found' });
    return res.json({ id, text: rows[0]!.setup_text });
  } catch (error) {
    console.error('simulation share read failed', error instanceof Error ? error.message : error);
    return res.status(503).json({ error: 'share_unavailable' });
  }
});
