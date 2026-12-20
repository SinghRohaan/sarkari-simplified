// Reads PDFs and photos inside the browser. Nothing is uploaded anywhere.
// The PDF and text-recognition libraries load only when someone adds a file.
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js';
const MAX_BYTES = 25 * 1024 * 1024;
const MAX_SCAN_PAGES = 10;
const MAX_SIDE = 2400;

export class FileError extends Error {
  constructor(code) { super(code); this.code = code; }
}

export function kindOf(file) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) return 'image';
  return null;
}

// pdf.js returns loose pieces of text. Rebuild lines, and leave a blank line where the page had a gap.
export function joinItems(items) {
  let out = '';
  let lastY = null;
  for (const it of items) {
    if (it.str === undefined) continue;
    const y = it.transform[5];
    const h = it.height || 10;
    if (it.str && lastY !== null && Math.abs(lastY - y) > h * 0.5) {
      out = out.replace(/[ \n]+$/, '') + (Math.abs(lastY - y) > h * 1.9 ? '\n\n' : '\n');
    }
    out += it.str;
    if (it.str.trim()) lastY = y;
  }
  return out.trim();
}

const load = async (url) => {
  try { return await import(url); } catch { throw new FileError('library'); }
};
const stopIfAborted = (signal) => { if (signal.aborted) throw new FileError('stopped'); };

async function openPdf(file) {
  const pdfjs = await load(`${PDFJS}legacy/build/pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}legacy/build/pdf.worker.min.mjs`;
  try {
    return await pdfjs.getDocument({
      data: await file.arrayBuffer(),
      cMapUrl: `${PDFJS}cmaps/`, cMapPacked: true, standardFontDataUrl: `${PDFJS}standard_fonts/`, wasmUrl: `${PDFJS}wasm/`,
    }).promise;
  } catch (e) {
    throw new FileError(e?.name === 'PasswordException' ? 'locked' : 'broken');
  }
}

async function pdfText(pdf, signal) {
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    stopIfAborted(signal);
    pages.push(joinItems((await (await pdf.getPage(n)).getTextContent()).items));
  }
  return pages;
}

async function pdfPageToCanvas(pdf, n) {
  const page = await pdf.getPage(n);
  const size = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: MAX_SIDE / Math.max(size.width, size.height) });
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(viewport.width), height: Math.round(viewport.height) });
  await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
  return canvas;
}

async function photoToCanvas(file) {
  let img;
  try { img = await createImageBitmap(file); } catch { throw new FileError(/hei[cf]/i.test(file.type + file.name) ? 'heic' : 'broken'); }
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// pages: functions that each return a canvas, so only one page is in memory at a time
async function scan(pages, onProgress, signal) {
  const { default: Tesseract } = await load(TESSERACT);
  stopIfAborted(signal);
  let done = 0;
  let worker;
  const quit = () => worker?.terminate();
  signal.addEventListener('abort', quit);
  const aborted = new Promise((_, no) => signal.addEventListener('abort', () => no(new FileError('stopped'))));
  aborted.catch(() => {});
  const work = async () => {
    try {
      worker = await Tesseract.createWorker(['eng', 'hin', 'mar'], 1, {
        logger: (m) => { if (m.status === 'recognizing text') onProgress((done + m.progress) / pages.length); },
        errorHandler: () => {},
      });
    } catch { throw new FileError('library'); }
    stopIfAborted(signal);
    const out = [];
    for (const page of pages) {
      const { data } = await worker.recognize(await page());
      out.push(data.text.trim());
      onProgress(++done / pages.length);
    }
    return out.join('\n\n').trim();
  };
  try { return await Promise.race([work(), aborted]); } finally { quit(); signal.removeEventListener('abort', quit); }
}

// Returns { text, scanned, skipped } where skipped is the number of pages left out of a long scan.
export async function readFile(file, { onProgress = () => {}, onScanStart = () => {}, signal, forceScan = false }) {
  const kind = kindOf(file);
  if (!kind) throw new FileError('type');
  if (file.size > MAX_BYTES) throw new FileError('size');

  let pages;
  let skipped = 0;
  if (kind === 'pdf') {
    const pdf = await openPdf(file);
    if (!forceScan) {
      const texts = await pdfText(pdf, signal);
      // a page with almost no text is a picture of a page
      const thin = texts.filter((t) => t.replace(/\s/g, '').length < 40).length;
      if (thin <= texts.length / 3) return { text: texts.filter(Boolean).join('\n\n'), scanned: false, skipped: 0 };
    }
    const count = Math.min(pdf.numPages, MAX_SCAN_PAGES);
    skipped = pdf.numPages - count;
    pages = Array.from({ length: count }, (_, i) => () => pdfPageToCanvas(pdf, i + 1));
  } else {
    const canvas = await photoToCanvas(file);
    pages = [() => canvas];
  }
  onScanStart();
  const text = await scan(pages, onProgress, signal);
  if (text.replace(/\s/g, '').length < 20) throw new FileError('unreadable');
  return { text, scanned: true, skipped };
}
