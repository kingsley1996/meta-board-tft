import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.ok(!allUnits.includes('Infernal Idol'));
  assert.ok(!allUnits.includes('Maracas'));
  assert.ok(!allUnits.includes('Ukelele'));
  assert.ok(!allUnits.includes('Akali (True Damage)'));
  assert.ok(allUnits.includes('Akali'));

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
