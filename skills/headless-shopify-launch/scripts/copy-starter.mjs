#!/usr/bin/env node
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const HELP = `Usage: node copy-starter.mjs <sourceDir> <projectDir>

Copies the plugin's starter/core (or starter/addons/<name>) into the project. Files add or replace.
Never copies: node_modules, .next, .vercel, .git, a top-level out folder, any .env* file except .env.example, *.tsbuildinfo, .DS_Store.
Why: the plugin's own folder can hold keys and installed packages from its author's testing.
The project's .gitignore is never replaced: lines the source has and the project lacks are appended.
The project's own .env.local, AGENTS.md and CLAUDE.md are never replaced (a kept file is listed as skipped).
An add-on's ADDON.md is saved as docs/addons/<add-on name>.md in the project. Prints the file count and the names skipped, never file contents.`;

const BLOCKED_DIRS = new Set(['node_modules', '.next', '.vercel', '.git']);

/* Pure. relativePath is relative to the source folder. */
export function shouldCopy(relativePath) {
  const parts = relativePath.split(/[\\/]/).filter(Boolean);
  // 'out' is Next's export folder at the root only; a nested folder named out is real code.
  if (parts.some((p) => BLOCKED_DIRS.has(p)) || parts[0] === 'out') return false;
  const name = parts[parts.length - 1] ?? '';
  if (name.startsWith('.env') && name !== '.env.example') return false;
  return !(name.endsWith('.tsbuildinfo') || name === '.DS_Store');
}

/* Pure. Appends the source's pattern lines that the project's file lacks, in source order. */
export function mergeGitignore(sourceText, projectText) {
  const have = new Set(projectText.split(/\r?\n/).map((l) => l.trim()));
  const missing = sourceText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && !have.has(l));
  if (!missing.length) return projectText;
  return projectText.replace(/\n*$/, '\n') + missing.join('\n') + '\n';
}

export function copyStarter(source, project) {
  if (!existsSync(source) || !lstatSync(source).isDirectory()) throw new Error(`Source folder not found: ${source}`);
  let copied = 0;
  const skipped = [];
  cpSync(source, project, {
    recursive: true,
    filter: (src) => {
      const rel = relative(source, src);
      if (!rel) return true;
      if (rel === '.gitignore' || rel === 'ADDON.md') return false; // handled below, never copied to the root
      // The person's own agent rules win; stage 3 merges the starter's lines by hand.
      if (/^(AGENTS|CLAUDE)\.md$/.test(rel) && existsSync(join(project, rel))) { skipped.push(rel); return false; }
      if (!shouldCopy(rel)) { skipped.push(rel.split(sep).join('/')); return false; }
      if (!lstatSync(src).isDirectory()) copied++;
      return true;
    },
  });
  const srcIgnore = join(source, '.gitignore');
  if (existsSync(srcIgnore)) {
    const dest = join(project, '.gitignore');
    const text = readFileSync(srcIgnore, 'utf8');
    writeFileSync(dest, existsSync(dest) ? mergeGitignore(text, readFileSync(dest, 'utf8')) : text);
    copied++;
  }
  // Each add-on's notes get their own file, so a second add-on does not replace the first one's.
  const notes = join(source, 'ADDON.md');
  if (existsSync(notes)) {
    mkdirSync(join(project, 'docs', 'addons'), { recursive: true });
    cpSync(notes, join(project, 'docs', 'addons', `${basename(resolve(source))}.md`));
    copied++;
  }
  return { copied, skipped };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
  const [source, project] = args.filter((a) => !a.startsWith('--'));
  if (!source || !project) { console.error(HELP); process.exit(1); }
  const { copied, skipped } = copyStarter(source, project);
  console.log(`Copied ${copied} files.`);
  console.log(skipped.length ? `Skipped: ${skipped.join(', ')}` : 'Skipped: nothing');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
