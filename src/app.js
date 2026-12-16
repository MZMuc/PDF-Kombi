// User interface of PDF-Kombi.
// The PDFs are read, combined and written on this computer only. The app has no
// network access (see the Content Security Policy in src-tauri/tauri.conf.json).

import {
  DEFAULT_SUFFIXES, detectLanguage, isPdfPath, splitPath,
  outputBaseName, sanitizeSuffix, mergePdfs, MergeError,
} from './core.js';
import { TEXTS } from './i18n.js';

const TAURI = window.__TAURI__;
const invoke = TAURI.core.invoke;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  lang: 'de',
  settings: {},      // { language, suffix, saveMode, fixedDir, lastDir }
  files: [],         // [{ id, path, name, dir }]
  busy: false,
  version: '',
};
let nextId = 1;

// ---------- texts ----------

function t(key, vars = {}) {
  const text = (TEXTS[state.lang] && TEXTS[state.lang][key]) ?? TEXTS.de[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

function applyTexts() {
  document.documentElement.lang = state.lang;
  for (const el of $$('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of $$('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const el of $$('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  const lang = $('#btn-lang');
  lang.textContent = t('languageSwitch');
  lang.title = t('languageSwitchTitle');
  $('#about-content').innerHTML = t('aboutHtml');
  $('#about-version').textContent = state.version ? t('version', { version: state.version }) : '';
}

// ---------- settings ----------

const mode = () => state.settings.saveMode || 'source';
const suffix = () =>
  typeof state.settings.suffix === 'string' ? state.settings.suffix : DEFAULT_SUFFIXES[state.lang];

async function saveSettings() {
  try {
    await invoke('save_settings', { settings: state.settings });
  } catch (err) {
    console.error('Settings could not be saved', err);
  }
}

// ---------- file list ----------

function addPaths(paths) {
  const pdfs = paths.filter(isPdfPath);
  const skipped = paths.length - pdfs.length;
  for (const path of pdfs) {
    const { dir, name } = splitPath(path);
    state.files.push({ id: nextId++, path, name, dir });
  }
  if (pdfs.length) hideStatus();
  if (skipped) showStatus('warn', t('skippedNonPdf', { count: skipped }));
  renderList();
}

function move(index, delta) {
  const target = index + delta;
  if (target < 0 || target >= state.files.length) return;
  const [item] = state.files.splice(index, 1);
  state.files.splice(target, 0, item);
  renderList();
  const row = $(`#file-list li[data-id="${item.id}"] .${delta < 0 ? 'up' : 'down'}`);
  if (row && !row.disabled) row.focus();
}

function renderList() {
  const list = $('#file-list');
  list.textContent = '';
  state.files.forEach((file, i) => {
    const li = document.createElement('li');
    li.dataset.id = file.id;
    li.innerHTML = `
      <span class="handle" role="button" tabindex="-1"></span>
      <span class="num"></span>
      <span class="fname"></span>
      <button type="button" class="icon-btn small up">↑</button>
      <button type="button" class="icon-btn small down">↓</button>
      <button type="button" class="icon-btn small remove">✕</button>`;
    li.querySelector('.handle').title = t('dragHandle');
    li.querySelector('.num').textContent = `${i + 1}.`;
    const fname = li.querySelector('.fname');
    fname.textContent = file.name;
    fname.title = file.path;
    const up = li.querySelector('.up');
    const down = li.querySelector('.down');
    const remove = li.querySelector('.remove');
    up.title = up.ariaLabel = t('moveUp');
    down.title = down.ariaLabel = t('moveDown');
    remove.title = remove.ariaLabel = t('remove');
    up.disabled = i === 0;
    down.disabled = i === state.files.length - 1;
    up.addEventListener('click', () => move(indexOf(file.id), -1));
    down.addEventListener('click', () => move(indexOf(file.id), +1));
    remove.addEventListener('click', () => {
      state.files.splice(indexOf(file.id), 1);
      renderList();
    });
    li.querySelector('.handle').addEventListener('pointerdown', (e) => startDrag(e, li));
    list.appendChild(li);
  });

  const count = state.files.length;
  $('#list-section').hidden = count === 0;
  $('#dropzone').classList.toggle('compact', count > 0);
  $('#btn-combine').disabled = state.busy || count < 2;
  $('#btn-saveas').disabled = state.busy || count < 2;
  $('#btn-clear').disabled = state.busy || count === 0;
  renderTargetInfo();
}

const indexOf = (id) => state.files.findIndex((f) => f.id === id);

// Reorder by dragging the handle. Uses pointer events instead of HTML drag and drop,
// because the window itself already receives files dragged in from outside.
function startDrag(event, li) {
  if (state.busy || event.button !== 0) return;
  event.preventDefault();
  li.classList.add('dragging');
  const list = $('#file-list');

  // Listen on the whole window: moving the row in the page would end a pointer
  // capture on the handle itself.
  const onMove = (e) => {
    const others = Array.from(list.children).filter((el) => el !== li);
    const before = others.find((el) => {
      const r = el.getBoundingClientRect();
      return e.clientY < r.top + r.height / 2;
    });
    if (before) {
      if (li.nextElementSibling !== before) list.insertBefore(li, before);
    } else if (list.lastElementChild !== li) {
      list.appendChild(li);
    }
  };
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    li.classList.remove('dragging');
    const order = Array.from(list.children).map((el) => Number(el.dataset.id));
    state.files.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    renderList();
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

let targetInfoRun = 0;

async function renderTargetInfo() {
  const run = ++targetInfoRun;
  const info = $('#target-info');
  if (state.files.length < 2) {
    info.textContent = state.files.length === 1 ? t('needTwo') : '';
    return;
  }
  const name = outputBaseName(state.files[0].path, suffix());
  let dir;
  let check = null; // a saved folder that must still exist
  if (mode() === 'fixed') {
    dir = state.settings.fixedDir || t('dirFixed');
    check = state.settings.fixedDir;
  } else if (mode() === 'last' && state.settings.lastDir) {
    dir = check = state.settings.lastDir;
  } else {
    dir = state.files[0].dir;
  }
  info.textContent = t('willSave', { name, dir });
  // Never show a folder that is not reachable: the app will ask instead.
  if (check && !(await invoke('is_dir', { path: check }).catch(() => false)) && run === targetInfoRun) {
    info.textContent = t(mode() === 'fixed' ? 'errFixedMissing' : 'targetMissing', { dir: check });
  }
}

// ---------- status line ----------

function showStatus(kind, text, savedPath) {
  const box = $('#status');
  box.className = `status ${kind}`;
  box.textContent = '';
  const p = document.createElement('p');
  p.textContent = text;
  box.appendChild(p);
  if (savedPath) {
    const { dir } = splitPath(savedPath);
    const small = document.createElement('p');
    small.className = 'small';
    small.textContent = t('savedIn', { dir });
    box.appendChild(small);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary small';
    btn.textContent = t('showInFolder');
    btn.addEventListener('click', () => TAURI.opener.revealItemInDir(savedPath).catch(console.error));
    box.appendChild(btn);
  }
  box.hidden = false;
}

function hideStatus() {
  $('#status').hidden = true;
}

// ---------- combining ----------

async function pickFolder(defaultPath) {
  const dir = await TAURI.dialog.open({
    directory: true,
    multiple: false,
    title: t('chooseFolderTitle'),
    defaultPath: defaultPath || undefined,
  });
  return typeof dir === 'string' ? dir : null;
}

/** Folder to save to, according to the settings. Returns null if the user cancelled. */
async function targetFolder(first) {
  if (mode() === 'fixed') {
    if (!state.settings.fixedDir) {
      const dir = await pickFolder(first.dir);
      if (!dir) return null;
      state.settings.fixedDir = dir;
      await saveSettings();
    }
    if (!(await invoke('is_dir', { path: state.settings.fixedDir }))) {
      throw new UserError(t('errFixedMissing'));
    }
    return state.settings.fixedDir;
  }
  if (mode() === 'last' && state.settings.lastDir) {
    if (await invoke('is_dir', { path: state.settings.lastDir })) return state.settings.lastDir;
    // The last folder is not reachable (e.g. a network drive or USB stick).
    // Never fall back to another folder silently: ask instead.
    showStatus('warn', t('targetMissing', { dir: state.settings.lastDir }));
    return pickFolder(first.dir);
  }
  // "Folder of the first file", or "last used folder" before anything was saved.
  return first.dir;
}

/** Above this total size the app asks before combining. */
const LARGE_TOTAL_BYTES = 500 * 1024 * 1024;

/** Asks before combining very large files. Returns false if the user cancelled. */
async function confirmLargeFiles(files) {
  let sizes;
  try {
    sizes = await invoke('file_sizes', { paths: files.map((f) => f.path) });
  } catch {
    return true; // sizes unknown: reading the files will report problems
  }
  const total = sizes.reduce((a, b) => a + b, 0);
  if (total <= LARGE_TOTAL_BYTES) return true;
  return TAURI.dialog.ask(t('largeText', { size: Math.round(total / 1024 / 1024) }), {
    title: t('largeTitle'),
    kind: 'warning',
    okLabel: t('combine'),
    cancelLabel: t('cancel'),
  });
}

class UserError extends Error {}

async function combine({ chooseFolder = false } = {}) {
  if (state.busy || state.files.length < 2) return;
  const files = state.files.slice();
  const first = files[0];

  let dir;
  try {
    dir = chooseFolder ? await pickFolder(await targetFolder(first).catch(() => first.dir))
                       : await targetFolder(first);
  } catch (err) {
    showStatus('error', err instanceof UserError ? err.message : String(err));
    return;
  }
  if (!dir) return;
  if (!(await confirmLargeFiles(files))) return;

  setBusy(true);
  showStatus('info', t('working'));
  try {
    const items = [];
    for (const file of files) {
      let buffer;
      try {
        buffer = await invoke('read_file', { path: file.path });
      } catch (err) {
        if (err === 'not_pdf') throw new UserError(t('errInvalid', { file: file.name }));
        throw new UserError(t('errRead', { file: file.name, detail: err }));
      }
      items.push({ name: file.name, bytes: new Uint8Array(buffer) });
    }

    let merged;
    try {
      merged = await mergePdfs(window.PDFLib, items);
    } catch (err) {
      if (err instanceof MergeError) {
        throw new UserError(t(err.code === 'encrypted' ? 'errEncrypted' : 'errInvalid', { file: err.fileName }));
      }
      throw err;
    }

    let savedPath;
    try {
      savedPath = await invoke('save_pdf', merged, {
        headers: {
          'x-dir': encodeURIComponent(dir),
          'x-name': encodeURIComponent(outputBaseName(first.path, suffix())),
        },
      });
    } catch (err) {
      throw new UserError(t('errSave', { detail: err }));
    }

    state.settings.lastDir = dir;
    await saveSettings();
    state.files = [];
    showStatus('success', t('saved', { name: splitPath(savedPath).name }), savedPath);
  } catch (err) {
    if (!(err instanceof UserError)) console.error(err);
    showStatus('error', err instanceof UserError ? err.message : String(err));
  } finally {
    setBusy(false);
    renderList();
  }
}

function setBusy(busy) {
  state.busy = busy;
  document.body.classList.toggle('busy', busy);
  renderList();
}

// ---------- settings view ----------

function renderSettings() {
  for (const r of $$('input[name="lang"]')) r.checked = r.value === state.lang;
  for (const r of $$('input[name="mode"]')) r.checked = r.value === mode();
  const input = $('#suffix');
  if (document.activeElement !== input) input.value = suffix();
  input.placeholder = DEFAULT_SUFFIXES[state.lang];
  const example = state.lang === 'de' ? 'Rechnung' : 'Invoice';
  $('#suffix-example').textContent = t('setSuffixExample', { example: `${example}${sanitizeSuffix(suffix())}.pdf` });
  $('#fixed-dir').textContent = state.settings.fixedDir || t('noFolder');
  $('#last-dir').textContent = state.settings.lastDir || t('noLastFolder');
  $('#fixed-row').classList.toggle('active', mode() === 'fixed');
  $('#last-row').classList.toggle('active', mode() === 'last');
}

function openView(id) {
  const view = $(id);
  view.hidden = false;
  view.querySelector('.panel').scrollTop = 0;
  view.querySelector('.close').focus({ preventScroll: true });
}

function closeViews() {
  for (const v of $$('.overlay')) v.hidden = true;
  renderTargetInfo();
}

function setLanguage(lang) {
  state.lang = lang;
  state.settings.language = lang;
  saveSettings();
  applyTexts();
  renderList();
  renderSettings();
}

// ---------- start ----------

async function init() {
  try {
    state.settings = (await invoke('load_settings')) || {};
  } catch {
    state.settings = {};
  }
  if (state.settings.language === 'de' || state.settings.language === 'en') {
    state.lang = state.settings.language;
  } else {
    let locale = navigator.language;
    try { locale = await invoke('system_locale'); } catch { /* keep browser language */ }
    state.lang = detectLanguage(locale);
  }
  applyTexts();
  renderList();
  renderSettings();

  // Files dragged into the window from Explorer / Finder.
  await TAURI.webview.getCurrentWebview().onDragDropEvent((event) => {
    const { type, paths } = event.payload;
    const zone = $('#dropzone');
    if (type === 'enter' || type === 'over') zone.classList.add('active');
    else zone.classList.remove('active');
    if (type === 'drop' && !state.busy && paths && paths.length) addPaths(paths);
  });

  $('#btn-choose').addEventListener('click', async () => {
    const picked = await TAURI.dialog.open({
      multiple: true,
      directory: false,
      filters: [{ name: t('filterName'), extensions: ['pdf', 'PDF'] }],
    });
    if (picked) addPaths(Array.isArray(picked) ? picked : [picked]);
  });
  $('#btn-combine').addEventListener('click', () => combine());
  $('#btn-saveas').addEventListener('click', () => combine({ chooseFolder: true }));
  $('#btn-clear').addEventListener('click', () => {
    state.files = [];
    hideStatus();
    renderList();
  });

  $('#btn-lang').addEventListener('click', () => setLanguage(state.lang === 'de' ? 'en' : 'de'));
  $('#btn-settings').addEventListener('click', () => { renderSettings(); openView('#settings-view'); });
  $('#btn-about').addEventListener('click', () => openView('#about-view'));
  for (const b of $$('[data-close]')) b.addEventListener('click', closeViews);
  for (const v of $$('.overlay')) {
    v.addEventListener('click', (e) => { if (e.target === v) closeViews(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeViews(); });

  for (const r of $$('input[name="lang"]')) r.addEventListener('change', () => setLanguage(r.value));
  for (const r of $$('input[name="mode"]')) {
    r.addEventListener('change', async () => {
      state.settings.saveMode = r.value;
      if (r.value === 'fixed' && !state.settings.fixedDir) {
        const dir = await pickFolder();
        if (dir) state.settings.fixedDir = dir;
      }
      await saveSettings();
      renderSettings();
    });
  }
  $('#btn-fixed-dir').addEventListener('click', async () => {
    const dir = await pickFolder(state.settings.fixedDir);
    if (!dir) return;
    state.settings.fixedDir = dir;
    state.settings.saveMode = 'fixed';
    await saveSettings();
    renderSettings();
  });
  $('#suffix').addEventListener('input', (e) => {
    const clean = sanitizeSuffix(e.target.value);
    if (clean !== e.target.value) e.target.value = clean;
    state.settings.suffix = clean;
    renderSettings();
  });
  $('#suffix').addEventListener('change', saveSettings);
  $('#btn-suffix-reset').addEventListener('click', () => {
    delete state.settings.suffix;
    $('#suffix').value = suffix();
    saveSettings();
    renderSettings();
  });

  // Links (e.g. jff.de) open in the normal browser, never inside the app.
  $('#about-content').addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    e.preventDefault();
    TAURI.opener.openUrl(a.href).catch(console.error);
  });

  try {
    state.version = await TAURI.app.getVersion();
    applyTexts();
  } catch { /* version is optional */ }
}

init();
