import { samples } from './samples.js';
import './settings.js';

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let lang = 'en';

// ---------- language switch (labels only until the AI arrives) ----------
document.querySelectorAll('.lang button').forEach((b) => {
  b.addEventListener('click', () => {
    lang = b.dataset.lang;
    document.querySelectorAll('.lang button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});

// ---------- original notice with cited lines marked ----------
// Wraps each quote in a <mark> so a deadline can point at the exact words it came from.
export function markOriginal(paragraphs, quotes) {
  return paragraphs.map((p) => {
    let html = esc(p);
    quotes.forEach((q, i) => {
      const needle = esc(q);
      const at = html.indexOf(needle);
      if (at !== -1 && !html.includes(`data-q="${i}"`)) {
        html = html.slice(0, at) + `<mark data-q="${i}">${needle}</mark>` + html.slice(at + needle.length);
      }
    });
    return `<p>${html.replace(/\n/g, '<br>')}</p>`;
  }).join('');
}

function link(i, on) {
  document.querySelectorAll(`[data-q="${i}"]`).forEach((el) => el.classList.toggle('hot', on));
}

function render(sample) {
  const s = sample.summary;
  $('origTitle').innerHTML = `Original notice <span class="sample-tag">Sample</span>`;
  $('origBody').innerHTML = markOriginal(sample.original, s.deadlines.map((d) => d.quote));
  $('says').textContent = s.says;
  $('who').textContent = s.who;
  $('deadlines').innerHTML = s.deadlines.map((d, i) =>
    `<button type="button" class="dl" data-q="${i}" aria-describedby="q${i}"><b>${esc(d.value)}</b>${esc(d.item)}` +
    `<span class="q" id="q${i}">"${esc(d.quote)}"</span></button>`).join('');
  $('todo').innerHTML = s.todo.map((t) => `<li>${esc(t)}</li>`).join('');

  // hover or tap a deadline: its source line lights up in the original
  $('deadlines').querySelectorAll('.dl').forEach((el) => {
    const i = el.dataset.q;
    el.addEventListener('mouseenter', () => link(i, true));
    el.addEventListener('mouseleave', () => link(i, false));
    el.addEventListener('focus', () => link(i, true));
    el.addEventListener('blur', () => link(i, false));
    el.addEventListener('click', () => {
      const mark = document.querySelector(`mark[data-q="${i}"]`);
      if (!mark) return;
      $('origDetails').open = true;
      link(i, true);
      mark.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
  });

  // on phones the plain version comes first and the original stays folded
  $('origDetails').open = window.matchMedia('(min-width: 861px)').matches;
}

// ---------- the one animation: cut the red tape, then open the file ----------
function open(sample) {
  const tape = $('tape');
  tape.classList.add('cut');
  setTimeout(() => {
    render(sample);
    $('landing').hidden = true;
    $('result').hidden = false;
    window.scrollTo(0, 0);
    $('says').focus({ preventScroll: true });
  }, reduced ? 0 : 480);
}

function hint(msg) {
  $('hint').textContent = msg;
  $('hint').hidden = !msg;
}

document.querySelectorAll('[data-sample]').forEach((b) => {
  b.addEventListener('click', () => {
    const s = samples[b.dataset.sample];
    $('notice').value = s.original.join('\n\n');
    hint('');
    open(s);
  });
});

$('simplify').addEventListener('click', () => {
  const text = $('notice').value.trim();
  if (!text) {
    hint('Paste the text of a notice first, or try one of the samples.');
    $('notice').focus();
    return;
  }
  // Day 2 connects this to an AI model using your own API key.
  hint('Simplifying your own notices arrives in the next update. For now, try one of the samples to see how it works.');
});

$('again').addEventListener('click', () => {
  $('result').hidden = true;
  $('landing').hidden = false;
  $('tape').classList.remove('cut');
  $('notice').value = '';
  $('notice').focus();
});
