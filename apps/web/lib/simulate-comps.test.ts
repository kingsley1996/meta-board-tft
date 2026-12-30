import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compTile } from '../components/simulate/comp-position.ts';
import { SUMMON_ICONS } from '../components/simulate/summon-icons.ts';
import { compStar, simulateComps } from './simulate-comps.ts';

test('simulateComps maps the live comp list into fieldable setups', () => {
  const comps = simulateComps('vi');
  assert.ok(comps.length >= 40);
  const jax = comps.find((comp) => comp.id === 'bodyguard-jax-edm-reroll');
  assert.ok(jax);
  assert.ok(jax.label.startsWith('S · '));
  assert.equal(jax.units.length, 8);
  assert.equal(jax.units.find((unit) => unit.name === 'Seraphine')?.star, 3);
  assert.equal(jax.units.find((unit) => unit.name === 'K\'Sante')?.star, 2);

  const allUnits = comps.flatMap((comp) => comp.units.map((unit) => unit.name));
  assert.ok(allUnits.includes('Infernal Idol'));
  assert.ok(allUnits.includes('Maracas'));
  assert.ok(allUnits.includes('Ukelele'));
  assert.ok(!allUnits.includes('Akali (True Damage)'));
  assert.ok(allUnits.includes('Akali'));

  const locke = comps.find((comp) => comp.id === 'locke-aurora');
  assert.deepEqual(locke?.units.find((unit) => unit.name === 'Infernal Idol'), { name: 'Infernal Idol', row: 3, col: 2, star: 2, items: [] });
  const beach = comps.find((comp) => comp.id === 'beach-pop-illbeats-encore-graves');
  assert.deepEqual(beach?.units.filter((unit) => /Maracas|Ukelele/.test(unit.name)).map((unit) => [unit.name, unit.row, unit.col]), [['Maracas', 2, 1], ['Ukelele', 1, 3]]);

  for (const comp of comps) {
    for (const unit of comp.units) {
      assert.ok(unit.row >= 0 && unit.row <= 3);
      assert.ok(unit.col >= 0 && unit.col <= 6);
      assert.ok(unit.star === 2 || unit.star === 3);
    }
  }
});

test('compStar defaults to 2 stars and keeps 3-star reroll units', () => {
  assert.equal(compStar(null), 2);
  assert.equal(compStar(2), 2);
  assert.equal(compStar(3), 3);
});

test('compTile preserves the comp hex layout on both teams', () => {
  const HR = Math.sqrt(3) / 2;
  const world = (tile: { col: number; row: number }) => ({ x: tile.col + (tile.row & 1 ? 0.5 : 0), y: tile.row * HR });
  const dist = (a: { col: number; row: number }, b: { col: number; row: number }) => {
    const p = world(a), q = world(b);
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  for (const comp of simulateComps('vi')) {
    for (const team of [0, 1] as const) {
      const placed = comp.units.map((unit) => compTile(team, unit));
      for (let i = 0; i < comp.units.length; i++) {
        const tile = compTile(team, comp.units[i]);
        assert.ok(tile.row >= (team === 0 ? 4 : 0) && tile.row <= (team === 0 ? 7 : 3));
        assert.ok(tile.col >= 0 && tile.col <= 6);
        for (let j = i + 1; j < comp.units.length; j++) {
          assert.ok(Math.abs(dist(placed[i], placed[j]) - dist(comp.units[i], comp.units[j])) < 1e-9, `${comp.id} team ${team}: hex layout shifted`);
        }
      }
    }
  }
});

test('summon icons point at existing Set 19 assets', () => {
  const publicDir = fileURLToPath(new URL('../public', import.meta.url));
  for (const [name, path] of Object.entries(SUMMON_ICONS)) {
    assert.ok(path.startsWith('/tft/set19/'), `${name}: ${path}`);
    assert.ok(existsSync(publicDir + path), `${name}: ${path} missing`);
  }
});
