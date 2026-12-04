#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lintEnv, upsertEnv, usage } from './lib/env.mjs';

const HELP = `Usage: node set-key.mjs <projectDir> <NAME> [--stdin]

Writes one key into <projectDir>/.env.local without showing it anywhere.
By default the value is read from the clipboard: press the Copy button next to the key
on the dashboard page, then run this. With --stdin it reads the value from standard input.

Replaces an existing NAME line (and removes repeats of it) or adds one at the end.
Every other line stays exactly as it was. Prints only the name and the value's length.
Never edit .env.local in a text editor to paste a key: a save can cut lines off.`;

/* Clipboard readers in the order to try, per platform. */
export function clipboardCommands(platform = process.platform) {
  if (platform === 'darwin') return [['pbpaste', []]];
  if (platform === 'win32') return [['powershell', ['-NoProfile', '-Command', 'Get-Clipboard -Raw']]];
  return [['wl-paste', ['--no-newline']], ['xclip', ['-selection', 'clipboard', '-o']], ['xsel', ['--clipboard', '--output']]];
}

function readClipboard() {
  for (const [cmd, args] of clipboardCommands()) {
    try {
      return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
      /* try the next reader */
    }
  }
  throw new Error('Could not read the clipboard. Pipe the value in with --stdin instead.');
}

/* Copy buttons and terminals add a trailing newline or spaces; a key never has them. */
export function cleanValue(raw) {
  return raw.replace(/^\s+|\s+$/g, '');
}

/* Pure core: returns the new file text and what to print. */
export function setKey(currentText, name, rawValue) {
  const value = cleanValue(rawValue);
  if (!value) throw new Error('The value is empty. Copy the key again and rerun.');
  const next = upsertEnv(currentText, name, value);
  return { next, message: `SET  ${name}  (${value.length} characters)`, warnings: lintEnv(next) };
}

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args, 2);
  const [projectDir, name] = args.filter((a) => !a.startsWith('--'));
  const file = join(projectDir, '.env.local');
  const current = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const raw = args.includes('--stdin') ? await readStdin() : readClipboard();
  const { next, message, warnings } = setKey(current, name, raw);
  /* Write to a side file, then swap it in, so a crash never leaves half a file. */
  const tmp = `${file}.tmp-${process.pid}`;
  writeFileSync(tmp, next, { mode: 0o600 });
  renameSync(tmp, file);
  console.log(message);
  for (const w of warnings) console.log(`WARNING  .env.local ${w}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(String(e.message));
    process.exit(1);
  });
}
