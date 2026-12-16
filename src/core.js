// Pure logic of PDF-Kombi, without any user interface.
// Used by the app (src/app.js) and by the tests (tests/core.test.js).

/** Default suffix per language, used while the user has not chosen their own. */
export const DEFAULT_SUFFIXES = { de: '_kombiniert', en: '_combined' };

/** Characters that are not allowed in file names on Windows or macOS. */
const FORBIDDEN = /[\\/:*?"<>|\u0000-\u001f]/g;

/** Removes characters from a suffix that would be invalid in a file name. */
export function sanitizeSuffix(value) {
  return String(value ?? '').replace(FORBIDDEN, '');
}

/** "de-DE", "de_AT", "de" → "de"; everything else → "en". */
export function detectLanguage(locale) {
  return /^de([-_]|$)/i.test(String(locale ?? '').trim()) ? 'de' : 'en';
}

/** True if the path or file name ends with .pdf (any letter case). */
export function isPdfPath(path) {
  return /\.pdf$/i.test(String(path ?? ''));
}

/**
 * Splits a Windows or macOS path into folder, file name and name without ".pdf".
 *   "C:\\Docs\\Rechnung.pdf" → { dir: "C:\\Docs", name: "Rechnung.pdf", stem: "Rechnung" }
 *   "/Users/a/Rechnung.PDF"  → { dir: "/Users/a", name: "Rechnung.PDF", stem: "Rechnung" }
 */
export function splitPath(path) {
  const p = String(path);
  const cut = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  const name = cut >= 0 ? p.slice(cut + 1) : p;
  let dir = cut >= 0 ? p.slice(0, cut) : '';
  if (cut === 0) dir = p[0]; // file directly in "/" (or "\")
  if (/^[A-Za-z]:$/.test(dir)) dir += '\\'; // file directly in a drive root, e.g. "C:\"
  const stem = name.replace(/\.pdf$/i, '');
  return { dir, name, stem };
}

/** Name of the combined file without ".pdf": name of the first file + suffix. */
export function outputBaseName(firstPath, suffix) {
  return splitPath(firstPath).stem + sanitizeSuffix(suffix);
}

/** Error with a code the user interface can translate. */
export class MergeError extends Error {
  constructor(code, fileName, cause) {
    super(`${code}: ${fileName}`);
    this.code = code; // "encrypted" | "invalid"
    this.fileName = fileName;
    this.cause = cause;
  }
}

/**
 * Combines PDFs in the given order and returns the bytes of the new PDF.
 * @param {object} PDFLib  the pdf-lib module (passed in so this runs in the browser and in Node)
 * @param {{name: string, bytes: Uint8Array}[]} files
 */
export async function mergePdfs(PDFLib, files) {
  const { PDFDocument } = PDFLib;
  const out = await PDFDocument.create();

  for (const file of files) {
    let src;
    try {
      src = await PDFDocument.load(file.bytes, { updateMetadata: false });
    } catch (err) {
      const encrypted = err && (err.name === 'EncryptedPDFError' || /encrypt/i.test(String(err.message)));
      throw new MergeError(encrypted ? 'encrypted' : 'invalid', file.name, err);
    }
    const pages = await out.copyPages(src, src.getPageIndices());
    for (const page of pages) out.addPage(page);
  }

  out.setProducer('PDF-Kombi');
  out.setCreator('PDF-Kombi');
  return out.save();
}
