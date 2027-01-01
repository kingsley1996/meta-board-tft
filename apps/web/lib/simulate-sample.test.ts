import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const sample = JSON.parse(readFileSync(new URL('../public/simulate/sample.json', import.meta.url), 'utf8')) as {
  setup?: unknown;
  rec?: { winner?: unknown; frames?: unknown[]; units?: Record<string, unknown> };
};

describe('public simulate sample', () => {
  it('ships a complete static record with its setup text', () => {
    assert.equal(typeof sample.setup, 'string');
    assert.match(sample.setup as string, /^Xanh: .+\nĐỏ: /);
    assert.ok(sample.rec);
    assert.ok([0, 1, -1].includes(sample.rec.winner as number));
    assert.ok(Array.isArray(sample.rec.frames) && sample.rec.frames.length > 0);
    assert.ok(sample.rec.units && Object.keys(sample.rec.units).length >= 2);
  });
});
