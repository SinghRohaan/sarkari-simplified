import { samples } from './samples.js';
import { sampleSummary } from './samples.translations.js';
import { labels } from './labels.js';
import { openSettings } from './settings.js';
import { getKey, getProvider } from './keys.js';
import { summarise } from './ai.js';
import { isReading, clearFile } from './filebox.js';
import { shareText, whatsappLink } from './share.js';
import { saveCard } from './card.js';
import { markOriginal, splitNotice } from './quotes.js';

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let lang = 'en';
// The notice on screen: { original: [paragraphs], text, sampleKey, summaries: { en, hi, mr } }
let current = null;

function link(i, on) {
  document.querySelectorAll(`[data-q~="${i}"]`).forEach((el) => el.classList.toggle('hot', on));
}

function render(notice) {
  const s = notice.summaries[lang];
  const l = labels[lang];
  $('result').querySelectorAll('[data-label]').forEach((el) => { el.textContent = l[el.dataset.label]; el.lang = lang; });
  $('plain').lang = lang;
  $('origTitle').lang = lang;
  $('origTitle').innerHTML = `${l.original}${notice.sampleKey ? ` <span class="sample-tag">${l.sample}</span>` : ''}`;
  $('origBody').innerHTML = markOriginal(notice.original, s.deadlines.map((d) => d.quote));
  $('says').textContent = s.says;
  $('who').textContent = s.who;
  $('deadlines').innerHTML = s.deadlines.map((d, i) =>
    `<button type="button" class="dl${d.verified === false ? ' unsure' : ''}" data-q="${i}" aria-describedby="q${i}"><b>${esc(d.value)}</b>${esc(d.item)}` +
    (d.verified === false
      ? `<span class="q" id="q${i}">${d.why === 'value' ? l.mismatch : l.unsure}</span></button>`
      : `<span class="q" id="q${i}">"${esc(d.quote)}"</span></button>`)).join('') ||
    `<p>${l.none}</p>`;
  $('whatsapp').href = whatsappLink(shareText(s, lang, !!notice.sampleKey));
  say('shareHint', '');
  $('note').hidden = !s.note;
  $('note').textContent = s.note ? `${l.note} ${s.note}` : '';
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
}

// ---------- the one animation: cut the red tape, then open the file ----------
function open(notice) {
  current = notice;
  const tape = $('tape');
  tape.classList.add('cut');
  setTimeout(() => {
    render(notice);
    resultHint('');
    // on phones the plain version comes first and the original stays folded
    $('origDetails').open = window.matchMedia('(min-width: 861px)').matches;
    $('landing').hidden = true;
    $('result').hidden = false;
    window.scrollTo(0, 0);
    $('says').focus({ preventScroll: true });
  }, reduced ? 0 : 480);
}

function say(id, msg) {
  $(id).textContent = msg;
  $(id).hidden = !msg;
}
const hint = (msg) => say('hint', msg);
const resultHint = (msg) => say('resultHint', msg);

document.querySelectorAll('[data-sample]').forEach((b) => {
  b.addEventListener('click', () => {
    clearFile();
    const sampleKey = b.dataset.sample;
    const s = samples[sampleKey];
    $('notice').value = s.original.join('\n\n');
    hint('');
    const summaries = Object.fromEntries(['en', 'hi', 'mr'].map((l) => [l, sampleSummary(samples, sampleKey, l)]));
    open({ original: s.original, sampleKey, summaries });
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
  if (isReading()) {
    hint('Your file is still being read. Press Simplify once the text appears.');
    return;
  }
  const text = $('notice').value.trim();
  if (!text) {
    hint('Paste or upload a notice first, or try one of the samples.');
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
    const asked = lang;
    const summary = await summarise({ provider, key, notice: text, lang: asked });
    showLang(asked);
    open({ original: splitNotice(text), text, summaries: { [asked]: summary } });
  } catch (e) {
    hint(problems[e.code] ?? problems.garbled);
    if (e.code === 'bad-key') openSettings(simplify);
  } finally {
    setBusy(false);
  }
}
$('simplify').addEventListener('click', simplify);

// ---------- sharing ----------
let copiedTimer;
$('copy').addEventListener('click', async () => {
  const l = labels[lang];
  try {
    await navigator.clipboard.writeText(shareText(current.summaries[lang], lang, !!current.sampleKey));
  } catch {
    say('shareHint', l.copyFailed);
    return;
  }
  $('copy').textContent = l.copied;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => { $('copy').textContent = labels[lang].copy; }, 2000);
});

$('save').addEventListener('click', async () => {
  try {
    await saveCard(current.summaries[lang], lang, !!current.sampleKey);
    say('shareHint', '');
  } catch {
    say('shareHint', labels[lang].saveFailed);
  }
});

// ---------- language switch: one choice, shown on both screens ----------
function showLang(next) {
  lang = next;
  document.querySelectorAll('.lang button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.lang === next)));
}

async function switchLang(next) {
  const before = lang;
  const notice = current;
  if (busy || next === before) return;
  showLang(next);
  if (!notice) return;
  if (!notice.summaries[next]) {
    // your own notice: ask the AI again, then keep the answer so switching back is instant
    busy = true;
    resultHint(labels[next].translating);
    try {
      const provider = getProvider();
      notice.summaries[next] = await summarise({ provider, key: getKey(provider), notice: notice.text, lang: next });
    } catch (e) {
      if (current === notice) {
        showLang(before);
        resultHint(problems[e.code] ?? problems.garbled);
      }
      return;
    } finally {
      busy = false;
    }
    if (current !== notice) return;
    resultHint('');
  }
  render(notice);
}
document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => switchLang(b.dataset.lang)));

$('again').addEventListener('click', () => {
  current = null;
  $('result').hidden = true;
  $('landing').hidden = false;
  $('tape').classList.remove('cut');
  $('notice').value = '';
  clearFile();
  $('notice').focus();
});
