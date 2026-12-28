// Builds the static site into dist/. No dependencies: Vercel runs it as is.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const SITE = 'https://dont-ui-slop.ofd.works';
// Set to the GitHub URL once the repository is public. Empty means no link in the footer.
const REPO = '';
const briefs = json('experiments/briefs.json');
const results = json('experiments/results.json');
const findings = json('site/findings.json');
const sizes = json('site/media/sizes.json');
const rules = [...read('skills/dont-slop-ui/SKILL.md').matchAll(/^### (\d+)\. (.+)$/gm)].map(m => ({ n: +m[1], name: m[2] }));
if (rules.length !== 30) throw new Error(`expected 30 rules, found ${rules.length}`);
const install = `mkdir -p ~/.claude/skills/dont-slop-ui && curl -fsSL ${SITE}/SKILL.md -o ~/.claude/skills/dont-slop-ui/SKILL.md`;

const page = ({ title, description, path, body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/media/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<div class="wrap">
<header><a href="/">dont-slop-ui</a><a href="/#examples">Examples</a><a href="/#results">Results</a><a href="/#rules">Rules</a></header>
<main>
${body}
</main>
<footer>
<p>The rules come from "How to unslop your UI", a video series by Gökhan Kurt (@gkurttech). The skill, the experiment and this site are by <a href="https://ofd.works">Ömer Faruk Demiral</a>.</p>
<p><a href="/SKILL.md">Skill in English</a>, <a href="/SKILL.tr.md">skill in Turkish</a>${REPO && `, <a href="${REPO}">source on GitHub</a>`}</p>
</footer>
</div>
</body>
</html>
`;

const video = (b, lazy = true) => `<video src="/media/${b.id}/wipe.mp4" poster="/media/${b.id}/poster.webp" width="1600" height="900" muted loop playsinline preload="${lazy ? 'none' : 'metadata'}" aria-label="${esc(b.screen)}: the page before the skill, then after it, on desktop and mobile"></video>`;
const hero = briefs.find(b => b.id === findings.hero);
const shot = (kind, which) => `<img draggable="false" class="${which}" src="/media/${hero.id}/${which}-${kind === 'd' ? 'desktop' : 'mobile'}.webp" alt="${esc(hero.screen)} on ${kind === 'd' ? 'desktop' : 'mobile'}, ${which} the skill">`;

const total = (arm, which, key) => briefs.reduce((n, b) => n + (results[arm][b.id][which][key] || 0), 0);
const avg = (arm, which, key) => (total(arm, which, key) / briefs.length).toFixed(1);
const facts = (arm, which) => `${total(arm, which, 'facts')} of ${total(arm, which, 'factsTotal')}`;
const row = (label, f) => `<tr><th scope="row">${label}</th>${['haiku', 'opus'].flatMap(a => ['before', 'after'].map(w => `<td>${f(a, w)}</td>`)).join('')}</tr>`;

const home = `
<div class="hero">
<div><h1>A skill that removes AI slop from interfaces</h1>
<p>Your agent builds the screen, takes a screenshot, checks it against 30 rules and fixes what fails.</p></div>
<div><div class="install"><code id="cmd">${esc(install)}</code><button class="btn" type="button" data-copy="#cmd">Copy command</button></div>
<small>For Claude Code. In other agents, add SKILL.md to the project instructions.</small></div>
</div>
<div class="compare">
<div class="shot d">${shot('d', 'before')}${shot('d', 'after')}<i></i></div>
<div class="shot m">${shot('m', 'before')}${shot('m', 'after')}<i></i></div>
</div>
<label class="range"><span>Before</span><input type="range" min="0" max="100" value="50" aria-label="Move between before and after"><span>After</span></label>

<section id="examples"><h2>Ten sectors, before and after</h2>
<p>Claude Haiku 5.5 built each page from a short brief. The same model then reworked its own page with the skill. All companies are fictional.</p>
<ul class="examples">${briefs.map(b => `<li><a href="/examples/${b.id}">${video(b)}<h3>${esc(b.screen)}</h3><small>${esc(b.sector)}</small></a></li>`).join('\n')}</ul></section>

<section id="results"><h2>What changed, counted</h2>
<p>Averages per page over the ten briefs, counted by a script on the rendered desktop page.</p>
<table><thead><tr><th></th><th>Haiku 5.5 before</th><th>Haiku 5.5 after</th><th>Opus 5.6 before</th><th>Opus 5.6 after</th></tr></thead><tbody>
${findings.rows.map(([k, label]) => row(label, (a, w) => avg(a, w, k))).join('\n')}
${row('Brief facts found, total', facts)}
</tbody></table>
<div class="two">
<div><h2>Where it helps</h2><ul>${findings.pros.map(([h, t]) => `<li><h3>${esc(h)}</h3>${esc(t)}</li>`).join('')}</ul></div>
<div><h2>Where it falls short</h2><ul>${findings.cons.map(([h, t]) => `<li><h3>${esc(h)}</h3>${esc(t)}</li>`).join('')}</ul></div>
</div>
<p class="note small">${esc(findings.method)}</p></section>

<section id="rules"><h2>The 30 rules</h2>
<p>Each one is explained in <a href="/SKILL.md">SKILL.md</a>. Break a rule when you have a reason, and write the reason in the code.</p>
<ol class="rules">${rules.map(r => `<li><span>${r.n}</span>${esc(r.name)}</li>`).join('')}</ol></section>`;

const example = (b, i) => {
  const changes = json(`experiments/pages/${b.id}/changes.json`);
  const next = briefs[(i + 1) % briefs.length];
  const img = (which, device, w) => { const [iw, ih] = sizes[b.id][`${which}-${device}`]; return `<figure><figcaption>${which === 'before' ? 'Before' : 'After'}</figcaption><img src="/media/${b.id}/${which}-${device}-full.webp" width="${iw}" height="${ih}" loading="lazy" alt="Full ${device} page ${which} the skill"></figure>`; };
  return `
<div class="top"><h1>${esc(b.screen)}</h1><div class="player">${video(b, false)}</div></div>
<section><h2>What the skill changed</h2>
<ul class="changes">${changes.map(c => `<li><span>Rule ${c.rule}</span>${esc(c.change)}</li>`).join('')}</ul></section>
<section><h2>Desktop</h2><div class="pair">${img('before', 'desktop')}${img('after', 'desktop')}</div></section>
<section><h2>Mobile</h2><div class="pair phone">${img('before', 'mobile')}${img('after', 'mobile')}</div></section>
<section><h2>The brief</h2><p class="note">${esc(b.brief)}</p></section>
<nav class="next" aria-label="Examples"><a href="/#examples">All examples</a><a href="/examples/${next.id}">Next: ${esc(next.screen)}</a></nav>`;
};

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'examples'), { recursive: true });
for (const f of ['style.css', 'app.js', 'icon.svg', 'fonts', 'media']) cpSync(join(root, 'site', f), join(dist, f), { recursive: true });
cpSync(join(root, 'skills/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.md'));
cpSync(join(root, 'tr/SKILL.md'), join(dist, 'SKILL.tr.md'));
writeFileSync(join(dist, 'index.html'), page({ title: 'dont-slop-ui: a skill against AI slop interfaces', description: '30 rules that keep an AI agent from shipping generic interfaces, tested on ten sectors with before and after screens.', path: '/', body: home }));
briefs.forEach((b, i) => writeFileSync(join(dist, 'examples', b.id + '.html'), page({ title: `${b.screen}, before and after dont-slop-ui`, description: `What the dont-slop-ui skill changed on a ${b.screen.toLowerCase()} built by an AI model.`, path: `/examples/${b.id}`, body: example(b, i) })));
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...briefs.map(b => `/examples/${b.id}`)].map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
console.log('dist ready');
