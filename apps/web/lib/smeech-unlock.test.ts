import test from 'node:test';
import assert from 'node:assert/strict';
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import {
  boardCapacity,
  canUnlockSmeech,
  countedTraits,
  evaluateBoard,
  findBestVariants,
  MAX_POOL,
  suggestComps,
  type BoardUnit,
} from './smeech-unlock.ts';
import { smeechCompHints } from './smeech-comps.ts';

const at = (names: string[], stars = 2): BoardUnit[] => names.map((name) => ({ name, stars }));

test('only non-unique traits with a breakpoint count toward Smeech', () => {
  assert.equal(countedTraits.length, 27);
  const names = new Set(countedTraits.map((trait) => trait.name));
  assert.ok(names.has('Jazz'));
  assert.ok(names.has('Heartsteel'));
  assert.ok(names.has('K/DA'));
  assert.ok(!names.has('Collab'));
  assert.ok(!names.has('8-Bit'));
  assert.ok(!names.has('Mystical Instrument'));

  // 8-Bit is a single-champion trait even at its 1-unit breakpoint.
  const eightBitCarrier = tft.champions.find((champion) => champion.traits.includes('8-Bit'))!;
  const unique = evaluateBoard([{ name: eightBitCarrier.name, stars: 2 }]);
  assert.ok(!unique.active.some((trait) => trait.name === '8-Bit'));

  // Collab has normal breakpoints but a random roster each game.
  const sona = evaluateBoard([{ name: 'Sona', stars: 2 }]);
  assert.ok(!sona.traits.some((trait) => trait.name === 'Collab'));
});

test('first breakpoints activate, including one-unit traits', () => {
  const heartsteel = evaluateBoard([{ name: 'Sett', stars: 1 }]);
  assert.ok(heartsteel.active.some((trait) => trait.name === 'Heartsteel'));

  const rnb = evaluateBoard([{ name: 'Mel', stars: 1 }]);
  assert.ok(rnb.active.some((trait) => trait.name === 'R&B'));

  const kda = (board: BoardUnit[]) => evaluateBoard(board).traits.find((trait) => trait.name === 'K/DA')!;
  const twoOnes = kda([{ name: 'Ahri', stars: 1 }, { name: 'Evelynn', stars: 1 }]);
  assert.equal(twoOnes.count, 2);
  assert.equal(twoOnes.active, false);

  const twoStarPlusOne = kda([{ name: 'Ahri', stars: 2 }, { name: 'Evelynn', stars: 1 }]);
  assert.equal(twoStarPlusOne.count, 3);
  assert.equal(twoStarPlusOne.active, true);

  const soloThreeStar = kda([{ name: 'Ahri', stars: 3 }]);
  assert.equal(soloThreeStar.count, 3);
  assert.equal(soloThreeStar.active, true);
});

test('Smeech needs level 9 and 9 active non-unique traits', () => {
  const board = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar', 'Zac']);
  assert.equal(evaluateBoard(board).activeCount, 9);
  assert.equal(canUnlockSmeech(9, 9), true);
  assert.equal(canUnlockSmeech(10, 9), true);
  assert.equal(canUnlockSmeech(8, 9), false);
  assert.equal(canUnlockSmeech(9, 8), false);
  assert.equal(boardCapacity(8), 8);
  assert.equal(boardCapacity(9), 9);
  assert.equal(boardCapacity(10), 10);
});

test('finds every owned board that reaches 9 traits, ignoring spare champions', () => {
  const unlock = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar', 'Zac']);
  const pool = [...unlock, { name: 'Sona', stars: 2 }];
  const result = findBestVariants(pool, 9);
  assert.equal(result.size, 9);
  assert.equal(result.poolSize, 10);
  assert.equal(result.maxCount, 9);
  assert.equal(result.unlocked, true);
  assert.equal(result.variants.length, 1);
  assert.deepEqual(
    result.variants[0].board.map((unit) => unit.name).sort(),
    unlock.map((unit) => unit.name).sort(),
  );
  assert.ok(result.variants.every((variant) => variant.activeCount >= 9));
  // Samira, Vladimir and Zac sit behind unlock quests.
  assert.equal(result.variants[0].locked, true);
});

test('returns every closest board when no combination reaches the threshold', () => {
  // Level 8 fits 8 of the 9 owned champions; the 8-unit core tops out at 8 traits.
  const pool = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar', 'Sona']);
  const result = findBestVariants(pool, 8);
  assert.equal(result.size, 8);
  assert.equal(result.maxCount, 8);
  assert.equal(result.unlocked, false);
  assert.ok(result.variants.length > 0);
  assert.ok(result.variants.every((variant) => variant.board.length === 8 && variant.activeCount === 8));
  const core = ['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar'].sort();
  assert.ok(
    result.variants.some((variant) => variant.board.map((unit) => unit.name).sort().join() === core.join()),
  );
});

test('completes the open slots from the full roster for a short owned pool', () => {
  const core: BoardUnit[] = [
    { name: 'Yone', stars: 2 },
    { name: 'Briar', stars: 1 },
    { name: 'Mel', stars: 2 },
  ];
  const result = findBestVariants(core, 9);
  assert.equal(result.mode, 'complete');
  assert.equal(result.size, 9);
  assert.equal(result.poolSize, 3);
  assert.equal(result.maxCount, 10);
  assert.equal(result.unlocked, true);
  assert.ok(result.variants.length > 0);
  const coreNames = core.map((unit) => unit.name);
  for (const variant of result.variants) {
    assert.equal(variant.board.length, 9);
    assert.equal(variant.activeCount, 10);
    for (const name of coreNames) assert.ok(variant.board.some((unit) => unit.name === name));
    assert.equal(variant.board.find((unit) => unit.name === 'Briar')?.stars, 1);
    assert.ok(variant.board.every((unit) => unit.name !== 'Smeech'));
  }
  const names = new Set(result.variants.map((variant) => variant.board.map((unit) => unit.name).sort().join('|')));
  assert.equal(names.size, result.variants.length);

  // One open slot is checked exhaustively over the catalog.
  const coreEight = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar']);
  const filled = findBestVariants(coreEight, 9);
  assert.equal(filled.mode, 'complete');
  assert.equal(filled.size, 9);
  assert.ok(filled.maxCount >= 9);
  assert.equal(filled.unlocked, true);
  assert.ok(filled.variants.length > 0);
  for (const variant of filled.variants) {
    assert.equal(variant.board.length, 9);
    assert.equal(variant.activeCount, filled.maxCount);
    for (const unit of coreEight) assert.ok(variant.board.some((entry) => entry.name === unit.name));
  }
  assert.ok(filled.variants.some((variant) => variant.board.some((unit) => unit.name === 'Zac')));
});

test('completion keeps owned star levels for K/DA', () => {
  const result = findBestVariants(
    [
      { name: 'Ahri', stars: 2 },
      { name: 'Evelynn', stars: 1 },
      { name: 'Leona', stars: 2 },
    ],
    9,
  );
  assert.equal(result.mode, 'complete');
  assert.equal(result.size, 9);
  assert.ok(result.maxCount >= 9);
  const first = result.variants[0];
  assert.equal(first.board.find((unit) => unit.name === 'Ahri')?.stars, 2);
  assert.equal(first.board.find((unit) => unit.name === 'Evelynn')?.stars, 1);
  assert.ok(first.active.includes('K/DA'));
});

test('enumerates boards from a pool larger than the board limit', () => {
  const unlock = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar', 'Zac']);
  const pool = [...unlock, { name: 'Sona', stars: 2 }, { name: 'Garen', stars: 2 }, { name: 'Lux', stars: 2 }];
  const result = findBestVariants(pool, 9);
  assert.equal(result.poolSize, 12);
  assert.equal(result.size, 9);
  assert.equal(result.variants.length, 1);
  const keys = new Set(result.variants.map((variant) => variant.board.map((unit) => unit.name).join('|')));
  assert.equal(keys.size, result.variants.length);

  // No owned combination hits 9 here, so every board at the max count is listed.
  const partial = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar', 'Sona', 'Garen', 'Lux']);
  const closest = findBestVariants(partial, 9);
  assert.equal(closest.maxCount < 9, true);
  assert.equal(closest.unlocked, false);
  assert.ok(closest.variants.length > 1);
  assert.ok(closest.variants.every((variant) => variant.board.length === 9 && variant.activeCount === closest.maxCount));
});

test('solver keeps star levels for K/DA and drops Smeech, duplicates and unknown names', () => {
  const kda = findBestVariants(
    [
      { name: 'Ahri', stars: 2 },
      { name: 'Evelynn', stars: 1 },
    ],
    2,
  );
  assert.equal(kda.size, 2);
  assert.ok(kda.variants[0].active.includes('K/DA'));
  assert.equal(kda.variants[0].board.find((unit) => unit.name === 'Ahri')?.stars, 2);
  assert.equal(kda.variants[0].board.find((unit) => unit.name === 'Evelynn')?.stars, 1);

  const dirty = findBestVariants(
    [
      { name: 'Smeech', stars: 1 },
      { name: 'Ahri', stars: 1 },
      { name: 'Ahri', stars: 3 },
      { name: 'Evelynn', stars: 1 },
      { name: 'NotAChampion', stars: 1 },
    ],
    2,
  );
  assert.equal(dirty.poolSize, 2);
  assert.equal(dirty.size, 2);
  assert.ok(dirty.variants.every((variant) => variant.board.every((unit) => unit.name !== 'Smeech' && unit.name !== 'NotAChampion')));
  assert.equal(dirty.variants[0].board.find((unit) => unit.name === 'Ahri')?.stars, 1);
  assert.equal(dirty.variants[0].locked, true);
  assert.equal(MAX_POOL, 16);
});

test('comp suggestions rank shared picks and skip comps that need Smeech', () => {
  const hints = smeechCompHints();
  assert.ok(hints.length > 0);
  const championNames = new Set(tft.champions.map((champion) => champion.name));
  for (const comp of hints) {
    assert.ok(comp.units.every((name) => championNames.has(name)), `${comp.name} has unknown unit names`);
    assert.ok(!comp.units.includes('Smeech'));
    assert.ok(comp.carry === null || championNames.has(comp.carry));
  }

  const suggestions = suggestComps(
    ['Yone', 'Briar', 'Mel'],
    ['Yone', 'Briar', 'Mel', 'Ziggs', 'Jax', 'Leona', 'Neeko', 'Alune', 'Lucian'],
    hints,
  );
  assert.ok(suggestions.length > 0);
  assert.ok(suggestions[0].picks >= 1);
  for (let index = 1; index < suggestions.length; index++) {
    assert.ok(suggestions[index - 1].picks >= suggestions[index].picks);
  }
  assert.ok(suggestions.every((comp) => comp.id > 0 && comp.level >= 1));
  assert.deepEqual(suggestComps([], [], hints), []);
});
