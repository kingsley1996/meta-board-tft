import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { brotliCompress, brotliDecompress, constants as zlibConstants, gunzip, gzip } from 'node:zlib';
import { Router, type Request, type Response } from 'express';
import { normalizeSimulateRequest, validateSimulateRequest } from '@tftiq/engine';
import type { EngineDataset, SimulateRequest } from '@tftiq/engine';
import { checkRateLimit } from './assistant/rate-limit.ts';
import { currentAccountUser, type AuthedRequest } from './auth-routes.ts';
import { pool } from './db.ts';
import { sharedDataPath } from './shared-data.ts';
import { SimulateBusyError, simulateInPool } from './simulate-pool.ts';

const datasetPath = sharedDataPath('set19.dataset.json');
const datasetRaw = readFileSync(datasetPath, 'utf8');
const dataset = JSON.parse(datasetRaw) as EngineDataset;
// Cache keys, client caches and local-vs-prod diffs all key off this version;
// the dataset hash catches data refreshes that don't change the commit.
const DATASET_SHA = createHash('sha256').update(datasetRaw).digest('hex').slice(0, 12);
const ENGINE_COMMIT = (process.env.RENDER_GIT_COMMIT ?? process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev').slice(0, 8);
export const SIMULATION_VERSION = `${DATASET_SHA}.${ENGINE_COMMIT}`;

// Simulations run in a worker; the caps stay: 12 per minute per IP and 60 per
// minute for the whole process, roughly one battle per second at full load.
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

// Simulations are deterministic for a normalized input, so repeat views (the
// viewer's default demo, a shared comp link, pressing Start twice) reuse an
// encoded payload. Memory holds compressed bytes only (~90-140 KB per 8v8 battle
// instead of ~1.5 MB JSON), and the same rows persist in Postgres across deploys
// and restarts. Precomputed comp matchups can be inserted with
// scripts/precompute-simulations.ts.
type Encoding = 'br' | 'gzip';
type CachedSimulation = { json?: string; br?: Buffer; gzip?: Buffer };
const CACHE_MAX_ENTRIES = 512;
const CACHE_MAX_BYTES = 64_000_000;
const simulationCache = new Map<string, CachedSimulation>();
let cachedBytes = 0;

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);
const gunzipAsync = promisify(gunzip);
const brotliDecompressAsync = promisify(brotliDecompress);

function cachedSimulation(key: string): CachedSimulation | undefined {
  const hit = simulationCache.get(key);
  if (hit === undefined) return undefined;
  simulationCache.delete(key);
  simulationCache.set(key, hit);
  return hit;
}

function cachedSimulationBytes(entry: CachedSimulation): number {
  return (entry.br?.length ?? 0) + (entry.gzip?.length ?? 0) + (entry.json?.length ?? 0);
}

function cacheSimulation(key: string, entry: CachedSimulation): void {
  const bytes = cachedSimulationBytes(entry);
  if (bytes === 0 || bytes > 4_000_000) return;
  const previous = simulationCache.get(key);
  if (previous) {
    cachedBytes -= cachedSimulationBytes(previous);
    simulationCache.delete(key);
  }
  simulationCache.set(key, entry);
  cachedBytes += bytes;
  while (simulationCache.size > CACHE_MAX_ENTRIES || cachedBytes > CACHE_MAX_BYTES) {
    const oldest = simulationCache.entries().next().value;
    if (!oldest) break;
    simulationCache.delete(oldest[0]);
    cachedBytes -= cachedSimulationBytes(oldest[1]);
  }
}

let cacheTableReady: Promise<boolean> | undefined;
let cacheDbWarned = false;
const CACHE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS simulation_cache (
    key text PRIMARY KEY,
    version text NOT NULL,
    br bytea,
    gzip bytea,
    created_at timestamptz NOT NULL DEFAULT now()
  )
`;

function warnCacheDb(error: unknown): void {
  if (cacheDbWarned) return;
  cacheDbWarned = true;
  console.error('simulation cache database unavailable', error instanceof Error ? error.message : error);
}

function ensureCacheTable(): Promise<boolean> {
  if (!process.env.DATABASE_URL) return Promise.resolve(false);
  cacheTableReady ??= pool.query(CACHE_SCHEMA)
    .then(async () => {
      await pool.query('DELETE FROM simulation_cache WHERE version <> $1', [SIMULATION_VERSION]);
      return true;
    })
    .catch((error) => {
      cacheTableReady = undefined;
      warnCacheDb(error);
      return false;
    });
  return cacheTableReady;
}

function cacheRowKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

async function persistCacheRow(key: string, entry: { br?: Buffer; gzip?: Buffer }): Promise<void> {
  if (!entry.br && !entry.gzip) return;
  if (!(await ensureCacheTable())) throw new Error('simulation cache database unavailable');
  await pool.query(
    `INSERT INTO simulation_cache (key, version, br, gzip) VALUES ($1, $2, $3, $4)
     ON CONFLICT (key) DO UPDATE SET
       br = COALESCE(EXCLUDED.br, simulation_cache.br),
       gzip = COALESCE(EXCLUDED.gzip, simulation_cache.gzip),
       version = EXCLUDED.version`,
    [cacheRowKey(key), SIMULATION_VERSION, entry.br ?? null, entry.gzip ?? null],
  );
}

async function readPersistedCache(key: string): Promise<CachedSimulation | null> {
  if (!process.env.DATABASE_URL || !(await ensureCacheTable())) return null;
  try {
    const { rows } = await pool.query<{ br: Buffer | null; gzip: Buffer | null }>(
      'SELECT br, gzip FROM simulation_cache WHERE key = $1',
      [cacheRowKey(key)],
    );
    const row = rows[0];
    if (!row) return null;
    const entry: CachedSimulation = {};
    if (row.br) entry.br = row.br;
    if (row.gzip) entry.gzip = row.gzip;
    return entry.br || entry.gzip ? entry : null;
  } catch (error) {
    warnCacheDb(error);
    return null;
  }
}

function writePersistedCache(key: string, entry: CachedSimulation): void {
  if (!process.env.DATABASE_URL) return;
  void persistCacheRow(key, entry).catch(warnCacheDb);
}

export function simulationCacheKey(input: unknown): string {
  return `${SIMULATION_VERSION}:${JSON.stringify(input)}`;
}

export async function storePersistedSimulation(
  key: string,
  entry: { br?: Buffer; gzip?: Buffer },
): Promise<void> {
  await persistCacheRow(key, entry);
}

async function entryJson(entry: CachedSimulation): Promise<string> {
  if (entry.json !== undefined) return entry.json;
  if (entry.br) return (await brotliDecompressAsync(entry.br)).toString('utf8');
  if (entry.gzip) return (await gunzipAsync(entry.gzip)).toString('utf8');
  throw new Error('empty simulation cache entry');
}

async function encodedFor(
  key: string,
  entry: CachedSimulation,
  encoding: Encoding,
): Promise<Buffer> {
  const existing = entry[encoding];
  if (existing) return existing;
  const json = await entryJson(entry);
  const encoded = encoding === 'br'
    ? await brotliAsync(json, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } })
    : await gzipAsync(json, { level: 6 });
  const updated: CachedSimulation = { ...entry, [encoding]: encoded };
  cacheSimulation(key, updated);
  writePersistedCache(key, updated);
  return encoded;
}

function pickEncoding(req: Request): Encoding | 'identity' {
  const chosen = req.acceptsEncodings('br', 'gzip', 'identity');
  return chosen === 'br' || chosen === 'gzip' ? chosen : 'identity';
}

async function sendSimulation(
  req: Request,
  res: Response,
  key: string,
  entry: CachedSimulation,
  cacheStatus: 'hit' | 'miss',
): Promise<void> {
  res.set('x-simulate-cache', cacheStatus);
  res.vary('Accept-Encoding');
  res.set('Cache-Control', 'private, no-store');
  const encoding = pickEncoding(req);
  if (encoding === 'identity') {
    res.type('application/json').send(await entryJson(entry));
    return;
  }
  const encoded = await encodedFor(key, entry, encoding);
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
  const cacheKey = simulationCacheKey(input);
  const cached = cachedSimulation(cacheKey);
  if (cached !== undefined) return sendSimulation(req, res, cacheKey, cached, 'hit');
  const persisted = await readPersistedCache(cacheKey);
  if (persisted) {
    cacheSimulation(cacheKey, persisted);
    return sendSimulation(req, res, cacheKey, persisted, 'hit');
  }
  const encoding = pickEncoding(req);
  const startedAt = performance.now();
  let result: { json?: string; body?: Buffer; timings?: { sim: number; ser: number; str: number; cmp: number } };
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
  const entry: CachedSimulation = {};
  if (encoding === 'identity') {
    if (result.json !== undefined) entry.json = result.json;
  } else if (result.body) {
    entry[encoding] = result.body;
  }
  cacheSimulation(cacheKey, entry);
  if (encoding !== 'identity') writePersistedCache(cacheKey, entry);
  return sendSimulation(req, res, cacheKey, entry, 'miss');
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
