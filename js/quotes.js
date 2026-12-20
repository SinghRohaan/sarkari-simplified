// Proof quotes: find the AI's quote in the original, forgiving only spacing, case and quote-mark style.

const SPECIAL = /[.*+?^${}()|[\]\\]/g;

function pattern(quote) {
  return quote.trim().split(/\s+/).map((w) =>
    w.replace(SPECIAL, '\\$&').replace(/["“”]/g, '["“”]').replace(/['‘’]/g, "['‘’]").replace(/[-–—]/g, '[-–—]'),
  ).join('\\s+');
}

// Returns { start, end } of the quote in `text`, or null. Very short quotes prove nothing, so they don't count.
export function findQuote(text, quote) {
  if (!quote || quote.trim().length < 4) return null;
  const m = new RegExp(pattern(quote), 'iu').exec(text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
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
