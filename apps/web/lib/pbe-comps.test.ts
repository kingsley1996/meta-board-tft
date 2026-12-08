import test from 'node:test';
import assert from 'node:assert/strict';
import set19Comps from '@tftiq/shared/data/set19-comps.json' with { type: 'json' };
import { pbeCompsResponse } from './pbe-comps.ts';

test('TFT Academy matches are conservative, unique, and attributed', () => {
  const matched = set19Comps.comps.flatMap((comp) => comp.academy ? [{ ...comp, academy: comp.academy }] : []);
  assert.ok(matched.length >= 20);
  assert.equal(new Set(matched.map((comp) => comp.academy.slug)).size, matched.length);
  for (const comp of matched) {
    const academy = comp.academy;
    assert.ok(academy);
    assert.ok(academy.match.score >= 0.6);
    assert.ok(academy.url.startsWith('https://tftacademy.com/tierlist/comps/set-19-'));
    assert.ok(comp.augments.length > 0);
    assert.ok(comp.stages.length > 0);
    assert.ok(comp.tips.includes('TFT Academy:'));
  }
});

test('PBE adapter exposes Academy editorials only on matched comps', () => {
  const response = pbeCompsResponse('en');
  const source = set19Comps.comps.find((comp) => comp.academy);
  if (!source?.academy) throw new Error('expected at least one Academy-matched comp');
  const academy = source.academy;
  const enriched = response.comps.find((comp) => comp.slug === String(source.id));
  assert.ok(enriched);
  assert.ok(enriched.augments.length);
  assert.ok(enriched.stages.length);
  assert.ok(enriched.tips.includes('TFT Academy:'));
  assert.equal(enriched.title, source.name);
  assert.equal(enriched.titleVi, source.nameVi);
  assert.equal(enriched.style, academy.style);
  assert.equal(enriched.difficulty, academy.difficulty);

  const vietnamese = pbeCompsResponse('vi').comps.find((comp) => comp.slug === String(source.id));
  assert.equal(vietnamese?.title, source.nameVi);

  const unmatched = response.comps.find((comp) => !comp.augments.length);
  if (!unmatched) throw new Error('expected at least one unmatched comp');
  assert.equal(unmatched.tips, '');
  assert.deepEqual(unmatched.stages, []);
});
