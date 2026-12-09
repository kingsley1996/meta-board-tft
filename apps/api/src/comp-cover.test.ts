import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { deriveCover } from './comp-cover.ts';

const AUGMENTS = ['Punch Line', 'Dancin\' n\' Prancin\'', 'Band of Thieves', 'Band of Thieves II'];

describe('deriveCover', () => {
  it('an emblem anywhere on the board outranks everything else', () => {
    assert.deepEqual(
      deriveCover({
        title: 'Bodyguard Renata Glasc Reroll',
        boardItems: ['Bodyguard Emblem', 'Warmog\'s Armor'],
        carryItems: ['Warmog\'s Armor'],
        augmentNames: AUGMENTS,
      }),
      { kind: 'item', name: 'Bodyguard Emblem' }
    );
  });

  it('the hero augment the title names becomes an augment badge, longest name first', () => {
    assert.deepEqual(
      deriveCover({
        title: 'Dancin\' n\' Prancin\' Lillia Reroll',
        boardItems: ['Blue Buff'],
        carryItems: ['Blue Buff'],
        augmentNames: AUGMENTS,
      }),
      { kind: 'augment', name: 'Dancin\' n\' Prancin\'' }
    );
    assert.deepEqual(
      deriveCover({ title: 'Band of Thieves II Reroll', boardItems: [], carryItems: [], augmentNames: AUGMENTS }),
      { kind: 'augment', name: 'Band of Thieves II' }
    );
  });

  it('otherwise the carry\'s signature item is the badge, not the first item on the board', () => {
    assert.deepEqual(
      deriveCover({
        title: 'K/DA Ahri Alune',
        boardItems: ['Crownguard', 'Spear of Shojin'],
        carryItems: ['Spear of Shojin', 'Rabadon\'s Deathcap'],
        augmentNames: AUGMENTS,
      }),
      { kind: 'item', name: 'Spear of Shojin' }
    );
  });

  it('a carry with no items falls back to the board, and an empty board gets no badge', () => {
    assert.deepEqual(
      deriveCover({ title: 'Jazz Kayle', boardItems: ['Guinsoo\'s Rageblade'], carryItems: [], augmentNames: AUGMENTS }),
      { kind: 'item', name: 'Guinsoo\'s Rageblade' }
    );
    assert.equal(deriveCover({ title: 'Jazz Kayle', boardItems: [], carryItems: [], augmentNames: AUGMENTS }), null);
  });

  it('a title that only shares a word with an augment is not a match', () => {
    assert.deepEqual(
      deriveCover({
        title: 'Jazz Band of Thieves',
        boardItems: ['Guinsoo\'s Rageblade'],
        carryItems: [],
        augmentNames: AUGMENTS,
      }),
      { kind: 'item', name: 'Guinsoo\'s Rageblade' }
    );
  });
});
