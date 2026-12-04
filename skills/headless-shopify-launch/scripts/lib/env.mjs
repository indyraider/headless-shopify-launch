import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/* Parses KEY=VALUE lines. Comments and blank lines are skipped, matching quotes are removed,
   and an empty value counts as not set. Values are never printed by any script. */
export function parseEnv(text) {
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || m[1].startsWith('#')) continue;
    let v = m[2];
    if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1);
    else v = v.replace(/\s+#.*$/, '');
    if (v) env[m[1]] = v;
  }
  return env;
}

/* Spots a damaged .env.local without printing any value: a line that is not a comment,
   blank or KEY=VALUE (often half of a value that was cut or wrapped by a text editor),
   and a name set twice (the later line silently wins). Returns plain-English warnings. */
export function lintEnv(text) {
  const warnings = [];
  const seen = new Map();
  text.split(/\r?\n/).forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const m = trimmed.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (!m) {
      warnings.push(`line ${i + 1} is not NAME=value (a value may have been cut or split across lines)`);
      return;
    }
    if (seen.has(m[1])) warnings.push(`${m[1]} is set on line ${seen.get(m[1])} and again on line ${i + 1}; the later one wins`);
    else seen.set(m[1], i + 1);
  });
  return warnings;
}

/* Sets NAME=value in the text: replaces the existing line for NAME (and drops any repeat),
   or appends one. Keeps every other line exactly, and ends the file with a newline. */
export function upsertEnv(text, name, value) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw new Error(`Not a variable name: ${name}`);
  if (/[\r\n]/.test(value)) throw new Error('The value has a line break in it; copy it again');
  /* Plain when safe; otherwise single quotes, which dotenv reads literally. */
  let quoted = value;
  if (/[\s#"'`$\\]/.test(value)) {
    if (value.includes("'")) throw new Error('The value contains a single quote; set this one by hand');
    quoted = `'${value}'`;
  }
  const lines = text ? text.replace(/\r?\n$/, '').split(/\r?\n/) : [];
  const re = new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=`);
  let done = false;
  const out = [];
  for (const line of lines) {
    if (re.test(line)) {
      if (!done) out.push(`${name}=${quoted}`);
      done = true;
    } else out.push(line);
  }
  if (!done) out.push(`${name}=${quoted}`);
  return out.join('\n') + '\n';
}

export function loadEnv(projectDir) {
  const file = join(projectDir, '.env.local');
  try {
    return parseEnv(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(`Cannot read ${file}`);
  }
}

/* Shared by every script: print help and exit when asked, or when an argument is missing. */
export function usage(text, args, minPositional = 1) {
  const positional = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--help') || args.includes('-h')) {
    console.log(text);
    process.exit(0);
  }
  if (positional.length < minPositional) {
    console.error(text);
    process.exit(2);
  }
}
