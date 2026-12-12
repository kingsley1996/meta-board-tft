import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { SUMMON_UNITS } from '../src/comps.ts';

// Set 19's Beach Pop instruments and Rock's Infernal Idol are board slots, not
// champions, so the catalog has no row for them and a seed write that names one
// is exactly the kind of thing that breaks silently. Guard the three places a
// summon has to line up: the seed's board, meta.json's copy of it, and the art.
type Comp = { slug: string; units: { name: string }[] };

const read = (path: string | URL) => JSON.parse(readFileSync(path, 'utf8'));
const seed: Comp[] = read(new URL('./comps.json', import.meta.url));
const meta: Comp[] = read(new URL('../../../packages/shared/data/meta.json', import.meta.url)).comps;
const champions = new Set<string>(read(new URL('../../../packages/shared/data/tft.json', import.meta.url)).champions.map((c: { name: string }) => c.name));
const board = (comp: Comp) => comp.units.map((unit) => unit.name).join(',');

test('every seed board unit is a champion or a known summon', () => {
  for (const comp of seed) {
    for (const unit of comp.units) {
      assert.ok(champions.has(unit.name) || SUMMON_UNITS[unit.name], `${comp.slug}: ${unit.name} is neither`);
    }
  }
});

test('meta.json lists the same board as the seed', () => {
  const bySlug = new Map(meta.map((comp) => [comp.slug, comp]));
  assert.equal(meta.length, seed.length);
  for (const comp of seed) assert.equal(board(bySlug.get(comp.slug)!), board(comp), comp.slug);
});

test('every summon icon ships in the web bundle', () => {
  const publicRoot = fileURLToPath(new URL('../../web/public', import.meta.url));
  for (const [name, summon] of Object.entries(SUMMON_UNITS)) {
    assert.ok(existsSync(join(publicRoot, summon.icon)), `${name} icon ${summon.icon} is missing`);
  }
});
