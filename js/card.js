// A 1080x1350 picture of the summary, drawn on a canvas in the site's own style.
import { labels } from './labels.js';

const W = 1080;
const H = 1350;
const X = 76;
const INNER = W - X * 2;
const FOOT = 128;
const c = {
  paper: '#EDEFEA', ink: '#1C1E2B', muted: '#5D6070', tape: '#C62B2B', stamp: '#1F6E4A', manila: '#D8CDB0', sheet: '#FFFFFF', tagInk: '#5B5137',
};
const anek = (px, w = 800) => `${w} ${px}px Anek, Mukta, sans-serif`;
const mukta = (px, w = 400) => `${w} ${px}px Mukta, sans-serif`;

function wrap(ctx, text, font, width) {
  ctx.font = font;
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (ctx.measureText(next).width <= width || !lines.at(-1)) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

// Lay everything out for one set of sizes; returns the blocks and the height they need.
function plan(ctx, s, l, deva, { head, deadlines, todos }) {
  const lh = deva ? 1.36 : 1.12;
  const body = deva ? 1.5 : 1.36;
  let y = 196;
  const blocks = [];
  const says = wrap(ctx, s.says, anek(head), INNER);
  blocks.push({ type: 'text', y, lines: says, font: anek(head), step: head * lh, color: c.ink, x: X });
  y += says.length * head * lh + 30;
  for (const d of s.deadlines.slice(0, deadlines)) {
    const value = wrap(ctx, d.value, anek(44), INNER - 64);
    const item = wrap(ctx, d.item + (d.verified === false ? ` (${l.unverified})` : ''), mukta(31), INNER - 64);
    const h = 40 + value.length * 44 * lh + 8 + item.length * 31 * body;
    blocks.push({ type: 'deadline', y, h, value, item, vs: 44 * lh, is: 31 * body, sure: d.verified !== false });
    y += h + 14;
  }
  const more = s.deadlines.length - deadlines;
  if (more > 0) {
    blocks.push({ type: 'text', y: y + 2, lines: [l.more(more)], font: mukta(28), step: 40, color: c.muted, x: X });
    y += 46;
  }
  if (todos) {
    y += 18;
    blocks.push({ type: 'text', y, lines: [l.todo], font: mukta(28, 600), step: 40, color: c.muted, x: X });
    y += 48;
    for (const t of s.todo.slice(0, todos)) {
      const lines = wrap(ctx, t, mukta(31), INNER - 50);
      blocks.push({ type: 'todo', y, lines, step: 31 * body });
      y += lines.length * 31 * body + 10;
    }
  }
  return { blocks, height: y };
}

function fit(ctx, s, l, deva) {
  const heads = [76, 68, 60, 52, 46, 40, 34];
  // prefer showing every deadline, then every step, then a big headline
  for (let deadlines = s.deadlines.length; deadlines >= 0; deadlines--) {
    for (let todos = s.todo.length; todos >= 0; todos--) {
      for (const head of heads) {
        if (todos && head < 46) continue;
        const p = plan(ctx, s, l, deva, { head, deadlines, todos });
        if (p.height <= H - FOOT - 16) return p;
      }
    }
  }
  return plan(ctx, { ...s, says: `${s.says.slice(0, 260)}…` }, l, deva, { head: 34, deadlines: 0, todos: 0 });
}

export async function drawCard(summary, lang, isSample) {
  const l = labels[lang];
  const all = [summary.says, l.todo, l.disclaimer, 'sarkari', ...summary.todo, ...summary.deadlines.flatMap((d) => [d.value, d.item])].join(' ');
  await Promise.all([anek(40), anek(40, 700), mukta(30), mukta(30, 600)].map((f) => document.fonts.load(f, all)));
  await document.fonts.ready;

  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';
  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, W, H);

  // wordmark
  ctx.font = anek(44);
  ctx.fillStyle = c.ink;
  ctx.fillText('sarkari ', X, 72);
  ctx.fillStyle = c.tape;
  ctx.fillText('simplified', X + ctx.measureText('sarkari ').width, 72);
  if (isSample) {
    const at = X + ctx.measureText('sarkari simplified').width + 24;
    ctx.font = mukta(26, 600);
    ctx.fillStyle = c.manila;
    ctx.beginPath();
    ctx.roundRect(at, 70, ctx.measureText(l.sample).width + 28, 46, 10);
    ctx.fill();
    ctx.fillStyle = c.tagInk;
    ctx.fillText(l.sample, at + 14, 79);
  }

  // red tape across the corner
  ctx.save();
  ctx.translate(W - 92, 92);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = c.tape;
  ctx.fillRect(-240, -27, 480, 54);
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([11, 9]);
  for (const y of [-14, 14]) { ctx.beginPath(); ctx.moveTo(-240, y); ctx.lineTo(240, y); ctx.stroke(); }
  ctx.restore();

  const write = (b, x, color) => b.lines.forEach((t, i) => { ctx.font = b.font; ctx.fillStyle = color; ctx.fillText(t, x, b.y + i * b.step); });
  for (const b of fit(ctx, summary, l, lang !== 'en').blocks) {
    if (b.type === 'text') write(b, b.x, b.color);
    if (b.type === 'deadline') {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(X, b.y, INNER, b.h, 18);
      ctx.clip();
      ctx.fillStyle = c.sheet;
      ctx.fillRect(X, b.y, INNER, b.h);
      ctx.fillStyle = b.sure ? c.tape : c.muted;
      ctx.fillRect(X, b.y, 10, b.h);
      ctx.restore();
      write({ lines: b.value, font: anek(44), step: b.vs, y: b.y + 22 }, X + 36, b.sure ? c.tape : c.ink);
      write({ lines: b.item, font: mukta(31), step: b.is, y: b.y + 22 + b.value.length * b.vs + 6 }, X + 36, c.ink);
    }
    if (b.type === 'todo') {
      ctx.strokeStyle = c.stamp;
      ctx.lineWidth = 5;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(X + 4, b.y + 20);
      ctx.lineTo(X + 13, b.y + 29);
      ctx.lineTo(X + 30, b.y + 9);
      ctx.stroke();
      write({ ...b, font: mukta(31) }, X + 50, c.ink);
    }
  }

  ctx.fillStyle = c.muted;
  ctx.font = mukta(26);
  ctx.fillText(l.disclaimer, X, H - 108);
  ctx.fillText('singhrohaan.github.io/sarkari-simplified', X, H - 68);
  return canvas;
}

export async function saveCard(summary, lang, isSample) {
  const canvas = await drawCard(summary, lang, isSample);
  const blob = await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'notice-simplified.png' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
