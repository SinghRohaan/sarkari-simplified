// The file picker, drag and drop, and progress bar on the manila file.
import { readFile } from './upload.js';

const $ = (id) => document.getElementById(id);
const notice = $('notice');
const box = document.querySelector('.file');
let job = null;

export const isReading = () => !!job;

const problems = {
  type: 'That file type can\'t be read. Use a PDF, JPG or PNG.',
  size: 'That file is over 25 MB. Upload only the pages you need, or take a photo of them.',
  heic: 'This browser can\'t open HEIC photos. Take a screenshot of the photo and upload that.',
  locked: 'That PDF has a password. Open it, save a copy without the password, then upload the copy.',
  broken: 'That file couldn\'t be opened. It may be damaged; try downloading it again, or upload a photo of it.',
  library: 'The file reader didn\'t load. Check your internet connection, then try again.',
  unreadable: 'No readable text found. Take the photo in good light, straight on, with the page filling the frame.',
};

function status(msg, retry) {
  $('fileStatus').hidden = !msg;
  $('fileMsg').textContent = msg;
  $('rescan').hidden = !retry;
  $('rescan').onclick = retry ?? null;
}

async function read(file, forceScan = false) {
  job?.abort();
  const mine = new AbortController();
  job = mine;
  const bar = $('progress');
  status(`Opening ${file.name}…`);
  bar.hidden = false;
  bar.removeAttribute('value');
  $('stop').hidden = false;
  notice.readOnly = true;
  try {
    const { text, scanned, skipped } = await readFile(file, {
      signal: mine.signal,
      forceScan,
      onScanStart: () => { if (job === mine) status('Reading the picture. This can take a minute, and longer the first time.'); },
      onProgress: (p) => { if (job === mine) bar.value = p; },
    });
    if (job !== mine) return;
    notice.value = text;
    const left = skipped ? ` Only the first pages were read; ${skipped} more were left out.` : '';
    if (scanned) status(`Check this text against your notice, especially dates and amounts, then press Simplify.${left}`);
    else status('Text added. Does it look garbled?', () => read(file, true));
    notice.focus({ preventScroll: true });
    notice.setSelectionRange(0, 0);
  } catch (e) {
    if (job !== mine) return;
    status(e.code === 'stopped' ? '' : problems[e.code] ?? problems.broken);
  } finally {
    if (job === mine) {
      job = null;
      bar.hidden = true;
      $('stop').hidden = true;
      notice.readOnly = false;
    }
  }
}

export function clearFile() {
  job?.abort();
  status('');
}

$('pick').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', (e) => {
  const [file] = e.target.files;
  e.target.value = ''; // so picking the same file again still counts
  if (file) read(file);
});
$('stop').addEventListener('click', () => { job?.abort(); $('pick').focus(); });

// dragover must be cancelled for a drop to be allowed; ignore dragged text so it lands in the box as usual
const hasFile = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
box.addEventListener('dragover', (e) => { if (hasFile(e)) { e.preventDefault(); box.classList.add('over'); } });
box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); });
box.addEventListener('drop', (e) => {
  if (!hasFile(e)) return;
  e.preventDefault();
  box.classList.remove('over');
  const [file] = e.dataTransfer.files;
  if (file) read(file);
});
// a near miss shouldn't make the browser navigate away to the PDF
for (const type of ['dragover', 'drop']) window.addEventListener(type, (e) => { if (hasFile(e)) e.preventDefault(); });
