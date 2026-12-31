import { readFileSync } from 'node:fs';
import { Router } from 'express';
import { normalizeSimulateRequest, serializeBattleRecord, simulateBattle, validateSimulateRequest } from '@tftiq/engine';
import type { EngineDataset, SimulateRequest } from '@tftiq/engine';
import { checkRateLimit } from './assistant/rate-limit.ts';
import { sharedDataPath } from './shared-data.ts';

const dataset = JSON.parse(readFileSync(sharedDataPath('set19.dataset.json'), 'utf8')) as EngineDataset;

// The engine is synchronous, so every battle holds the single API process until
// it finishes (~0.2–0.6 s). Caps: 12 requests per minute per IP and 60 per minute
// for the whole process, roughly one battle per second at full load.
const IP_PER_WINDOW = 12;
const ALL_PER_WINDOW = 60;
const MAX_SETUP = 56;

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

simulateRouter.post('/simulate', (req, res) => {
  const limit = checkRateLimit(`simulate:ip:${req.ip}`, IP_PER_WINDOW);
  const overall = limit.allowed ? checkRateLimit('simulate:all', ALL_PER_WINDOW) : limit;
  if (!overall.allowed) return res.status(429).json({ error: 'rate_limited', retryAfter: overall.retryAfter });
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
