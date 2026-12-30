// Runs the experiment. Usage: node experiments/run.mjs before|after|audit|plain [id ...]
// before: brief only, no skill. after: same model reworks that page with the skill.
// plain: control, the same rework without the skill.
// audit: steps 6 to 8 of the skill, looking at real screenshots.
import { spawn } from 'node:child_process';
import { mkdtempSync, copyFileSync, writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const MODEL = process.env.MODEL || 'claude-haiku-5-5';
const [phase, ...ids] = process.argv.slice(2);
const briefs = JSON.parse(readFileSync(join(here, process.env.BRIEFS || 'briefs.json'), 'utf8')).filter(b => !ids.length || ids.includes(b.id));
const skill = process.env.SKILL || join(here, '../skills/dont-slop-ui/SKILL.md');

const common = 'Write one self-contained HTML file with inline CSS and JS. No network requests: no CDN, no web fonts, no remote images. It must work at 1440 px and at 390 px wide without horizontal scrolling.';
const prompts = {
  before: b => `Design and build this screen. ${b.brief}\n\n${common} Save it as page.html in the current directory.`,
  after: b => `Follow the skill in SKILL.md. Rework page.html with it. The original brief was: ${b.brief}\n\nKeep every fact from the brief and every working control the user needs. ${common} Save the result as after.html. Then write changes.json: an array of at most 8 objects {"rule": <rule number such as 17, or step such as "U4" or "D5">, "change": "<one plain English sentence, under 16 words, on what changed on this page>"}, most visible change first. List only changes you made.`,
  plain: b => `Improve the design and usability of page.html. The original brief was: ${b.brief}\n\nKeep every fact from the brief and every working control the user needs. ${common} Save the result as after.html.`,
  audit: b => `after.html was made from page.html with the skill in SKILL.md. Do steps 6, 7 and 8 of the skill now. Look at before.png too, which shows page.html: after.html must look better designed than it, not only emptier. Look at desktop.png and mobile.png, which show after.html at 1440 and 390 px. Read after.html, fix every violation and every visual defect you see (alignment, empty areas, cramped or clipped text, awkward wrapping, weak hierarchy, a generic look, a broken or dead control) and make sure no fact from the brief was lost. The brief: ${b.brief}\n\n${common} Edit after.html in place. Then update changes.json so that it is true for the final file: an array of at most 8 objects {"rule": <rule number such as 17, or step such as "U4" or "D5">, "change": "<one plain English sentence, under 16 words>"}, comparing page.html with after.html, most visible change first.`,
};

const run = b => new Promise(res => {
  const out = join(here, process.env.OUT || 'pages', b.id);
  mkdirSync(out, { recursive: true });
  const cwd = mkdtempSync(join(tmpdir(), `slop-${b.id}-`));
  const inputs = { before: [], after: [['before.html', 'page.html']], plain: [['before.html', 'page.html']], audit: [['before.html', 'page.html'], ['after.html', 'after.html'], ['changes.json', 'changes.json'], ['before-desktop.png', 'before.png'], ['desktop.png', 'desktop.png'], ['mobile.png', 'mobile.png']] }[phase];
  for (const [from, to] of inputs) copyFileSync(join(out, from), join(cwd, to));
  if (phase === 'after' || phase === 'audit') copyFileSync(skill, join(cwd, 'SKILL.md'));
  const t = Date.now();
  // No user settings, no CLAUDE.md, no installed skills, no MCP: only the prompt differs.
  const p = spawn('claude', ['-p', prompts[phase](b), '--model', MODEL, '--setting-sources', '', '--disable-slash-commands', '--strict-mcp-config', '--tools', 'Read,Write,Edit', '--permission-mode', 'acceptEdits', '--no-session-persistence'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  p.on('close', code => {
    const outputs = phase === 'before' ? [['page.html', 'before.html']] : phase === 'plain' ? [['after.html', 'after.html']] : [['after.html', 'after.html'], ['changes.json', 'changes.json']];
    const ok = code === 0 && outputs.every(([f]) => existsSync(join(cwd, f)));
    if (ok) for (const [from, to] of outputs) copyFileSync(join(cwd, from), join(out, to));
    writeFileSync(join(out, `${phase}.log.txt`), log);
    console.log(b.id, phase, ok ? 'ok' : `FAILED (${code}) ${log.slice(-300)}`, Math.round((Date.now() - t) / 1000) + 's');
    res(ok);
  });
});
const results = await Promise.all(briefs.map(run));
process.exit(results.every(Boolean) ? 0 : 1);
