// Builds the static site into dist/. No dependencies: Vercel runs it as is.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { text } from '../site/text.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const SITE = 'https://dont-ui-slop.ofd.works';
// Empty means no link in the footer.
const REPO = 'https://github.com/omerfarukdemiral/dont-slop-ui';
const enBriefs = json('experiments/briefs.json');
const results = json('experiments/results.json');
const enFindings = json('site/findings.json');
const sizes = json('site/media/sizes.json');
const tr = json('site/tr.json');
const rulesOf = file => {
  const rules = [...read(file).matchAll(/^### (\d+)\. (.+)$/gm)].map(m => ({ n: +m[1], name: m[2] }));
  if (rules.length !== 30) throw new Error(`expected 30 rules in ${file}, found ${rules.length}`);
  return rules;
};
const enChanges = id => json(`experiments/pages/${id}/changes.json`);
const content = {
  en: { briefs: enBriefs, findings: enFindings, rules: rulesOf('skills/dont-slop-ui/SKILL.md'), changes: enChanges },
  tr: {
    briefs: enBriefs.map(b => ({ ...b, ...tr.briefs[b.id] })),
    findings: { ...enFindings, ...tr.findings, rows: enFindings.rows.map(([k]) => [k, tr.findings.rows[k]]) },
    rules: rulesOf('tr/SKILL.md'),
    changes: id => {
      const list = enChanges(id);
      if (list.length !== tr.changes[id].length) throw new Error(`tr.json: ${id} needs ${list.length} changes`);
      return list.map((c, i) => ({ ...c, change: tr.changes[id][i] }));
    },
  },
};

const site = lang => {
const t = text[lang], { briefs, findings, rules, changes } = content[lang];
const install = t.install(SITE, t.skill);
const homePath = t.base || '/';

const page = ({ title, description, path, body }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${t.base + path || '/'}">
<link rel="alternate" hreflang="en" href="${SITE}${path || '/'}">
<link rel="alternate" hreflang="tr" href="${SITE}/tr${path}">
<link rel="alternate" hreflang="x-default" href="${SITE}${path || '/'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${t.base + path || '/'}">
<meta property="og:image" content="${SITE}/media/${t.og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<div class="wrap">
<header><a href="${homePath}">dont-slop-ui</a>${['examples', 'results', 'rules'].map((id, i) => `<a href="${homePath}#${id}">${t.nav[i]}</a>`).join('')}<a class="lang" href="${text[t.other.lang].base + path || '/'}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a></header>
<main>
${body}
</main>
<footer>
<p>${t.credit}</p>
<p><a href="/SKILL.md">${t.links[0]}</a>, <a href="/SKILL.tr.md">${t.links[1]}</a>${REPO && `, <a href="${REPO}">${t.links[2]}</a>`}</p>
</footer>
</div>
</body>
</html>
`;

const video = (b, lazy = true) => `<video src="/media/${b.id}/wipe${t.video}.mp4" poster="/media/${b.id}/poster${t.video}.webp" width="1600" height="900" muted loop playsinline preload="${lazy ? 'none' : 'metadata'}" aria-label="${esc(t.videoLabel(b.screen))}"></video>`;
const hero = briefs.find(b => b.id === findings.hero);
const shot = (kind, which) => `<img draggable="false" class="${which}" src="/media/${hero.id}/${which}-${kind === 'd' ? 'desktop' : 'mobile'}.webp" alt="${esc(t.shotAlt(hero.screen, kind === 'm', which === 'after'))}">`;

const total = (arm, which, key) => briefs.reduce((n, b) => n + (results[arm][b.id][which][key] || 0), 0);
const decimal = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const avg = (arm, which, key) => decimal.format(total(arm, which, key) / briefs.length);
const facts = (arm, which) => t.of(total(arm, which, 'facts'), total(arm, which, 'factsTotal'));
const row = (label, f) => `<tr><th scope="row">${label}</th>${['haiku', 'opus'].flatMap(a => ['before', 'after'].map(w => `<td>${f(a, w)}</td>`)).join('')}</tr>`;
const points = list => `<ul>${list.map(([h, p]) => `<li><h3>${esc(h)}</h3>${esc(p)}</li>`).join('')}</ul>`;

const home = `
<div class="hero">
<div><h1>${t.h1}</h1>
<p>${t.lead}</p></div>
<div><div class="install"><code id="cmd">${esc(install)}</code><button class="btn" type="button" data-copy="#cmd" data-copied="${t.copied}" data-failed="${t.copyFailed}">${t.copy}</button></div>
<small>${t.installNote}</small></div>
</div>
<div class="compare">
<div class="shot d">${shot('d', 'before')}${shot('d', 'after')}<i></i></div>
<div class="shot m">${shot('m', 'before')}${shot('m', 'after')}<i></i></div>
</div>
<label class="range"><span>${t.before}</span><input type="range" min="0" max="100" value="50" aria-label="${t.slider}"><span>${t.after}</span></label>

<section id="examples"><h2>${t.examples}</h2>
<p>${t.examplesNote}</p>
<ul class="examples">${briefs.map(b => `<li><a href="${t.base}/examples/${b.id}">${video(b)}<h3>${esc(b.screen)}</h3><small>${esc(b.sector)}</small></a></li>`).join('\n')}</ul></section>

<section id="results"><h2>${t.results}</h2>
<p>${t.resultsNote}</p>
<table><thead><tr><th></th>${t.columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
${findings.rows.map(([k, label]) => row(label, (a, w) => avg(a, w, k))).join('\n')}
${row(t.facts, facts)}
</tbody></table>
<div class="two">
<div><h2>${t.pros}</h2>${points(findings.pros)}</div>
<div><h2>${t.cons}</h2>${points(findings.cons)}</div>
</div>
<p class="note small">${esc(findings.method)}</p></section>

<section id="rules"><h2>${t.rules}</h2>
<p>${t.rulesNote}</p>
<ol class="rules">${rules.map(r => `<li><span>${r.n}</span>${esc(r.name)}</li>`).join('')}</ol></section>`;

const example = (b, i) => {
  const next = briefs[(i + 1) % briefs.length];
  const img = (which, device) => { const [iw, ih] = sizes[b.id][`${which}-${device}`]; return `<figure><figcaption>${t[which]}</figcaption><img src="/media/${b.id}/${which}-${device}-full.webp" width="${iw}" height="${ih}" loading="lazy" alt="${t.fullAlt(device === 'mobile', which === 'after')}"></figure>`; };
  return `
<div class="top"><h1>${esc(b.screen)}</h1><div class="player">${video(b, false)}</div></div>
<section><h2>${t.changed}</h2>
<ul class="changes">${changes(b.id).map(c => `<li><span>${t.rule(c.rule)}</span>${esc(c.change)}</li>`).join('')}</ul></section>
<section><h2>${t.desktop}</h2><div class="pair">${img('before', 'desktop')}${img('after', 'desktop')}</div></section>
<section><h2>${t.mobile}</h2><div class="pair phone">${img('before', 'mobile')}${img('after', 'mobile')}</div></section>
<section><h2>${t.brief}</h2><p class="note">${esc(b.brief)}</p>${t.briefNote && `<p class="note small">${t.briefNote}</p>`}</section>
<nav class="next" aria-label="${t.navLabel}"><a href="${homePath}#examples">${t.all}</a><a href="${t.base}/examples/${next.id}">${esc(t.next(next.screen))}</a></nav>`;
};

const out = join(dist, t.base);
mkdirSync(join(out, 'examples'), { recursive: true });
writeFileSync(join(out, 'index.html'), page({ title: t.title, description: t.description, path: '', body: home }));
briefs.forEach((b, i) => writeFileSync(join(out, 'examples', b.id + '.html'), page({ title: t.exampleTitle(b.screen), description: t.exampleDescription(b.screen), path: `/examples/${b.id}`, body: example(b, i) })));
return [homePath, ...briefs.map(b => `${t.base}/examples/${b.id}`)];
};

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const f of ['style.css', 'app.js', 'icon.svg', 'fonts', 'media']) cpSync(join(root, 'site', f), join(dist, f), { recursive: true });
cpSync(join(root, 'skills/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.md'));
cpSync(join(root, 'tr/SKILL.md'), join(dist, 'SKILL.tr.md'));
const paths = Object.keys(text).flatMap(site);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
console.log('dist ready');
