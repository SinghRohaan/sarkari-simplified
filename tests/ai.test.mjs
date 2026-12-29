// Summaries with made-up API responses: no network, no key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { summarise, toSummary, errorCode, MAX_CHARS } from '../js/ai.js';
import { findQuote, markOriginal, splitNotice } from '../js/quotes.js';

const notice = 'Pay the fee of ₹500 on or\nbefore 31st January 2027.\n\nLate payment attracts a “penalty” of ₹50.';
const answer = {
  is_notice: true, what_it_says: 'Pay ₹500 by 31 January.', who_it_affects: 'Everyone',
  deadlines_and_amounts: [
    { value: '31 Jan 2027', item: 'last day', source_quote: 'on or before 31st January 2027' },
    { value: '₹900', item: 'made up', source_quote: 'a fine of ₹900' },
  ],
  what_to_do: ['Pay the fee'], confidence_notes: '',
};
const reply = (status, body) => async () => ({ status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
const gemini = (o, finishReason = 'STOP') => ({ candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify(o) }] } }] });
const claude = (o, stop_reason = 'end_turn') => ({ stop_reason, content: [{ type: 'text', text: JSON.stringify(o) }] });
const run = (provider, fetch, extra) => summarise({ provider, key: 'k', notice, lang: 'en', fetch, ...extra });
const fails = (p, code) => assert.rejects(p, (e) => e.code === code);

for (const [provider, wrap] of [['gemini', gemini], ['claude', claude]]) {
  test(`${provider}: real quotes verified, invented ones flagged`, async () => {
    const s = await run(provider, reply(200, wrap(answer)));
    assert.deepEqual(s.deadlines.map((d) => d.verified), [true, false]);
    assert.equal(s.says, answer.what_it_says);
  });
}

test('key travels in a header, never in the URL or body', async () => {
  for (const provider of ['gemini', 'claude']) {
    let seen;
    await run(provider, async (url, init) => { seen = { url, init }; return reply(200, provider === 'gemini' ? gemini(answer) : claude(answer))(); }, { key: 'SECRET' });
    assert.ok(!seen.url.includes('SECRET') && !seen.init.body.includes('SECRET'));
    assert.ok(Object.values(seen.init.headers).includes('SECRET'));
  }
});

test('each failure gets its own message code', async () => {
  await fails(run('claude', reply(401, '')), 'bad-key');
  await fails(run('gemini', reply(400, 'reason: API_KEY_INVALID')), 'bad-key');
  await fails(run('gemini', reply(429, '')), 'quota');
  await fails(run('claude', reply(400, 'Your credit balance is too low')), 'quota');
  await fails(run('claude', reply(529, '')), 'busy');
  await fails(run('claude', async () => { throw new TypeError('Failed to fetch'); }), 'network');
  await fails(run('claude', reply(200, claude(answer, 'max_tokens'))), 'too-long');
  await fails(run('gemini', reply(200, gemini(answer, 'SAFETY'))), 'refused');
  await fails(run('gemini', reply(200, gemini({ ...answer, is_notice: false }))), 'not-a-notice');
  await fails(run('claude', reply(200, claude({ hello: 1 }))), 'garbled');
  await fails(run('claude', reply(200, claude(answer)), { notice: 'x'.repeat(MAX_CHARS + 1) }), 'too-long');
  assert.equal(errorCode(400, 'something else'), 'rejected');
});

test('answers that are not JSON are refused', () => assert.throws(() => toSummary('Sure! Here it is', notice), { code: 'garbled' }));

test('quotes match across line breaks and quote styles, but not different words', () => {
  assert.ok(findQuote(notice, 'On or before 31st January 2027'));
  assert.ok(findQuote(notice, 'a "penalty" of ₹50'));
  assert.equal(findQuote(notice, 'before 30th January 2027'), null);
  assert.equal(findQuote(notice, '₹5'), null);
  assert.equal(findQuote(notice, '.*'), null);
});

test('marks survive HTML in the notice and overlapping quotes', () => {
  const html = markOriginal(splitNotice('A <b>fee</b> of ₹500 & tax is due'), ['fee</b> of ₹500', 'of ₹500 & tax']);
  assert.ok(!html.includes('<b>'));
  assert.ok(html.includes('data-q="0 1"'));
});

test('a real quote with the wrong date is flagged, with the reason', () => {
  const s = toSummary(JSON.stringify({
    ...answer,
    deadlines_and_amounts: [{ value: '30 Jan 2027', item: 'last day', source_quote: 'on or before 31st January 2027' }],
  }), notice);
  assert.equal(s.deadlines[0].verified, false);
  assert.equal(s.deadlines[0].why, 'value');
});
