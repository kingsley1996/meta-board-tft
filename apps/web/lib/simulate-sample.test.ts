import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

type SampleRecord = { setup?: unknown; rec?: { winner?: unknown; frames?: unknown[]; units?: Record<string, unknown> } };
type SampleIndex = { samples?: Array<{ id?: unknown; tier?: unknown; label?: unknown; url?: unknown }> };

const root = new URL('../public/simulate/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('samples.json', root), 'utf8')) as SampleIndex;

describe('public simulate samples', () => {
  it('ships three real comp matchups for tiers S, A and B', () => {
    assert.ok(Array.isArray(index.samples));
    assert.equal(index.samples.length, 3);
    assert.deepEqual(index.samples.map((sample) => sample.tier), ['S', 'A', 'B']);
    for (const sample of index.samples) {
      assert.equal(typeof sample.label, 'string');
      assert.match(String(sample.url), /^\/simulate\/samples\/[sab]\.json$/);
      const record = JSON.parse(readFileSync(new URL(String(sample.url).replace('/simulate/', ''), root), 'utf8')) as SampleRecord;
      assert.equal(typeof record.setup, 'string');
      assert.match(record.setup as string, /^Xanh: .+\nĐỏ: /);
      assert.ok(record.rec);
      assert.ok([0, 1, -1].includes(record.rec.winner as number));
      assert.ok(Array.isArray(record.rec.frames) && record.rec.frames.length > 0);
      assert.ok(record.rec.units && Object.keys(record.rec.units).length >= 2);
    }
  });
});
