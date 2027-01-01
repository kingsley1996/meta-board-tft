import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { brotliCompress, constants as zlibConstants, gzip } from 'node:zlib';
import { parentPort } from 'node:worker_threads';
import { serializeBattleRecord, simulateBattle } from '@tftiq/engine';
import type { BattleInput, EngineDataset } from '@tftiq/engine';
import { sharedDataPath } from './shared-data.ts';

const dataset = JSON.parse(readFileSync(sharedDataPath('set19.dataset.json'), 'utf8')) as EngineDataset;
const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);

type Encoding = 'br' | 'gzip' | 'identity';

parentPort!.on('message', (message: { id: number; input: BattleInput; encoding: Encoding }) => {
  void run(message);
});

async function run(message: { id: number; input: BattleInput; encoding: Encoding }): Promise<void> {
  const port = parentPort!;
  try {
    const t0 = performance.now();
    const record = simulateBattle(dataset, message.input);
    const t1 = performance.now();
    const serialized = serializeBattleRecord(dataset, record);
    const t2 = performance.now();
    const payload = JSON.stringify({ rec: serialized, warnings: record.warnings });
    const t3 = performance.now();
    let json: string | undefined;
    let body: Uint8Array | undefined;
    if (message.encoding === 'identity') {
      json = payload;
    } else if (message.encoding === 'br') {
      body = await brotliAsync(payload, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } });
    } else if (message.encoding === 'gzip') {
      body = await gzipAsync(payload, { level: 6 });
    }
    const t4 = performance.now();
    const timings = { sim: t1 - t0, ser: t2 - t1, str: t3 - t2, cmp: t4 - t3 };
    // Compressed responses don't send the ~1.5 MB JSON string across the worker
    // boundary; main keeps only the compressed bytes.
    port.postMessage({ id: message.id, ok: true, json, body, timings });
  } catch (error) {
    const detail = error instanceof Error ? error.stack ?? error.message : String(error);
    port.postMessage({ id: message.id, ok: false, error: detail });
  }
}
