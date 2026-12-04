/* Tailwind 4 scans every source file, comments included. Class-like bracket text
   such as w-[10px] in a comment can emit CSS or break the build silently. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not .pathname: a folder name with a space or & would be left URL-encoded.
const root = fileURLToPath(new URL('..', import.meta.url));
const files = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(f) ? [p] : [];
  });

test('no bracket class text inside comments', () => {
  const bad = [];
  for (const file of files(root)) {
    const src = readFileSync(file, 'utf8');
    const comments = [...src.matchAll(/\/\*[\s\S]*?\*\/|(?:^|\s)\/\/.*$/gm)].map((m) => m[0]);
    for (const c of comments) {
      const hit = c.match(/\[[^\]\s]+\]/);
      if (hit) bad.push(`${file}: ${hit[0]}`);
    }
  }
  assert.deepEqual(bad, []);
});
