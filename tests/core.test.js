import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as PDFLib from 'pdf-lib';
import {
  detectLanguage, isPdfPath, splitPath, outputBaseName,
  sanitizeSuffix, mergePdfs, MergeError,
} from '../src/core.js';

async function makePdf(pageCount, label, width = 300) {
  const doc = await PDFLib.PDFDocument.create();
  const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([width, 200]);
    page.drawText(`${label} ${i + 1}`, { x: 20, y: 100, size: 20, font });
  }
  return doc.save();
}

test('detectLanguage: German only for de-*', () => {
  assert.equal(detectLanguage('de-DE'), 'de');
  assert.equal(detectLanguage('de_AT'), 'de');
  assert.equal(detectLanguage('de'), 'de');
  assert.equal(detectLanguage('DE-ch'), 'de');
  assert.equal(detectLanguage('en-US'), 'en');
  assert.equal(detectLanguage('fr-FR'), 'en');
  assert.equal(detectLanguage('dek'), 'en');
  assert.equal(detectLanguage(''), 'en');
  assert.equal(detectLanguage(undefined), 'en');
});

test('isPdfPath', () => {
  assert.ok(isPdfPath('/a/b.pdf'));
  assert.ok(isPdfPath('C:\\a\\B.PDF'));
  assert.ok(!isPdfPath('/a/b.docx'));
  assert.ok(!isPdfPath('/a/pdf'));
});

test('splitPath on macOS and Windows', () => {
  assert.deepEqual(splitPath('/Users/anna/Rechnung.pdf'),
    { dir: '/Users/anna', name: 'Rechnung.pdf', stem: 'Rechnung' });
  assert.deepEqual(splitPath('C:\\Users\\Anna\\Scan 1.PDF'),
    { dir: 'C:\\Users\\Anna', name: 'Scan 1.PDF', stem: 'Scan 1' });
  assert.equal(splitPath('C:\\a.pdf').dir, 'C:\\');
  assert.equal(splitPath('/a.pdf').dir, '/');
  assert.equal(splitPath('/x/Bericht.v2.pdf').stem, 'Bericht.v2');
  assert.equal(splitPath('\\\\server\\share\\Ä Ö.pdf').stem, 'Ä Ö');
});

test('outputBaseName = first file name + suffix', () => {
  assert.equal(outputBaseName('/a/Rechnung.pdf', '_kombiniert'), 'Rechnung_kombiniert');
  assert.equal(outputBaseName('C:\\a\\Rechnung.pdf', ' komplett'), 'Rechnung komplett');
  assert.equal(outputBaseName('/a/Rechnung.pdf', 'a/b:c'), 'Rechnungabc');
});

test('sanitizeSuffix removes characters not allowed in file names', () => {
  assert.equal(sanitizeSuffix('_kombi<>:"/\\|?*'), '_kombi');
  assert.equal(sanitizeSuffix(null), '');
});

test('mergePdfs keeps all pages in the given order', async () => {
  const a = await makePdf(1, 'A', 301);
  const b = await makePdf(2, 'B', 302);
  const c = await makePdf(3, 'C', 303);
  const merged = await mergePdfs(PDFLib, [
    { name: 'a.pdf', bytes: a }, { name: 'b.pdf', bytes: b }, { name: 'c.pdf', bytes: c },
  ]);
  const doc = await PDFLib.PDFDocument.load(merged, { updateMetadata: false });
  assert.equal(doc.getPageCount(), 6);
  assert.deepEqual(doc.getPages().map((p) => p.getWidth()), [301, 302, 302, 303, 303, 303]);
  assert.equal(doc.getProducer(), 'PDF-Kombi');
});

test('mergePdfs reports invalid files by name', async () => {
  const a = await makePdf(1, 'A');
  await assert.rejects(
    mergePdfs(PDFLib, [{ name: 'a.pdf', bytes: a }, { name: 'kaputt.pdf', bytes: new TextEncoder().encode('no pdf') }]),
    (err) => err instanceof MergeError && err.code === 'invalid' && err.fileName === 'kaputt.pdf',
  );
});

test('mergePdfs reports encrypted files', async () => {
  // Minimal PDF with an /Encrypt entry in the trailer.
  const pdf = new TextEncoder().encode(
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n'
    + '2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\n'
    + '3 0 obj<</Filter/Standard/V 1/R 2/O(x)/U(x)/P -4>>endobj\n'
    + 'trailer<</Root 1 0 R/Encrypt 3 0 R>>\n%%EOF',
  );
  await assert.rejects(
    mergePdfs(PDFLib, [{ name: 'geheim.pdf', bytes: pdf }]),
    (err) => err instanceof MergeError && err.code === 'encrypted' && err.fileName === 'geheim.pdf',
  );
});
