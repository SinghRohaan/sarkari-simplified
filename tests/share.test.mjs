import test from 'node:test';
import assert from 'node:assert/strict';
import { samples } from '../js/samples.js';
import { sampleSummary } from '../js/samples.translations.js';
import { shareText, whatsappLink } from '../js/share.js';

test('deadlines come before the steps, and the disclaimer is always there', () => {
  for (const lang of ['en', 'hi', 'mr']) {
    const s = sampleSummary(samples, 'propertyTax', lang);
    const t = shareText(s, lang, true);
    assert.ok(t.indexOf(s.deadlines[0].value) < t.indexOf(s.todo[0]));
    assert.match(t, /singhrohaan\.github\.io/);
  }
});
test('unverified amounts say so, and stray formatting is removed', () => {
  const t = shareText({ says: 'Pay *now*', who: '', todo: [], deadlines: [{ value: '₹900', item: 'fine', verified: false }] }, 'en');
  assert.match(t, /₹900\*: fine \(not verified\)/);
  assert.match(t, /^\*Pay now\*/);
});
test('the link carries the whole message', () => {
  assert.equal(new URL(whatsappLink('a & b\n₹5')).searchParams.get('text'), 'a & b\n₹5');
});
