import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Router, type Request, type Response } from 'express';
import { normalizeSimulateRequest, serializeBattleRecord, simulateBattle, validateSimulateRequest } from '@tftiq/engine';
import type { EngineDataset, SimulateRequest } from '@tftiq/engine';
import { checkRateLimit } from './assistant/rate-limit.ts';
import { currentAccountUser, type AuthedRequest } from './auth-routes.ts';
import { pool } from './db.ts';
import { sharedDataPath } from './shared-data.ts';

const dataset = JSON.parse(readFileSync(sharedDataPath('set19.dataset.json'), 'utf8')) as EngineDataset;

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
const CACHE_MAX_ENTRIES = 16;
const CACHE_MAX_CHARS = 24_000_000;
const simulationCache = new Map<string, string>();
let cachedChars = 0;

function cachedSimulation(key: string): string | undefined {
  const hit = simulationCache.get(key);
  if (hit === undefined) return undefined;
  simulationCache.delete(key);
  simulationCache.set(key, hit);
  return hit;
}

function cacheSimulation(key: string, payload: string): void {
  if (payload.length > 4_000_000) return;
  simulationCache.set(key, payload);
  cachedChars += payload.length;
  while (simulationCache.size > CACHE_MAX_ENTRIES || cachedChars > CACHE_MAX_CHARS) {
    const oldest = simulationCache.entries().next().value;
    if (!oldest) break;
    simulationCache.delete(oldest[0]);
    cachedChars -= oldest[1].length;
  }
}

export const simulateRouter = Router();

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
  const cacheKey = JSON.stringify(input);
  const cached = cachedSimulation(cacheKey);
  if (cached !== undefined) {
    return res.type('application/json').set('x-simulate-cache', 'hit').send(cached);
  }
  const record = simulateBattle(dataset, input);
  const payload = JSON.stringify({ rec: serializeBattleRecord(dataset, record), warnings: record.warnings });
  cacheSimulation(cacheKey, payload);
  return res.type('application/json').set('x-simulate-cache', 'miss').send(payload);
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
