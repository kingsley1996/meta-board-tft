// Local HTTP benchmark for /api/simulate using the three public 8v8 samples.
// Run with `npm run bench:simulate --workspace @tftiq/api`.
import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import express from 'express';
import { tileFromNumber } from '../../../packages/engine/src/hex.ts';
import type { OriginalUnitSetup, SimulateRequest } from '@tftiq/engine';
import { simulateRouter } from '../src/simulate.ts';

const SAMPLES = ['s', 'a', 'b'];
const SAMPLE_DIR = new URL('../../web/public/simulate/samples/', import.meta.url);

function sampleRequest(id: string): SimulateRequest {
  const sample = JSON.parse(readFileSync(new URL(`${id}.json`, SAMPLE_DIR), 'utf8')) as { setup: string };
  const setup: OriginalUnitSetup[] = [];
  let optsLine = '';
  for (const line of sample.setup.split('\n')) {
    const teamMatch = line.match(/^(Xanh|Đỏ)\s*:\s*(.*)$/);
    if (!teamMatch) {
      if (/^Cài đặt:/i.test(line)) optsLine = line;
      continue;
    }
    const team = teamMatch[1] === 'Xanh' ? 0 : 1;
    for (const part of teamMatch[2]!.split('|').map((value) => value.trim()).filter(Boolean)) {
      if (part.includes('(cây)')) continue;
      const unit = part.match(/^(.+?)\s*@\s*(\d+)(?:\s+(\d)\s*★)?(?:\s*\[([^\]]*)\])?/);
      if (!unit) throw new Error(`Unparsed sample unit: ${part}`);
      const tile = tileFromNumber(Number(unit[2]), team);
      setup.push({
        name: unit[1]!.trim(),
        team,
        col: tile.col,
        row: tile.row,
        star: Number(unit[3] ?? 1),
        items: unit[4] ? unit[4].split('+').map((item) => item.trim()).filter(Boolean) : [],
      });
    }
  }
  const seed = Number(optsLine.match(/seed\s+(\d+)/i)?.[1] ?? 1);
  const level = Number(optsLine.match(/cấp\s+(\d+)/i)?.[1] ?? 8);
  return {
    setup,
    seed,
    opts: {
      traits: !/tộc hệ tắt/i.test(optsLine),
      critAvg: /crit trung bình/i.test(optsLine),
      targeting: (optsLine.match(/nhắm\s+([\w-]+)/i)?.[1] ?? 'euclidean') as SimulateRequest['opts'] extends infer O
        ? O extends { targeting?: infer T } ? T : never : never,
      hype: Number(optsLine.match(/hype\s+(\d+)/i)?.[1] ?? 0),
      level,
    },
  };
}

async function withServer(): Promise<{ base: string; close: () => void }> {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    (req as { authUser?: unknown }).authUser = { id: 'bench', email: 'bench@example.com' };
    next();
  });
  app.use('/api', simulateRouter);
  const server: Server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const port = (server.address() as { port: number }).port;
  return { base: `http://127.0.0.1:${port}`, close: () => server.close() };
}

async function hit(base: string, body: SimulateRequest, encoding: string) {
  const start = performance.now();
  const res = await fetch(`${base}/api/simulate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'accept-encoding': encoding },
    body: JSON.stringify(body),
  });
  const bytes = (await res.arrayBuffer()).byteLength;
  return {
    ms: Number((performance.now() - start).toFixed(1)),
    status: res.status,
    bytes,
    cache: res.headers.get('x-simulate-cache'),
    encoding: res.headers.get('content-encoding'),
  };
}

const { base, close } = await withServer();
try {
  for (const id of SAMPLES) {
    const body = sampleRequest(id);
    const miss = await hit(base, body, 'gzip');
    const brHit = await hit(base, body, 'br');
    const brCached = await hit(base, body, 'br');
    if (miss.status !== 200 || brCached.status !== 200) throw new Error(`simulate failed for sample ${id}`);
    console.log(JSON.stringify({ sample: id, units: body.setup.length, miss, brHit, brCached }));
  }
} finally {
  close();
}
