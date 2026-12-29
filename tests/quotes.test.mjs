// Proof quotes in Hindi and Marathi notices: the same words must match however they're encoded.
import test from 'node:test';
import assert from 'node:assert/strict';
import { findQuote, valueInQuote, markOriginal, splitNotice } from '../js/quotes.js';

const mr = 'अर्ज ३१ जानेवारी २०२७ पर्यंत सादर करावेत। विलंब शुल्क ₹१,००० आकारले जाईल।';

test('a quote ending in a full stop matches a notice ending in a danda', () => {
  assert.ok(findQuote('शुल्क 31 जनवरी 2027 तक जमा करें।', 'शुल्क 31 जनवरी 2027 तक जमा करें.'));
  assert.ok(findQuote('शुल्क जमा करें॥', 'शुल्क जमा करें।'));
});

test('ASCII digits in the quote match Devanagari digits in the notice, and back', () => {
  assert.ok(findQuote(mr, 'अर्ज 31 जानेवारी 2027 पर्यंत'));
  assert.ok(findQuote('अर्ज 31 जानेवारी 2027 पर्यंत', 'अर्ज ३१ जानेवारी २०२७ पर्यंत'));
});

test('zero-width joiners and soft hyphens do not break a match', () => {
  assert.ok(findQuote('क्\u200dषमा याचना पत्र', 'क्षमा याचना पत्र'));
  assert.ok(findQuote('Ham\u00adburg office', 'Hamburg office'));
});

test('precomposed and decomposed nukta letters match', () => {
  assert.ok(findQuote('\u095bमीन का रिकॉर्ड', '\u091c\u093cमीन का रिकॉर्ड'));
});

test('a different number still does not match', () => {
  assert.equal(findQuote(mr, 'अर्ज 30 जानेवारी 2027 पर्यंत'), null);
});

test('the match points at the right words in the original text', () => {
  const at = findQuote(mr, 'विलंब शुल्क ₹1,000');
  assert.equal(mr.slice(at.start, at.end), 'विलंब शुल्क ₹१,०००');
});

test('marks still land on the original Devanagari text', () => {
  const html = markOriginal(splitNotice(mr), ['31 जानेवारी 2027 पर्यंत']);
  assert.ok(html.includes('<mark data-q="0">३१ जानेवारी २०२७ पर्यंत</mark>'));
});

test('a value is only verified when its numbers are in the quoted line', () => {
  assert.ok(valueInQuote('31 Jan 2027', 'on or before 31st January 2027'));
  assert.ok(valueInQuote('₹1,000', 'विलंब शुल्क ₹१,००० आकारले जाईल'));
  assert.ok(valueInQuote('₹1,00,000', 'subsidy of ₹100000'));
  assert.ok(valueInQuote('From March', 'from the month of March 2027'));
  assert.ok(valueInQuote('₹0', 'shall not charge any fee for e-KYC'));
  assert.equal(valueInQuote('30 Jan 2027', 'on or before 31st January 2027'), false);
  assert.equal(valueInQuote('₹5,000', 'a penalty of ₹500'), false);
});
