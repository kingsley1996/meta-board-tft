import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import set19 from '@tftiq/shared/data/set19.json' with { type: 'json' };
import set19Comps from '@tftiq/shared/data/set19-comps.json' with { type: 'json' };

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));

test('Set 19 catalog has stable ids, unlocks, items, and encounters', () => {
  assert.equal(set19.champions.length, 94);
  assert.equal(new Set(set19.champions.map((champion) => champion.apiName)).size, 94);
  assert.equal(set19.champions.filter((champion) => champion.unlock).length, 32);
  for (const champion of set19.champions.filter((row) => row.unlock)) {
    if (!champion.unlock) throw new Error('expected unlock metadata');
    assert.ok(champion.unlock.en);
    assert.ok(champion.unlock.vi);
  }
  const sevenCost = set19.champions.filter((champion) => champion.cost === 7);
  assert.equal(sevenCost.length, 4);
  assert.ok(sevenCost.every((champion) => champion.unlock));
  assert.equal(set19.items.length, 159);
  assert.equal(set19.encounters.length, 25);
});

test('every PBE comp uses its localized MetaTFT name', () => {
  for (const comp of set19Comps.comps) {
    assert.ok(comp.name, `comp ${comp.id} has no English name`);
    assert.ok(comp.nameVi, `comp ${comp.id} has no Vietnamese name`);
    assert.ok(!/\b(?:DA_|TFT)/.test(comp.name), `comp ${comp.id} still has an API-name title`);
    assert.ok(!/\b(?:DA_|TFT)/.test(comp.nameVi), `comp ${comp.id} still has an API-name Vietnamese title`);
  }
});

test('Set 19 catalog icons resolve to real files', () => {
  const icons = [
    ...set19.champions.map((row) => row.icon),
    ...set19.traits.map((row) => row.icon),
    ...set19.augments.map((row) => row.icon),
    ...set19.items.map((row) => row.icon),
  ].flatMap((icon) => icon ? [icon] : []);
  for (const icon of icons) assert.ok(fs.existsSync(path.join(publicRoot, icon.replace(/^\//, ''))), icon);
});

test('PBE comp units carry the same lock state as the catalog', () => {
  const unlocks = new Map(set19.champions.flatMap((champion) => champion.unlock ? [[champion.apiName, champion.unlock] as const] : []));
  for (const comp of set19Comps.comps) {
    for (const unit of comp.units) {
      assert.equal(unit.locked, unlocks.has(unit.api));
      if (unit.locked) assert.ok(unit.unlockLabel);
    }
  }
});
