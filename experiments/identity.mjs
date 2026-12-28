// One brief, with and without an identity. Usage: node experiments/identity.mjs [name ...]
// none-1..3: the same prompt three times. nadia, tolga, pip: the same prompt plus IDENTITY.md.
import { spawn } from 'node:child_process';
import { mkdtempSync, copyFileSync, mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const MODEL = process.env.MODEL || 'claude-opus-5-6';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['none-1', 'none-2', 'none-3', 'nadia', 'tolga', 'pip'];
const brief = readFileSync(join(here, 'identity/brief.txt'), 'utf8').trim();
const prompt = has => `Follow the skill in SKILL.md${has ? ' and the identity in IDENTITY.md' : ''}. Design and build this screen. ${brief}\n\nWrite one self-contained HTML file with inline CSS and JS. No network requests: no CDN, no web fonts, no remote images; use fonts installed on macOS. It must work at 1440 px and at 390 px wide without horizontal scrolling. The first 900 px at 1440 px wide must show the design at its best. You cannot take screenshots here, so check the layout by reasoning. Nobody can answer questions. Save it as page.html in the current directory.`;
const run = name => new Promise(res => {
  const has = !name.startsWith('none'), out = join(here, 'pages-identity'); mkdirSync(out, { recursive: true });
  const cwd = mkdtempSync(join(tmpdir(), 'slop-identity-')), t = Date.now();
  copyFileSync(join(here, '../skills/dont-slop-ui/SKILL.md'), join(cwd, 'SKILL.md'));
  if (has) copyFileSync(join(here, `identity/${name}.md`), join(cwd, 'IDENTITY.md'));
  const p = spawn('claude', ['-p', prompt(has), '--model', MODEL, '--setting-sources', '', '--disable-slash-commands', '--strict-mcp-config', '--tools', 'Read,Write,Edit', '--permission-mode', 'acceptEdits', '--no-session-persistence'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  p.on('close', code => { const ok = code === 0 && existsSync(join(cwd, 'page.html')); if (ok) copyFileSync(join(cwd, 'page.html'), join(out, name + '.html')); writeFileSync(join(out, name + '.log.txt'), log); console.log(name, ok ? 'ok' : 'FAILED ' + log.slice(-300), Math.round((Date.now() - t) / 1000) + 's'); res(ok); });
});
process.exit((await Promise.all(names.map(run))).every(Boolean) ? 0 : 1);
