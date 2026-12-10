import test from 'node:test';
import assert from 'node:assert/strict';
import set19 from '@tftiq/shared/data/set19.json' with { type: 'json' };
import { getTip } from './tips.ts';

// The live catalog carries no unlock field, so the hover card reads it from the
// set-19 snapshot. Every champion the snapshot marks must say why in both
// languages, and a champion it does not mark must not grow a lock line.
test('the champion popup carries the unlock quest, in each language', () => {
  // The popup looks champions up by name, and Akali has two snapshot entries
  // (K/DA, True Damage) with different quests, so either one is a correct answer.
  const questsByName = new Map<string, { en: string; vi: string }[]>();
  for (const champion of set19.champions) {
    if (!champion.unlock) continue;
    questsByName.set(champion.name, [...(questsByName.get(champion.name) ?? []), champion.unlock]);
  }
  assert.ok(questsByName.size > 0);
  for (const [name, quests] of questsByName) {
    const en = getTip('champion', name, 'en') as { kind: string; unlock: string | null } | null;
    const vi = getTip('champion', name, 'vi') as { kind: string; unlock: string | null } | null;
    assert.equal(en?.kind, 'champion');
    assert.equal(vi?.kind, 'champion');
    assert.ok(quests.some((quest) => quest.en === en!.unlock), `${name} (en)`);
    assert.ok(quests.some((quest) => quest.vi === vi!.unlock), `${name} (vi)`);
  }
});

test('a champion with no unlock quest has no lock line', () => {
  const plain = set19.champions.find((champion) => !champion.unlock);
  assert.ok(plain);
  const tip = getTip('champion', plain.name, 'vi');
  assert.equal(tip?.kind, 'champion');
  assert.equal((tip as { unlock: string | null }).unlock, null);
});
