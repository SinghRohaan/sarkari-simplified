// The summary as a WhatsApp message: deadlines first, proof left out to keep it short.
import { labels } from './labels.js';

export const SITE = 'https://singhrohaan.github.io/sarkari-simplified/';

// WhatsApp reads * _ ~ ` as formatting, so stray ones in the notice would break the bold
const clean = (s) => s.replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim();

export function shareText(summary, lang, isSample = false) {
  const l = labels[lang];
  const block = (title, lines) => (lines.length ? [`*${title}*`, ...lines].join('\n') : '');
  return [
    `${isSample ? `(${l.sample}) ` : ''}*${clean(summary.says)}*`,
    block(l.deadlines, summary.deadlines.map((d) =>
      `• *${clean(d.value)}*: ${clean(d.item)}${d.verified === false ? ` (${l.unverified})` : ''}`)),
    block(l.who, [clean(summary.who)].filter(Boolean)),
    block(l.todo, summary.todo.map((t, i) => `${i + 1}. ${clean(t)}`)),
    `${l.disclaimer}\n${SITE}`,
  ].filter(Boolean).join('\n\n');
}

export const whatsappLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
