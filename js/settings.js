import { providers, getProvider, getKey, saveKey, forgetKey, isPersistent } from './keys.js';

const $ = (id) => document.getElementById(id);
const dialog = $('settings');
let afterSave = null;

const chosen = () => dialog.querySelector('input[name="provider"]:checked').value;

function refresh() {
  const p = providers[chosen()];
  const saved = getKey(chosen());
  $('keyLink').href = p.keyUrl;
  $('keyLink').textContent = p.keyHelp;
  $('key').value = saved;
  $('forget').hidden = !saved;
  $('keyStatus').textContent = '';
}

// `then` runs once a key is saved, so "Simplify" can pick up where it left off.
export function openSettings(then = null) {
  afterSave = then;
  dialog.querySelector(`input[value="${getProvider()}"]`).checked = true;
  refresh();
  dialog.showModal();
  $('key').focus();
}

dialog.querySelectorAll('input[name="provider"]').forEach((r) => r.addEventListener('change', refresh));

$('keyForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const key = $('key').value.trim();
  if (!key) {
    $('keyStatus').textContent = 'Paste your key first.';
    $('key').focus();
    return;
  }
  saveKey(chosen(), key);
  if (!isPersistent()) {
    $('keyStatus').textContent = 'This browser blocks storage, so the key will be forgotten when you close the tab.';
    $('forget').hidden = false;
    if (!afterSave) return;
  }
  const next = afterSave;
  dialog.close();
  next?.();
});

$('forget').addEventListener('click', () => {
  forgetKey(chosen());
  refresh();
  $('keyStatus').textContent = 'Key removed from this browser.';
  $('key').focus();
});

$('closeSettings').addEventListener('click', () => dialog.close());
$('openSettings').addEventListener('click', () => openSettings());
