// Injects the server-rendered page into dist/index.html so the first paint
// (headline, portrait, copy) needs no JavaScript. Runs after both builds.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const SSR_DIR = resolve(ROOT, '.ssr');
const INDEX = resolve(ROOT, 'dist', 'index.html');
const MARKER = '<div id="root"></div>';

const { render } = await import(pathToFileURL(resolve(SSR_DIR, 'entry-server.js')).href);
const html = readFileSync(INDEX, 'utf8');
if (!html.includes(MARKER)) {
  console.error('Prerender failed: the empty root element was not found in dist/index.html.');
  process.exit(1);
}
const app = render();
writeFileSync(INDEX, html.replace(MARKER, `<div id="root">${app}</div>`));
rmSync(SSR_DIR, { recursive: true, force: true });
console.log(`Prerendered ${(app.length / 1024).toFixed(1)} KiB of HTML into dist/index.html.`);
