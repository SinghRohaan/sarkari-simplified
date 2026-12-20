// Your AI key lives in this browser's localStorage and nowhere else.
// If storage is blocked (private windows, strict settings) it lasts until the tab closes.

export const providers = {
  gemini: { name: 'Google Gemini', keyUrl: 'https://aistudio.google.com/app/apikey', keyHelp: 'Get a Gemini key' },
  claude: { name: 'Anthropic Claude', keyUrl: 'https://platform.claude.com/settings/keys', keyHelp: 'Get a Claude key' },
};

const memory = {};
let persistent = true;

function read(name) {
  try { return localStorage.getItem(name) ?? memory[name] ?? ''; } catch { return memory[name] ?? ''; }
}
function write(name, value) {
  memory[name] = value;
  try { localStorage.setItem(name, value); persistent = true; } catch { persistent = false; }
}
function remove(name) {
  delete memory[name];
  try { localStorage.removeItem(name); } catch { /* nothing stored, nothing to remove */ }
}

export const getProvider = () => (providers[read('ss.provider')] ? read('ss.provider') : 'gemini');
export const getKey = (provider = getProvider()) => read(`ss.key.${provider}`);
export const isPersistent = () => persistent;

export function saveKey(provider, key) {
  write('ss.provider', provider);
  write(`ss.key.${provider}`, key.trim());
}
export function forgetKey(provider) {
  remove(`ss.key.${provider}`);
}
