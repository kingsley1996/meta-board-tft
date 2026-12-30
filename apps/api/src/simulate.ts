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
  const record = simulateBattle(dataset, input);
  return res.json({ rec: serializeBattleRecord(dataset, record), warnings: record.warnings });
});
