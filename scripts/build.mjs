// Builds the static site into dist/. No dependencies: Vercel runs it as is.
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
// Reads the steps (I1, U1, D1...) and the 30 rules out of the skill, so the site cannot drift from it.
const partsOf = file => {
  const md = read(file), steps = [...md.matchAll(/^### ([IUD]?\d+)\. (.+)$/gm)].map(m => ({ n: m[1], name: m[2] }));
  const parts = { I: [], U: [], D: [], R: [] };
  for (const s of steps) parts[/^[IUD]/.test(s.n) ? s.n[0] : 'R'].push(s);
  if (parts.I.length !== 4 || parts.U.length !== 9 || parts.D.length !== 9 || parts.R.length !== 30) throw new Error('unexpected step count in ' + file);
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
const stepsVersion = createHash('sha1').update(readFileSync(join(root, 'site/media', steps.hero, 'steps.mp4'))).digest('hex').slice(0, 8);
const film = b => b.id !== steps.hero ? `<div class="frame">${video(b, { film: true, eager: true })}</div>\n<ol>${t.film.map(s => `<li>${s}</li>`).join('')}</ol>` : `<div class="frame">${video(b, { film: true, eager: true }).replace('morph.mp4', `steps.mp4?v=${stepsVersion}`)}<div class="pointer" data-points='${JSON.stringify(steps.points)}' data-walk="${steps.walk}" data-act="${steps.act}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 2.500v17l4.600-4.300 2.900 6.600 3.100-1.400-2.900-6.400h6.300z"/></svg><p class="tip"></p></div></div>
<div class="now" data-done="${steps.done}" data-before="${esc(t.stepsFilm.before)}" data-after="${esc(t.stepsFilm.after)}"><button class="toggle" type="button" data-play="${t.stepsFilm.play}" data-pause="${t.stepsFilm.pause}" aria-label="${t.stepsFilm.play}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M6 4l10 6-10 6z"/><path class="wait" d="M5 4h3v12H5zM12 4h3v12h-3z"/></svg></button>
<p><b></b><span>${t.stepsFilm.before}</span><small></small></p><ol aria-label="${t.stepsFilm.label}">${t.stepsFilm.list.map(([rule, s], i) => `<li><button type="button" data-t="${steps.starts[i]}" data-rule="${t.step(String(rule))}" data-text="${esc(s)}" data-why="${esc(t.stepsFilm.why[i])}" aria-label="${t.step(String(rule))}. ${esc(t.stepsFilm.why[i])} ${esc(s)}"></button></li>`).join('')}</ol></div>`;

const total = (arm, which, key) => briefs.reduce((n, b) => n + (results[arm][b.id][which][key] || 0), 0);
const decimal = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const avg = (arm, which, key) => decimal.format(total(arm, which, key) / briefs.length);
const cells = f => findings.columns.map(([arm, which]) => `<td>${f(arm, which)}</td>`).join('');
const points = list => `<ul>${list.map(([h, p]) => `<li><h3>${esc(h)}</h3>${esc(p)}</li>`).join('')}</ul>`;
const shot = (name, title, note) => `<figure class="rise"><div class="shot"><img src="/media/identity/${name}.webp" width="1440" height="900" loading="lazy" alt="${esc(note ? `${title}. ${note}` : title)}"></div><figcaption><b>${title}</b>${note || ''}</figcaption></figure>`;

// Next to the title: one booking screen. Every click gives it the identity of another consultant from the section below.
const blob = (x, y, r, fill) => `<path d="M${x - r} ${y}c0-${r * 0.7} ${r * 0.5}-${r * 1.05} ${r * 1.1}-${r}s${r * 1.05} ${r * 0.4} ${r * 0.95} ${r * 1.1}-${r * 0.6} ${r * 0.9}-${r * 1.15} ${r * 0.85}-${r * 0.9}-${r * 0.35}-${r * 0.9}-${r * 0.95}z" fill="${fill}" stroke="#4d8a93" stroke-width=".8"/>`;
const burst = (x, y, r, n) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - 0.1, d = i % 2 ? r * 0.83 : r; return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`; }).join(' ');
const slop = `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#6d3bf5"/><stop offset="1" stop-color="#ec4fa4"/></linearGradient></defs><rect width="372" height="300" rx="26" fill="#fff"/><path d="M0 26A26 26 0 0 1 26 0h320a26 26 0 0 1 26 26v112H0z" fill="url(#g)"/>
<g text-anchor="middle" font-family="Inter,system-ui,sans-serif"><rect x="131" y="22" width="110" height="24" rx="12" fill="#fff" fill-opacity=".22"/><path d="M148 27l1.800 5.200 5.200 1.800-5.200 1.800-1.800 5.200-1.800-5.200-5.200-1.800 5.200-1.800z" fill="#fff"/><text x="196" y="38.500" font-size="11.500" font-weight="600" fill="#fff">${t.mini.pill}</text>
<text x="186" y="80" font-size="25" font-weight="700" fill="#fff">${t.mini.slop[0]}</text><text x="186" y="106" font-size="13" fill="#fff" fill-opacity=".85">${t.mini.slop[1]}</text>
${['10:00', '14:00', '16:00'].map((h, i) => `<g transform="translate(${24 + i * 112} 122)"><rect width="100" height="92" rx="16" fill="#fff" stroke="#e9e4fb"/><rect x="34" y="14" width="32" height="32" rx="10" fill="${['#ede9fe', '#fce7f3', '#dbeafe'][i]}"/><circle cx="50" cy="30" r="7" fill="none" stroke="${['#7c3aed', '#db2777', '#2563eb'][i]}" stroke-width="2"/><path d="M50 26v4l3 2" fill="none" stroke="${['#7c3aed', '#db2777', '#2563eb'][i]}" stroke-width="2"/><text x="50" y="71" font-size="15" font-weight="600" fill="#27213d">${h}</text></g>`).join('')}
<rect x="24" y="234" width="324" height="46" rx="23" fill="url(#g)"/><text x="186" y="262" font-size="15" font-weight="600" fill="#fff">${t.mini.slop[2]}</text></g>`;
const nadia = `<rect width="372" height="300" fill="#f4f4f0"/><rect x="236" width="136" height="300" fill="#e4002b"/><g font-family="'Helvetica Neue',Helvetica,Arial,sans-serif" font-weight="700" letter-spacing="-.5" fill="#111"><text x="18" y="29" font-size="12.500" letter-spacing="0">Nadia Kern</text><text font-size="28" letter-spacing="-1.200"><tspan x="17" y="68">${t.mini.nadia[0]}</tspan><tspan x="17" y="96">${t.mini.nadia[1]}</tspan></text>
<rect y="118" width="236" height="46" fill="#111"/><path d="M0 209.500h236M0 254.500h236" stroke="#111"/><rect x="118" y="118" width="46" height="182" fill="#c9ccd1"/>${[['10:00', 12], ['14:00', 12], ['09:00', 13], ['16:00', 13]].map(([h, d], i) => `<text y="${[153, 199, 244, 290][i]}" font-size="34" letter-spacing="-1.800"><tspan x="16"${i ? '' : ' fill="#fff"'}>${h}</tspan><tspan x="122">${d}</tspan></text>`).join('')}
<path d="M187 135h14v14h-14zM190 142l3 3 5.500-7" fill="none" stroke="#fff" stroke-width="1.800"/><path d="M187 180h14v14h-14zM187 225h14v14h-14zM187 270h14v14h-14z" fill="none" stroke="#111" stroke-width="1.500"/>
<g fill="#fff"><text x="250" y="60" font-size="45" letter-spacing="-3">10:00</text><text x="252" y="84" font-size="13" letter-spacing="0">${t.mini.day}</text><text x="250" y="222" font-size="30" letter-spacing="-1.500">£90</text></g><rect x="252" y="236" width="104" height="44" fill="#111"/><text x="264" y="263" font-size="14" letter-spacing="0" fill="#fff">${t.mini.book}</text></g>`;
const tolga = `<rect width="372" height="300" fill="#0e2a3b"/>${blob(64, 176, 58, '#143a4b')}${blob(64, 174, 40, '#1b4c5c')}${blob(64, 172, 24, '#2f6f7e')}${blob(176, 236, 48, '#143a4b')}${blob(176, 236, 30, '#1b4c5c')}
${['#1b4c5c', '#24606f', '#2f6f7e'].map((c, i) => `<path transform="translate(${i * 8 - 24})" d="M262 0c-22 40 20 66 4 112s-30 60-8 104 10 60 4 84h140V0z" fill="${c}"/>`).join('')}<path d="M262 0c-22 40 20 66 4 112s-30 60-8 104 10 60 4 84h110V0z" fill="#f2b632"/>
<path d="M64 172c18 50 58 80 112 64" fill="none" stroke="#eaf2ef" stroke-width="1.500" stroke-dasharray="5 5"/><circle cx="64" cy="172" r="7" fill="#f2b632"/><circle cx="64" cy="172" r="12" fill="none" stroke="#f2b632" stroke-width="4" stroke-dasharray="1.200 2.570"/><circle cx="176" cy="236" r="5" fill="#0e2a3b" stroke="#eaf2ef" stroke-width="2"/>
<g font-family="'Avenir Next',Avenir,'Segoe UI',sans-serif" font-size="12.500" font-weight="600" fill="#eaf2ef"><text x="20" y="29">Tolga Arin</text><text x="46" y="153" fill="#f2b632">10:00</text><text x="160" y="222">14:00</text></g>
<g font-family="'Iowan Old Style',Palatino,'Palatino Linotype',Georgia,serif" font-style="italic"><text font-size="34" fill="#eaf2ef"><tspan x="19" y="72">${t.mini.tolga[0]}</tspan><tspan x="19" y="106">${t.mini.tolga[1]}</tspan></text><text x="284" y="48" font-size="24" fill="#0e2a3b">${t.mini.tolga[2]}</text><text x="284" y="212" font-size="28" font-style="normal" fill="#0e2a3b">£90</text></g><rect x="278" y="236" width="82" height="42" rx="21" fill="#0e2a3b"/><text x="319" y="262" text-anchor="middle" font-family="'Avenir Next',Avenir,'Segoe UI',sans-serif" font-size="13.500" font-weight="600" fill="#eaf2ef">${t.mini.book}</text>`;
const pip = `<rect width="372" height="300" fill="#ff5fa2"/><rect y="196" width="372" height="104" fill="#1b0b2e"/><g class="pip" fill="#1b0b2e"><text x="17" y="33" font-size="17">PIP OKORO</text><text font-size="80"><tspan x="15" y="108">${t.mini.pip[0]}</tspan><tspan x="15" y="180">${t.mini.pip[1]}</tspan></text>
<polygon points="${burst(310, 64, 55, 18)}" fill="#ff6b1a" stroke="#1b0b2e" stroke-width="3" stroke-linejoin="round"/><text x="310" y="80" font-size="44" text-anchor="middle" transform="rotate(5 310 64)">£90</text>
<g transform="rotate(-4 100 236)"><path d="M38 214l12-10h100l12 10v66H38z" fill="#ffe14a" stroke="#1b0b2e" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="216" r="5" fill="#ff5fa2" stroke="#1b0b2e" stroke-width="3"/><text x="100" y="265" font-size="38" text-anchor="middle">10:00</text></g>
<rect x="236" y="234" width="120" height="46" fill="#00a86b"/><text x="296" y="266" font-size="24" text-anchor="middle">${t.mini.book.toLocaleUpperCase(lang)}</text></g>`;
const mini = `<div class="mini" aria-hidden="true">${[['s0', slop], ['s1', nadia], ['s2', tolga], ['s3', pip], ['s4', slop.replace(/<defs>.*?<\/defs>/, '')]].map(([c, body]) => `<svg class="s ${c}" viewBox="0 0 372 300">${body}</svg>`).join('')}<svg class="c" viewBox="0 0 24 24"><path d="M4 2.500v17l4.600-4.300 2.900 6.600 3.100-1.400-2.900-6.400h6.300z"/></svg><p>${[t.show.before, ...['Nadia', 'Tolga', 'Pip'].map(t.mini.now), t.show.before].map((c, i) => `<span class="n${i}">${c}</span>`).join('')}</p></div>`;

// The examples play one after another: the page before the skill, a line that uncovers the page after it, the next example.
// The order starts with the pages that changed most.
const order = ['rental', 'hotel', 'freight', 'language', 'gym', 'hiring', 'restaurant', 'banking', 'inventory', 'dental'].map(id => briefs.find(b => b.id === id));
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
<ul class="parts">${Object.entries(t.parts).map(([k, [name, note]]) => `<li class="rise"><div><h2>${name}</h2><p>${note}</p></div><ol class="steps${k === 'R' ? ' many' : ''}">${parts[k].map(s => `<li><span>${s.n}</span>${esc(s.name)}</li>`).join('')}</ol></li>`).join('')}</ul>`)}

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
writeFileSync(join(out, 'index.html'), page({ title: t.title, description: t.description, path: '', body: home }));
briefs.forEach((b, i) => writeFileSync(join(out, 'examples', b.id + '.html'), page({ title: t.exampleTitle(b.screen), description: t.exampleDescription(b.screen), path: `/examples/${b.id}`, body: example(b, i) })));
return [homePath, ...briefs.map(b => `${t.base}/examples/${b.id}`)];
};

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const f of ['style.css', 'app.js', 'count.js', 'icon.svg', 'fonts', 'media']) cpSync(join(root, 'site', f), join(dist, f), { recursive: true });
cpSync(join(root, 'skills/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.md'));
cpSync(join(root, 'tr/dont-slop-ui/SKILL.md'), join(dist, 'SKILL.tr.md'));
const paths = Object.keys(text).flatMap(site);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
console.log('dist ready');
