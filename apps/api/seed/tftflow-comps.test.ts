import test from 'node:test';
import assert from 'node:assert/strict';
import { translateCompTitle } from './tftflow-comps.ts';

test('translates champion and trait words in tftflow titles', () => {
  assert.equal(translateCompTitle('Yunara Slayer Reroll'), 'Yunara Đồ Tể Reroll');
  assert.equal(translateCompTitle('Ahri Arcanist'), 'Ahri Pháp Sư');
  assert.equal(translateCompTitle('Slayer'), 'Đồ Tể');
  assert.equal(translateCompTitle('Elise Juggernaut'), 'Elise Dũng Sĩ');
  assert.equal(translateCompTitle('Elise Slayer-Emblem'), 'Ấn Elise Đồ Tể');
});

test('keeps separators and unknown words as written', () => {
  assert.equal(translateCompTitle('Cinderling / Pebbles Riftbeast'), 'Cinderling / Pebbles Riftbeast');
  assert.equal(translateCompTitle('Yunara & Elise Slayer'), 'Yunara & Elise Đồ Tể');
  assert.equal(translateCompTitle('Yunara Reroll'), 'Yunara Reroll');
});
