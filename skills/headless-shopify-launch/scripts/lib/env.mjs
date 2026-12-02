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
