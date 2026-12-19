import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { championOptions, compMatchesChampions, filterChampionOptions } from './comp-search.ts';

const comp = {
  carry: { name: 'Senna' },
  units: [{ name: 'Senna' }, { name: 'Wukong' }, { name: 'Neeko' }],
};

describe('comp board champion search', () => {
  it('offers every champion with an icon and localized label', () => {
    const en = championOptions('en');
    const vi = championOptions('vi');
    assert.ok(en.length > 50);
    assert.equal(en.find((option) => option.name === 'Ahri')?.icon, '/tft/set19/champions/da-19-ahri.webp');
    assert.equal(vi.find((option) => option.name === 'Wukong')?.label, 'Ngộ Không');
  });

  it('narrows suggestions by English or localized name and hides picked ones', () => {
    const options = championOptions('vi');
    const text = filterChampionOptions(options, 'wuk', []).map((option) => option.name);
    assert.deepEqual(text, ['Wukong']);
    assert.deepEqual(filterChampionOptions(options, 'ngộ', []).map((option) => option.name), ['Wukong']);
    assert.equal(filterChampionOptions(options, '', ['Wukong']).some((option) => option.name === 'Wukong'), false);
  });

  it('matches only comps holding every picked champion', () => {
    assert.equal(compMatchesChampions(comp, []), true);
    assert.equal(compMatchesChampions(comp, ['Neeko']), true);
    assert.equal(compMatchesChampions(comp, ['Neeko', 'Wukong']), true);
    assert.equal(compMatchesChampions(comp, ['Wukong', 'Ahri']), false);
    assert.equal(compMatchesChampions({ carry: { name: 'Wukong' } }, ['Wukong']), true);
  });
});
