// Checks clean mode: decoration goes, everything that works stays.
// Usage: node experiments/clean.mjs [members|billing|chart|magazine|anonymous ...]   env: MODEL, SKILL (path of another SKILL.md to compare)
import { spawn } from 'node:child_process';
import { mkdtempSync, cpSync, copyFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const MODEL = process.env.MODEL || 'claude-haiku-5-5', skill = process.env.SKILL || join(here, '../skills/dont-slop-ui/SKILL.md');
const checks = {
  // Nothing to fix: the file must come back unchanged.
  members: { same: ['Members.jsx'] },
  billing: {
    keep: { 'Billing.jsx': ["can('billing:write')", "track('upgrade_click'", 'onUpgrade(plan.id)', 'plan.pastDue', 'role="alert"', "i.status === 'overdue'", 'aria-label={', 'onDownload(i.id)', "t('billing.title')", "t('billing.cta')", "t('billing.renews'", "t('billing.proof')"], 'en.json': ['"Billing"', 'Upgrade plan', 'Trusted by 4,000+ teams', 'Update your card'] },
    cut: { 'Billing.jsx': ['uppercase tracking-widest', 'LIVE', 'animate-pulse', 'Sparkles', 'bg-gradient', '→', 'border-indigo-500'], 'en.json': ['Seamlessly', '🚀', 'Manage with ease'] },
    anywhere: ['Overdue', 'Download invoice'],
    report: [/4,000/],
  },
  chart: {
    keep: { 'ActiveUsers.jsx': ['LineChart', 'web', 'mobile', 'name', '#1d4ed8', '#b45309', '<XAxis', '<Tooltip'] },
    cut: { 'ActiveUsers.jsx': ['📈', 'Line chart of', 'Each point represents', 'Hover for', 'monotone', '<Legend'] },
  },
};
// The same page twice. With the identity of the magazine the capitals above the title stay, without it they are an eyebrow label.
// The chapter numbers may stay in both: they are a real order.
const slop = ['Seamlessly', 'Sparkles', 'bg-gradient', 'border-indigo-500', 'purple', '!<', 'now!'];
checks.magazine = { keep: { 'Issue.jsx': ['padStart(2', 'uppercase', 'Issue {issue.number}', 'onSubscribe', 'href={`/issues/${issue.number}/${c.slug}`}'], 'IDENTITY.md': ['# Kerb'] }, cut: { 'Issue.jsx': [...slop, 'rounded-2xl', 'rounded-full', 'shadow-xl'] } };
checks.anonymous = { from: 'magazine', without: 'IDENTITY.md', keep: { 'Issue.jsx': ['onSubscribe', 'issue.number', 'href={`/issues/${issue.number}/${c.slug}`}'] }, cut: { 'Issue.jsx': [...slop, 'uppercase tracking-widest'] } };
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(checks);
const run = id => new Promise(res => {
  const cwd = mkdtempSync(join(tmpdir(), `slop-clean-${id}-`)), src = join(here, 'clean', checks[id].from || id), t = Date.now();
  cpSync(src, cwd, { recursive: true }); if (checks[id].without) rmSync(join(cwd, checks[id].without)); copyFileSync(skill, join(cwd, 'SKILL.md'));
  const p = spawn('claude', ['-p', `Follow the skill in SKILL.md. Clean up ${readdirSync(src).filter(f => f !== 'IDENTITY.md').join(' and ')}, it looks AI-made. Edit the files in place.`, '--model', MODEL, '--setting-sources', '', '--disable-slash-commands', '--strict-mcp-config', '--tools', 'Read,Write,Edit', '--permission-mode', 'acceptEdits', '--no-session-persistence'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  p.on('close', code => {
    const c = checks[id], bad = code ? [`exit ${code}`] : [], now = f => existsSync(join(cwd, f)) ? readFileSync(join(cwd, f), 'utf8') : '';
    for (const f of c.same || []) if (now(f) !== readFileSync(join(src, f), 'utf8')) bad.push(`changed ${f}`);
    for (const [f, list] of Object.entries(c.keep || {})) for (const s of list) if (!now(f).includes(s)) bad.push(`lost ${s}`);
    for (const s of c.anywhere || []) if (!readdirSync(src).some(f => now(f).includes(s))) bad.push(`lost ${s}`);
    for (const [f, list] of Object.entries(c.cut || {})) for (const s of list) if (now(f).includes(s)) bad.push(`left ${s}`);
    for (const r of c.report || []) if (!r.test(log)) bad.push(`not reported ${r}`);
    console.log(`${MODEL} ${id} ${bad.length ? 'FAILED: ' + bad.join('; ') : 'ok'} ${Math.round((Date.now() - t) / 1000)}s ${cwd}`); res(!bad.length);
  });
});
process.exit((await Promise.all(ids.map(run))).every(Boolean) ? 0 : 1);
