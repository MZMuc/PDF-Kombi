// Copies the pdf-lib browser build into src/vendor so the app works fully offline
// (no CDN, no network access at runtime).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules', 'pdf-lib', 'dist', 'pdf-lib.min.js');
const targetDir = join(root, 'src', 'vendor');

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, join(targetDir, 'pdf-lib.min.js'));
console.log('pdf-lib copied to src/vendor/');
