// Precomputes the default "Mô phỏng" matchups between the most played comps
// (builder defaults: seed 1, traits on, targeting path, level 8) and stores the
// compressed payloads in the persistent simulation_cache table.
//
// Dry run on any machine:  npm run precompute:simulations --workspace @tftiq/api -- --limit 8 --dry-run
// Upload to prod cache:     RENDER_GIT_COMMIT=<deployed-sha> npm run precompute:simulations --workspace @tftiq/api -- --limit 8 --prod
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { brotliCompress, constants as zlibConstants, gzip } from 'node:zlib';
import { normalizeSimulateRequest, serializeBattleRecord, simulateBattle } from '@tftiq/engine';
import type { EngineDataset, OriginalUnitSetup, SimulateRequest } from '@tftiq/engine';
import { sharedDataPath } from '../src/shared-data.ts';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const prod = args.includes('--prod');
const limitIndex = args.indexOf('--limit');
const limit = Math.max(2, Math.min(20, Number(limitIndex >= 0 ? args[limitIndex + 1] : 8) || 8));

if (!process.env.RENDER_GIT_COMMIT) {
  process.env.RENDER_GIT_COMMIT = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim().slice(0, 8);
}
if (prod) {
  if (!process.env.PROD_DATABASE_URL) throw new Error('PROD_DATABASE_URL is required with --prod');
  process.env.DATABASE_URL = process.env.PROD_DATABASE_URL;
}

const dataset = JSON.parse(readFileSync(sharedDataPath('set19.dataset.json'), 'utf8')) as EngineDataset;
const meta = JSON.parse(readFileSync(new URL('../../../packages/shared/data/meta.json', import.meta.url), 'utf8')) as {
  comps: Array<{
    slug: string;
    tier: string;
    title: string;
    stats?: { games?: number };
    units: Array<{ name: string; row: number; col: number; stars?: number | null; items?: string[] }>;
  }>;
};
const itemNames = new Set(Object.values(dataset.items).map((item) => item.name));
const BOARD_SUMMONS = new Set(['Infernal Idol', 'Maracas', 'Ukelele']);
const unitName = (name: string) => (name === 'Akali (True Damage)' ? 'Akali' : name);
const tileNumber = (col: number, row: number) => (row >= 4 ? (7 - row) * 7 + col + 1 : row * 7 + (6 - col) + 1);
const compTile = (team: 0 | 1, unit: { col: number; row: number }) => team === 0
  ? { col: unit.col, row: 4 + unit.row }
  : { col: 6 - unit.col, row: 3 - unit.row };

function compSetup(comp: (typeof meta.comps)[number], team: 0 | 1): OriginalUnitSetup[] {
  const units: OriginalUnitSetup[] = [];
  for (const unit of comp.units) {
    if (BOARD_SUMMONS.has(unit.name)) continue;
    const tile = compTile(team, unit);
    units.push({
      name: unitName(unit.name),
      team,
      col: tile.col,
      row: tile.row,
      star: unit.stars && unit.stars >= 3 ? 3 : 2,
      items: (unit.items ?? []).filter((item) => itemNames.has(item)),
    });
  }
  // setupToText writes units ordered by tile number; match that normalized order.
  return units.sort((a, b) => tileNumber(a.col, a.row) - tileNumber(b.col, b.row));
}

const comps = [...meta.comps]
  .sort((a, b) => (b.stats?.games ?? 0) - (a.stats?.games ?? 0))
  .slice(0, limit);

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);
const pairs: Array<{ key: string; br: Buffer; gzip: Buffer; label: string }> = [];
const seen = new Set<string>();

// Imported lazily so --dry-run doesn't touch the database module at all.
const runtime = prod || !dryRun
  ? await import('../src/simulate.ts')
  : null;
const cacheVersion = runtime?.SIMULATION_VERSION ?? '';

for (const left of comps) {
  for (const right of comps) {
    if (left.slug === right.slug) continue;
    const request: SimulateRequest = {
      setup: [...compSetup(left, 0), ...compSetup(right, 1)],
      seed: 1,
      opts: { traits: true, critAvg: false, targeting: 'path', hype: 0, level: 8, collab: [], augments: [[], []] },
    };
    const input = normalizeSimulateRequest(dataset, request);
    const key = runtime
      ? runtime.simulationCacheKey(input)
      : `${cacheVersion || 'dry'}:${JSON.stringify(input)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const record = simulateBattle(dataset, input);
    const json = JSON.stringify({ rec: serializeBattleRecord(dataset, record), warnings: record.warnings });
    const [br, gz] = await Promise.all([
      brotliAsync(json, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } }),
      gzipAsync(json, { level: 6 }),
    ]);
    pairs.push({ key, br, gzip: gz, label: `${left.slug} vs ${right.slug}` });
    console.log(`built ${pairs.length}: ${left.slug} vs ${right.slug} (${(br.length / 1024).toFixed(0)} KB br)`);
  }
}

const totalKb = pairs.reduce((total, pair) => total + pair.br.length + pair.gzip.length, 0) / 1024;
console.log(`prepared ${pairs.length} matchups, ${(totalKb / 1024).toFixed(1)} MB br+gzip (version ${runtime?.SIMULATION_VERSION ?? 'dry-run'})`);
if (dryRun) {
  console.log('dry run: nothing written');
  process.exit(0);
}

if (!runtime) throw new Error('simulate runtime unavailable');
const { pool } = await import('../src/db.ts');
try {
  const batchSize = 4;
  for (let index = 0; index < pairs.length; index += batchSize) {
    const batch = pairs.slice(index, index + batchSize);
    await Promise.all(batch.map((pair) => runtime.storePersistedSimulation(pair.key, { br: pair.br, gzip: pair.gzip })));
    console.log(`stored ${Math.min(index + batchSize, pairs.length)}/${pairs.length}`);
  }
} finally {
  await pool.end();
}
