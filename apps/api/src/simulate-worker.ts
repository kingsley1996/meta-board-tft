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
    const record = simulateBattle(dataset, message.input);
    const json = JSON.stringify({ rec: serializeBattleRecord(dataset, record), warnings: record.warnings });
    let body: Uint8Array | undefined;
    if (message.encoding === 'br') {
      body = await brotliAsync(json, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } });
    } else if (message.encoding === 'gzip') {
      body = await gzipAsync(json, { level: 6 });
    }
    port.postMessage({ id: message.id, ok: true, json, body });
  } catch (error) {
    const detail = error instanceof Error ? error.stack ?? error.message : String(error);
    port.postMessage({ id: message.id, ok: false, error: detail });
  }
}
