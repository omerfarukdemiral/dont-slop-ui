// Builds the static site into dist/. No dependencies: Vercel runs it as is.
import { frame } from '../site/mini.js';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { text } from '../site/text.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const SITE = 'https://dont-slop-ui.ofd.works';
// Empty means no link in the footer.
const REPO = 'https://github.com/omerfarukdemiral/dont-slop-ui';
const enBriefs = json('experiments/briefs.json');
const results = json('experiments/results.json');
const enFindings = json('site/findings.json');
const sizes = json('site/media/sizes.json');
const tr = json('site/tr.json');
// Media stay in the browser cache for a day. The hash makes a changed film or picture a new address.
const hashes = {}, stamp = html => html.replace(/\/media\/[\w./-]+\.(?:mp4|webp|png|jpg)/g, m => `${m}?v=${hashes[m] ??= createHash('sha1').update(readFileSync(join(root, 'site', m))).digest('hex').slice(0, 8)}`);
// Reads the steps (I1, U1, D1...) and the 40 rules out of the skill, so the site cannot drift from it.
const partsOf = file => {
  const md = read(file), steps = [...md.matchAll(/^### ([IUD]?\d+)\. (.+)$/gm)].map(m => ({ n: m[1], name: m[2] }));
  const parts = { I: [], U: [], D: [], R: [] };
  for (const s of steps) parts[/^[IUD]/.test(s.n) ? s.n[0] : 'R'].push(s);
  if (parts.I.length !== 4 || parts.U.length !== 9 || parts.D.length !== 10 || parts.R.length !== 40) throw new Error('unexpected step count in ' + file);
  return parts;
};
const enChanges = id => json(`experiments/pages-rework/${id}/changes.json`);
const content = {
  en: { briefs: enBriefs, findings: enFindings, parts: partsOf('skills/dont-slop-ui/SKILL.md'), changes: enChanges },
  tr: {
    briefs: enBriefs.map(b => ({ ...b, ...tr.briefs[b.id] })),
    findings: { ...enFindings, ...tr.findings, rows: enFindings.rows.map(([k]) => [k, tr.findings.rows[k]]), columns: enFindings.columns.map((c, i) => [c[0], c[1], tr.findings.columns[i]]) },
    parts: partsOf('tr/dont-slop-ui/SKILL.md'),
    changes: id => {
      const list = enChanges(id);
      if (list.length !== tr.changes[id].length) throw new Error(`tr.json: ${id} needs ${list.length} changes`);
      return list.map((c, i) => ({ ...c, change: tr.changes[id][i] }));
    },
  },
};

const site = lang => {
const t = text[lang], { briefs, findings, parts, changes } = content[lang];
const install = `mkdir -p ~/.claude/skills/dont-slop-ui && curl -fsSL ${SITE}/${t.skill} -o ~/.claude/skills/dont-slop-ui/SKILL.md`;
const npx = `npx skills add ${REPO.replace('https://github.com/', '')}${t.base}`;
const homePath = t.base || '/';

const page = ({ title, description, path, body, og = t.og }) => `<!doctype html>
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
<meta property="og:image" content="${SITE}/media/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
<script src="/mini.js" type="module"></script>
<script src="/count.js" defer></script>
</head>
<body>
<nav class="nav" aria-label="${t.menu}"><a class="me" href="https://ofd.works" aria-label="ofd.works"><img src="/media/omer.webp" alt="" width="34" height="34"></a><a class="home" href="${homePath}">dont-slop-ui</a>${Object.entries(t.nav).map(([id, label]) => `<a${id === 'examples' ? ' class="keep"' : ''} href="${homePath}#${id}">${label}</a>`).join('')}<a class="lang" href="${text[t.other.lang].base + path || '/'}" lang="${t.other.lang}" hreflang="${t.other.lang}" aria-label="${t.other.name}">${t.other.label}</a></nav>
<main>
${body}
</main>
<footer>
<p>${t.credit}</p>
<nav><a href="/SKILL.md">${t.links[0]}</a><a href="/SKILL.tr.md">${t.links[1]}</a>${REPO && `<a href="${REPO}">${t.links[2]}</a>`}</nav>
<div class="word" aria-hidden="true">dont-slop-ui</div>
</footer>
</body>
</html>
`;

const rail = (id, label, body) => `<section class="rail cut"${id && ` id="${id}"`}><div class="label">${label}</div><div class="in">${body}</div></section>`;
const icons = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="c" d="M7 7V4.5A1.5 1.5 0 0 1 8.500 3h7A1.500 1.500 0 0 1 17 4.500v7a1.500 1.500 0 0 1-1.500 1.500H13M4.500 7h7A1.500 1.500 0 0 1 13 8.500v7a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 3 15.500v-7A1.500 1.500 0 0 1 4.500 7Z"/><path class="k" d="m4 10.500 4 4 8-9"/></svg>';
// lines: [tab, sign, text, note]. One entry shows no tabs.
const copyBox = (id, label, lines) => `<div class="term" id="${id}">${lines.length > 1 ? `<div class="tabs" role="tablist" aria-label="${label}">${lines.map(([tab], i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${tab}</button>`).join('')}</div>` : ''}
${lines.map(([, sign, value, note], i) => `<div class="panel"${lines.length > 1 ? ` role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}"` : ''}${i ? ' hidden' : ''}><div class="line-in"><code><i aria-hidden="true">${sign}</i><span>${esc(value)}</span></code><button class="copy" type="button" aria-label="${t.copy}" title="${t.copy}">${icons}</button></div>${note ? `<small>${note}</small>` : ''}</div>`).join('')}<span class="said" role="status" data-copied="${t.copied}" data-failed="${t.copyFailed}"></span></div>`;
const video = (b, { film, eager } = {}) => `<video src="/media/${b.id}/morph.mp4" poster="/media/${b.id}/${film ? 'before-desktop' : 'morph'}.webp" width="1920" height="1200" muted loop playsinline preload="${eager ? 'auto' : 'none'}"${film ? '' : ' data-start="6.2"'} aria-label="${esc(t.filmLabel(b.screen))}"></video>`;
const hero = briefs.find(b => b.id === findings.hero);
// The page named in site/steps.json has a longer film (scripts/steps.mjs) with a caption bar. The other pages show the short one.
const steps = json('site/steps.json');
// The pointer follows the seconds of this exact file, so a cached older film must not be used.
const film = b => b.id !== steps.hero ? `<div class="frame">${video(b, { film: true, eager: true })}</div>\n<ol>${t.film.map(s => `<li>${s}</li>`).join('')}</ol>` : `<div class="frame">${video(b, { film: true, eager: true }).replace('morph.mp4', `steps.mp4`)}<div class="pointer" data-points='${JSON.stringify(steps.points)}' data-walk="${steps.walk}" data-act="${steps.act}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 2.500v17l4.600-4.300 2.900 6.600 3.100-1.400-2.900-6.400h6.300z"/></svg><p class="tip"></p></div></div>
<div class="now" data-done="${steps.done}" data-before="${esc(t.stepsFilm.before)}" data-after="${esc(t.stepsFilm.after)}"><button class="toggle" type="button" data-play="${t.stepsFilm.play}" data-pause="${t.stepsFilm.pause}" aria-label="${t.stepsFilm.play}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M6 4l10 6-10 6z"/><path class="wait" d="M5 4h3v12H5zM12 4h3v12h-3z"/></svg></button>
<p><b></b><span>${t.stepsFilm.before}</span><small></small></p><ol aria-label="${t.stepsFilm.label}">${t.stepsFilm.list.map(([rule, s], i) => `<li><button type="button" data-t="${steps.starts[i]}" data-rule="${t.step(String(rule))}" data-text="${esc(s)}" data-why="${esc(t.stepsFilm.why[i])}" aria-label="${t.step(String(rule))}. ${esc(t.stepsFilm.why[i])} ${esc(s)}"></button></li>`).join('')}</ol></div>`;

const total = (arm, which, key) => briefs.reduce((n, b) => n + (results[arm][b.id][which][key] || 0), 0);
const decimal = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const avg = (arm, which, key) => decimal.format(total(arm, which, key) / briefs.length);
const cells = f => findings.columns.map(([arm, which]) => `<td>${f(arm, which)}</td>`).join('');
const points = list => `<ul>${list.map(([h, p]) => `<li><h3>${esc(h)}</h3>${esc(p)}</li>`).join('')}</ul>`;
const shot = (name, title, note) => `<figure><div class="shot"><img src="/media/identity/${name}.webp" width="1440" height="900" loading="lazy" alt="${esc(note ? `${title}. ${note}` : title)}"></div><figcaption><b>${title}</b>${note || ''}</figcaption></figure>`;

// Next to the title: a template screen that takes on three owners. site/mini.js draws it, this is its still first frame.
const mini = `<div class="mini"><svg class="pic" viewBox="0 0 372 300" aria-hidden="true"><defs><linearGradient id="sg" x2="1" y2="1"><stop stop-color="#6d3bf5"/><stop offset="1" stop-color="#ec4fa4"/></linearGradient></defs><g class="art">${frame(0)}</g></svg><button class="toggle" type="button" data-play="${t.stepsFilm.play}" data-pause="${t.stepsFilm.pause}" aria-label="${t.stepsFilm.pause}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M6 4l10 6-10 6z"/><path class="wait" d="M5 4h3v12H5zM12 4h3v12h-3z"/></svg></button><p aria-hidden="true"><span class="was">${t.show.before}</span><span class="is">${t.show.after}</span></p></div>`;

// The examples play one after another: the page before the skill, a line that uncovers the page after it, the next example.
// The order starts with the pages that changed most.
const order = ['language', 'dental', 'freight', 'inventory', 'rental', 'restaurant', 'hotel', 'gym', 'banking', 'hiring'].map(id => briefs.find(b => b.id === id));
const still = (b, which, alt) => `<img src="/media/${b.id}/${which}.webp" width="1920" height="1200" loading="lazy" alt="${alt}">`;
const show = `<div class="show"><p class="sides" aria-hidden="true"><b class="is">${t.show.after}</b><b class="was">${t.show.before}</b></p><div class="stage">${order.map((b, i) => `<a class="slide" href="${t.base}/examples/${b.id}"${i ? ' hidden' : ''} aria-label="${esc(b.screen)}. ${t.details}">${still(b, 'before-desktop', `${esc(b.screen)}, ${t.show.before}`)}<span class="after">${still(b, 'morph', `${esc(b.screen)}, ${t.show.after}`)}</span></a>`).join('')}<i class="edge" aria-hidden="true"></i></div>
<div class="about"><button class="toggle" type="button" data-play="${t.stepsFilm.play}" data-pause="${t.stepsFilm.pause}" aria-label="${t.stepsFilm.play}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M6 4l10 6-10 6z"/><path class="wait" d="M5 4h3v12H5zM12 4h3v12h-3z"/></svg></button>
<div class="texts">${order.map((b, i) => `<div${i ? ' hidden' : ''}><h3>${esc(b.screen)}</h3><p>${esc(changes(b.id)[0].change)}</p><a href="${t.base}/examples/${b.id}">${t.details}</a></div>`).join('')}</div></div>
<ol aria-label="${t.nav.examples}">${order.map((b, i) => `<li><button type="button"${i ? '' : ' aria-current="true"'}>${esc(b.sector)}</button></li>`).join('')}</ol></div>`;

const home = `
<div class="top"><h1 class="name"><span>${t.name[0]}</span> <span class="line">${t.name[1]}</span></h1>${mini}</div>
<div class="intro"><p class="lead">${t.lead}</p>${copyBox('install', t.install, [['npx', '$', npx, t.npxNote], ['curl', '$', install, t.curlNote]])}</div>
<section class="film cut">${film(hero)}</section>

${rail('skill', t.nav.skill, `<h2>${t.skillTitle}</h2>
<ul class="parts">${Object.entries(t.parts).map(([k, [name, note]]) => `<li><div><h2>${name}</h2><p>${note}</p></div><ol class="steps${k === 'R' ? ' many' : ''}">${parts[k].map(s => `<li><span>${s.n}</span>${esc(s.name)}</li>`).join('')}</ol></li>`).join('')}</ul>`)}

${rail('identity', t.nav.identity, `<h2>${t.identityTitle}</h2><p>${t.identityNote}</p>
<h3>${t.without}</h3><div class="trio">${[1, 2, 3].map(n => shot(`none-${n}`, t.run(n))).join('')}</div>
<h3>${t.withId}</h3><div class="trio big">${Object.entries(t.people).map(([id, [name, note]]) => shot(id, name, note)).join('')}</div>
<h3>${t.identityHow}</h3><p>${t.identityHowNote}</p>${copyBox('prompt', t.identityHow, [['', '&gt;', t.identityPrompt]])}`)}

${rail('examples', t.nav.examples, `<h2>${t.examples}</h2><p>${findings.examplesNote}</p>
${show}`)}

${rail('results', t.nav.results, `<h2>${t.results}</h2><p>${findings.resultsNote}</p>
<table><thead><tr><th></th>${findings.columns.map(c => `<th>${c[2]}</th>`).join('')}</tr></thead><tbody>
${findings.rows.map(([k, label]) => `<tr><th scope="row">${label}</th>${cells((a, w) => avg(a, w, k))}</tr>`).join('\n')}
<tr><th scope="row">${findings.factsLabel}</th>${cells((a, w) => t.of(total(a, w, 'facts'), total(a, w, 'factsTotal')))}</tr>
</tbody></table>
<div class="two"><div><h2>${t.pros}</h2>${points(findings.pros)}</div><div><h2>${t.cons}</h2>${points(findings.cons)}</div></div>
<h3>${t.method}</h3><p class="note" style="margin-top:12px">${esc(findings.method)}</p>`)}`;

const example = (b, i) => {
  const next = briefs[(i + 1) % briefs.length];
  const img = (which, device) => { const [iw, ih] = sizes[b.id][`${which}-${device}`]; return `<figure><figcaption>${t[which]}</figcaption><img src="/media/${b.id}/${which}-${device}-full.webp" width="${iw}" height="${ih}" loading="lazy" alt="${t.fullAlt(device === 'mobile', which === 'after')}"></figure>`; };
  return `
<h1 class="name sub"><span>${esc(b.screen)}</span></h1>
<div class="player film">${film(b)}</div>
${rail('', t.changed, `<ul class="changes">${changes(b.id).map(c => `<li><span>${t.step(String(c.rule))}</span>${esc(c.change)}</li>`).join('')}</ul>`)}
${rail('', t.desktop, `<div class="pair">${img('before', 'desktop')}${img('after', 'desktop')}</div>`)}
${rail('', t.mobile, `<div class="pair phone">${img('before', 'mobile')}${img('after', 'mobile')}</div>`)}
${rail('', t.brief, `<p style="margin:0">${esc(b.brief)}</p>${t.briefNote && `<p class="note" style="margin-top:12px">${t.briefNote}</p>`}`)}
<div class="next cut"><a class="btn" href="${homePath}#examples">${t.all}</a><a class="btn main" href="${t.base}/examples/${next.id}">${esc(t.next(next.screen))}</a></div>`;
};

const out = join(dist, t.base);
mkdirSync(join(out, 'examples'), { recursive: true });
writeFileSync(join(out, 'index.html'), stamp(page({ title: t.title, description: t.description, path: '', body: home })));
briefs.forEach((b, i) => writeFileSync(join(out, 'examples', b.id + '.html'), stamp(page({ title: t.exampleTitle(b.screen), description: t.exampleDescription(b.screen), path: `/examples/${b.id}`, body: example(b, i) }))));
return [homePath, ...briefs.map(b => `${t.base}/examples/${b.id}`)];
};

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const f of ['style.css', 'app.js', 'mini.js', 'count.js', 'icon.svg', 'fonts', 'media']) cpSync(join(root, 'site', f), join(dist, f), { recursive: true });
cpSync(join(root, 'skills/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.md'));
cpSync(join(root, 'tr/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.tr.md'));
const paths = Object.keys(text).flatMap(site);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
console.log('dist ready');
