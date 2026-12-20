import { samples } from './samples.js';
import { openSettings } from './settings.js';
import { getKey, getProvider } from './keys.js';
import { summarise } from './ai.js';
import { markOriginal, splitNotice } from './quotes.js';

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

function link(i, on) {
  document.querySelectorAll(`[data-q~="${i}"]`).forEach((el) => el.classList.toggle('hot', on));
}

// notice: { original: [paragraphs], summary, sample: true|false }
function render(notice) {
  const s = notice.summary;
  $('origTitle').innerHTML = `Original notice${notice.sample ? ' <span class="sample-tag">Sample</span>' : ''}`;
  $('origBody').innerHTML = markOriginal(notice.original, s.deadlines.map((d) => d.quote));
  $('says').textContent = s.says;
  $('who').textContent = s.who;
  $('deadlines').innerHTML = s.deadlines.map((d, i) =>
    `<button type="button" class="dl${d.verified === false ? ' unsure' : ''}" data-q="${i}" aria-describedby="q${i}"><b>${esc(d.value)}</b>${esc(d.item)}` +
    (d.verified === false
      ? `<span class="q" id="q${i}">Couldn't verify: these words aren't in the notice. Check the original before relying on this.</span></button>`
      : `<span class="q" id="q${i}">"${esc(d.quote)}"</span></button>`)).join('') ||
    '<p>No dates or amounts found in this notice.</p>';
  $('note').hidden = !s.note;
  $('note').textContent = s.note ? `Worth checking: ${s.note}` : '';
  $('todo').innerHTML = s.todo.map((t) => `<li>${esc(t)}</li>`).join('');

  // hover or tap a deadline: its source line lights up in the original
  $('deadlines').querySelectorAll('.dl').forEach((el) => {
    const i = el.dataset.q;
    el.addEventListener('mouseenter', () => link(i, true));
    el.addEventListener('mouseleave', () => link(i, false));
    el.addEventListener('focus', () => link(i, true));
    el.addEventListener('blur', () => link(i, false));
    el.addEventListener('click', () => {
      const mark = document.querySelector(`mark[data-q~="${i}"]`);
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
function open(notice) {
  const tape = $('tape');
  tape.classList.add('cut');
  setTimeout(() => {
    render(notice);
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
    open({ ...s, sample: true });
  });
});

const problems = {
  'bad-key': 'That key didn\'t work. Check it was copied in full, then save it again.',
  quota: 'Your key has hit its limit or run out of credit. Wait a minute and try again, or check your plan with the provider.',
  busy: 'The AI service is busy or slow right now. Your text is still here; try again in a minute.',
  network: 'Couldn\'t reach the AI service. Check your internet connection, then try again.',
  'too-long': 'This notice is too long to do in one go. Paste only the pages that matter to you.',
  refused: 'The AI service declined to read this text. Check that you pasted the right notice.',
  'not-a-notice': 'This doesn\'t look like a government notice. Paste the full text of the notice, circular or letter.',
  garbled: 'The answer came back incomplete, so it isn\'t shown. Try again.',
  rejected: 'The AI service didn\'t accept the request. Try again, or switch provider under "AI key".',
};

let busy = false;
function setBusy(on) {
  busy = on;
  $('simplify').setAttribute('aria-disabled', String(on));
  $('simplify').textContent = on ? 'Reading the notice…' : 'Simplify';
}

async function simplify() {
  if (busy) return;
  const text = $('notice').value.trim();
  if (!text) {
    hint('Paste the text of a notice first, or try one of the samples.');
    $('notice').focus();
    return;
  }
  const provider = getProvider();
  const key = getKey(provider);
  if (!key) {
    openSettings(simplify);
    return;
  }
  hint('');
  setBusy(true);
  try {
    const summary = await summarise({ provider, key, notice: text, lang });
    open({ original: splitNotice(text), summary });
  } catch (e) {
    hint(problems[e.code] ?? problems.garbled);
    if (e.code === 'bad-key') openSettings(simplify);
  } finally {
    setBusy(false);
  }
}
$('simplify').addEventListener('click', simplify);

$('again').addEventListener('click', () => {
  $('result').hidden = true;
  $('landing').hidden = false;
  $('tape').classList.remove('cut');
  $('notice').value = '';
  $('notice').focus();
});
