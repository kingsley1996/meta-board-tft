import test from 'node:test';
import assert from 'node:assert/strict';
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import {
  boardCapacity,
  canUnlockSmeech,
  countedTraits,
  evaluateBoard,
  suggestChanges,
  type BoardUnit,
} from './smeech-unlock.ts';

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

test('suggestions add a unit when a slot is free and swap when full', () => {
  const eight = at(['Yone', 'Briar', 'Mel', 'Vladimir', 'Samira', 'Aurora', 'Annie', 'Gnar']);
  assert.equal(evaluateBoard(eight).activeCount, 8);

  const adds = suggestChanges(eight, 9);
  assert.ok(adds.length > 0);
  assert.equal(adds[0].action.kind, 'add');
  assert.equal(adds[0].count, 9);
  assert.ok(adds[0].gained.length > 0);
  assert.equal(adds[0].board.length, 9);
  const onBoard = new Set([...eight.map((unit) => unit.name), 'Sona']);
  for (const suggestion of adds) {
    if (suggestion.action.kind === 'upgrade') continue;
    assert.notEqual(suggestion.action.unit.name, 'Smeech');
    assert.ok(!onBoard.has(suggestion.action.unit.name));
  }

  // A full level-9 board with one dead slot: Sona adds only Collab and Producer.
  const full = [...eight, { name: 'Sona', stars: 2 }];
  assert.equal(evaluateBoard(full).activeCount, 8);
  const swaps = suggestChanges(full, 9);
  assert.ok(swaps.length > 0);
  assert.ok(swaps.every((suggestion) => suggestion.action.kind !== 'add'));
  const top = swaps.find((suggestion) => suggestion.action.kind === 'swap');
  assert.ok(top);
  assert.equal(top.board.length, 9);
  assert.ok(top.delta > 0);
  assert.ok(evaluateBoard(top.board).activeCount >= 9);
});

test('star upgrades can activate K/DA without using a slot', () => {
  const kdaBoard: BoardUnit[] = [
    { name: 'Ahri', stars: 1 },
    { name: 'Evelynn', stars: 1 },
  ];
  const upgrade = suggestChanges(kdaBoard, 9, 100).find(
    (suggestion) => suggestion.action.kind === 'upgrade' && suggestion.action.name === 'Ahri',
  );
  assert.ok(upgrade);
  assert.ok(upgrade.gained.includes('K/DA'));
  assert.equal(evaluateBoard(upgrade.board).traits.find((trait) => trait.name === 'K/DA')?.active, true);
});
