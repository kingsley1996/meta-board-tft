import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BEST_IN_SLOT,
  bestInSlotHref,
  bestInSlotQueryString,
  getBestInSlotData,
  getTopArtifacts,
  gradeFor,
  parseBestInSlotQuery,
} from './best-in-slot.ts';

describe('best in slot ratings', () => {
  it('maps scores to the published S+/S/A thresholds', () => {
    assert.equal(gradeFor(9), 'S+');
    assert.equal(gradeFor(8.99), 'S');
    assert.equal(gradeFor(7), 'S');
    assert.equal(gradeFor(6.99), 'A');
    assert.equal(gradeFor(4.5), 'A');
    assert.equal(gradeFor(4.49), null);
  });

  it('ships real unit-item pairs, comps and filters from the DataTFT snapshot', () => {
    const data = getBestInSlotData('en');
    assert.equal(data.source.provider, 'DataTFT');
    assert.ok(data.source.patch);
    assert.ok(data.units.length >= 60);
    assert.ok(data.items.length >= 80);
    assert.ok(data.pairs.length >= 1000);
    assert.ok(data.comps.length >= 30);
    assert.equal(data.components.length, 10);
    assert.ok(data.pairs.every((pair) => pair.delta < 0 && pair.score >= BEST_IN_SLOT.a));
    assert.ok(data.pairs.every((pair) => ['S+', 'S', 'A'].includes(pair.grade)));
    assert.deepEqual(new Set(data.pairs.map((pair) => data.items.find((item) => item.name === pair.item)?.category)), new Set(['normal', 'artifact', 'emblem', 'radiant']));
    const items = new Set(data.items.map((item) => item.name));
    assert.ok(data.comps.every((comp) => comp.heroes.every((hero) => hero.items.every((entry) => items.has(entry.item)))));
  });

  it('reads and writes the DataTFT query format', () => {
    const state = parseBestInSlotQuery({ view: 'equip', equip: 'artifact', sort: 'rating', cost: 'all', heroType: 'all' });
    assert.equal(state.view, 'item');
    assert.equal(state.category, 'artifact');
    assert.equal(state.sort, 'rating');
    assert.deepEqual(state.costs, []);
    assert.equal(state.unitType, 'all');
    assert.equal(bestInSlotQueryString(state), 'view=equip&equip=artifact&sort=rating&cost=all&heroType=all');
    assert.equal(
      bestInSlotHref('vi', state),
      '/vi/best-in-slot?view=equip&equip=artifact&sort=rating&cost=all&heroType=all',
    );

    const filtered = parseBestInSlotQuery({ view: 'hero', equip: 'common', sort: 'cost', cost: '2,4', heroType: 'ap-fighter', q: 'Ahri' });
    assert.equal(filtered.view, 'unit');
    assert.equal(filtered.category, 'normal');
    assert.equal(filtered.sort, 'cost');
    assert.deepEqual(filtered.costs, [2, 4]);
    assert.equal(filtered.unitType, 'AP Fighter');
    assert.equal(bestInSlotQueryString(filtered), 'view=hero&equip=common&sort=cost&cost=2%2C4&heroType=ap-fighter&q=Ahri');
  });

  it('picks the six top artifact pairs for the home snapshot', () => {
    const artifacts = getTopArtifacts('en');
    assert.equal(artifacts.length, 6);
    assert.ok(artifacts.every((card) => card.item.category === 'artifact' && card.units.length > 0 && card.units.length <= 4));
    assert.ok(artifacts.every((card, index) => index === 0 || artifacts[index - 1]!.topScore >= card.topScore));
  });
});
