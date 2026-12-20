import test from 'node:test';
import assert from 'node:assert/strict';
import { samples } from '../js/samples.js';
import { sampleSummary } from '../js/samples.translations.js';
import { labels } from '../js/labels.js';

test('every sample has matching Hindi and Marathi versions', () => {
  for (const key of Object.keys(samples)) {
    for (const lang of ['hi', 'mr']) {
      const s = sampleSummary(samples, key, lang);
      assert.equal(s.deadlines.length, samples[key].summary.deadlines.length, `${key}/${lang}`);
      assert.equal(s.todo.length, samples[key].summary.todo.length, `${key}/${lang}`);
      assert.match(s.says, /[\u0900-\u097F]/);
    }
  }
});
test('every label exists in all three languages', () => {
  for (const lang of ['hi', 'mr']) assert.deepEqual(Object.keys(labels[lang]), Object.keys(labels.en));
});
