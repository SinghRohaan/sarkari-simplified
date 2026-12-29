// Proof quotes: find the AI's quote in the original, forgiving only how the same words are written:
// spacing, case, quote-mark style, danda vs full stop, Devanagari vs ASCII digits, invisible joiners
// and precomposed vs decomposed letters. Different words or numbers never match.

const SPECIAL = /[.*+?^${}()|[\]\\]/g;
const INVISIBLE = /[\u200b-\u200d\u2060\ufeff\u00ad]/;
const SENTENCE_END = /[\s.।॥,;:!?]+$/u;

// Canonical form of one character, used only for matching.
function canon(ch) {
  if (INVISIBLE.test(ch)) return '';
  if (ch === '।' || ch === '॥') return '.';
  if (/\p{Nd}/u.test(ch)) return String(digitValue(ch));
  return ch.normalize('NFD');
}

// Value of a Unicode decimal digit. Digit blocks are runs of 0-9 (sometimes several runs back to back),
// so the value is the distance from the start of the run, mod 10.
const isDigit = (cp) => /\p{Nd}/u.test(String.fromCodePoint(cp));
function digitValue(ch) {
  const cp = ch.codePointAt(0);
  let start = cp;
  while (start > 0 && isDigit(start - 1)) start--;
  return (cp - start) % 10;
}

// Canonical text plus, for each canonical character, the index of the original character it came from.
function canonical(text) {
  let out = '';
  const from = [];
  let i = 0;
  for (const ch of text) {
    const c = canon(ch);
    for (let k = 0; k < c.length; k++) from.push(i);
    out += c;
    i += ch.length;
  }
  from.push(i);
  return { out, from };
}

function pattern(quote) {
  return quote.trim().split(/\s+/).map((w) =>
    w.replace(SPECIAL, '\\$&').replace(/["“”]/g, '["“”]').replace(/['‘’]/g, "['‘’]").replace(/[-–—]/g, '[-–—]'),
  ).join('\\s+');
}

// Returns { start, end } of the quote in `text` (indices into the original text), or null.
// Very short quotes prove nothing, so they don't count.
export function findQuote(text, quote) {
  if (!quote) return null;
  const q = canonical(quote).out.replace(SENTENCE_END, '');
  if (q.trim().length < 4) return null;
  const t = canonical(text);
  const m = new RegExp(pattern(q), 'iu').exec(t.out);
  if (!m) return null;
  const end = t.from[m.index + m[0].length - 1];
  const last = [...text.slice(end)][0] ?? '';
  return { start: t.from[m.index], end: end + last.length };
}

// Numbers in a string, with grouping separators removed (1,000 and 1,00,000 are one number each).
const numbers = (s) => (canonical(s).out.replace(/(\d)[,\u066c\u202f\u00a0](?=\d)/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []);

// A deadline or amount is only verified if every number in it appears in its quoted line.
// "31st" counts as 31. Values without numbers ("From March") can't be checked this way and pass,
// and so does 0, which notices usually write as words ("no fee", "free of cost").
export function valueInQuote(value, quote) {
  const inQuote = new Set(numbers(quote ?? ''));
  return numbers(value ?? '').every((n) => Number(n) === 0 || inQuote.has(n));
}

export const splitNotice = (text) => text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Wraps each quote in a <mark> so a deadline can point at the exact words it came from.
// Overlapping quotes share a mark: data-q="0 2".
export function markOriginal(paragraphs, quotes) {
  const used = new Set();
  return paragraphs.map((p) => {
    const hits = [];
    quotes.forEach((q, i) => {
      if (used.has(i)) return;
      const at = findQuote(p, q);
      if (at) { used.add(i); hits.push({ ...at, i }); }
    });
    const cuts = [...new Set([0, p.length, ...hits.flatMap((h) => [h.start, h.end])])].sort((a, b) => a - b);
    let html = '';
    for (let c = 0; c < cuts.length - 1; c++) {
      const piece = esc(p.slice(cuts[c], cuts[c + 1]));
      const ids = hits.filter((h) => h.start <= cuts[c] && h.end >= cuts[c + 1]).map((h) => h.i);
      html += ids.length ? `<mark data-q="${ids.join(' ')}">${piece}</mark>` : piece;
    }
    return `<p>${html.replace(/\n/g, '<br>')}</p>`;
  }).join('');
}
