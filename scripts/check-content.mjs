// Scans every committed text file for forbidden characters and names.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { brokenRules } from './content-rules.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', '.vite']);
const SKIP_FILES = new Set(['pnpm-lock.yaml']);
const TEXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.mts', '.css', '.html', '.md', '.json', '.svg', '.txt', '.webmanifest']);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry) || SKIP_FILES.has(entry)) continue;
    const path = join(dir, entry);
    const stats = statSync(path);
    if (stats.isDirectory()) walk(path, out);
    else if (TEXT.has(extname(entry).toLowerCase())) out.push(path);
  }
  return out;
}

const files = walk(ROOT);
const violations = [];
for (const file of files) {
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .forEach((line, index) => {
      for (const rule of brokenRules(line)) {
        violations.push(`${relative(ROOT, file)}:${index + 1}: ${rule}`);
      }
    });
}

if (violations.length > 0) {
  console.error(`Content check failed:\n${violations.map((v) => `  ${v}`).join('\n')}`);
  process.exit(1);
}
console.log(`Content check passed across ${files.length} files.`);
