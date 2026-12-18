// Claude Code hook (.claude/settings.json): runs the German check before every "git commit" and
// blocks the commit if it fails. Keys after "i18n-ok:" in the commit command count as checked.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  const cmd = ((JSON.parse(input || '{}').tool_input || {}).command) || '';
  if (!/\bgit\b[^\n;&|]*\bcommit\b/.test(cmd)) process.exit(0);
  const ok = [...cmd.matchAll(/i18n-ok:([^\n"']*)/g)].map((m) => m[1].trim()).join(',');
  try {
    execFileSync('node', [join(dirname(fileURLToPath(import.meta.url)), 'check.mjs'), '--ok', ok], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e) {
    process.stderr.write(String(e.stderr || 'German check failed'));
    process.exit(2);
  }
});
