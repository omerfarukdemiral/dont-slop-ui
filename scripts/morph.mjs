// Renders the before page turning into the after page as one 60 fps video (desktop).
// Elements with the same text fly from their old place to the new one, the rest leaves or arrives.
// Usage: node scripts/morph.mjs [id ...]   env: PAGES=experiments/pages-rework OUT=site/media
import { chromium } from 'playwright';
import sharp from 'sharp';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = join(root, process.env.PAGES || 'experiments/pages-rework'), media = join(root, process.env.OUT || 'site/media');
const only = process.argv.slice(2);
const ids = JSON.parse(readFileSync(join(root, 'experiments/briefs.json'), 'utf8')).map(b => b.id).filter(id => !only.length || only.includes(id));
const W = 1440, H = 900, FPS = 60;
// Seconds. The site reads the same numbers to light up the captions: keep site/app.js in step.
const T = { mark: 1.2, leave: 2.6, move: 3.2, arrive: 4.0, done: 6.2, back: 9.4, end: 10 };

// Runs in each page: finds the visible pieces and where they are.
const collect = ({ W, H }) => {
  document.querySelectorAll('body *').forEach(e => { const s = getComputedStyle(e); if (s.overflow !== 'visible' && !e.matches('input,textarea,select,svg,svg *')) e.style.setProperty('overflow', 'visible', 'important'); });
  const clear = c => c === 'transparent' || /, 0\)$/.test(c) || /\/ 0\)$/.test(c);
  const leaves = [], surfaces = [];
  const seen = r => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const walk = e => {
    if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const text = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (text || e.matches('button,input,select,textarea,svg,img,canvas')) { if (seen(r)) leaves.push(e); return; }
    if (seen(r) && (!clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some(d => parseFloat(s['border' + d + 'Width']) && !clear(s['border' + d + 'Color'])))) surfaces.push(e);
    [...e.children].forEach(walk);
  };
  const body = getComputedStyle(document.body).backgroundColor, html = getComputedStyle(document.documentElement).backgroundColor;
  const ground = !clear(body) ? body : !clear(html) ? html : '#fff';
  [...document.body.children].forEach(walk);
  const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  const props = ['background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius', 'box-shadow', 'clip-path'];
  const out = {
    ground,
    leaves: leaves.map((e, i) => { e.dataset.leaf = i; return { box: box(e), size: parseFloat(getComputedStyle(e).fontSize), text: (e.innerText || e.value || e.getAttribute('aria-label') || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), kind: e.matches('button,a') ? 'action' : e.matches('input,select,textarea') ? 'field' : e.matches('svg,img,canvas') ? 'image' : 'text' }; }),
    surfaces: surfaces.map(e => { const s = getComputedStyle(e); return { box: box(e), css: props.map(p => `${p}:${s.getPropertyValue(p)}`).join(';') }; }),
  };
  // From here on the page only shows its leaves; surfaces are redrawn on the stage below them.
  surfaces.forEach(e => { e.style.setProperty('background', 'none', 'important'); e.style.setProperty('border-color', 'transparent', 'important'); e.style.setProperty('box-shadow', 'none', 'important'); });
  document.querySelectorAll('body *').forEach(e => e.style.setProperty('backdrop-filter', 'none', 'important'));
  document.documentElement.style.setProperty('background', 'transparent', 'important'); document.body.style.setProperty('background', 'transparent', 'important');
  const css = document.createElement('style'); css.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.append(css);
  return out;
};

const match = (a, b) => {
  const pairs = [], words = t => new Set(t.split(' ').filter(Boolean));
  a.forEach((x, i) => b.forEach((y, j) => {
    if (!x.text || !y.text) return;
    let score = x.text === y.text ? 2 : 0;
    if (!score) { const p = words(x.text), q = words(y.text), n = [...p].filter(w => q.has(w)).length; score = n / Math.max(p.size, q.size); if (score < 0.5) return; }
    const d = Math.hypot(x.box[0] - y.box[0], x.box[1] - y.box[1]);
    pairs.push([score + (x.kind === y.kind ? 0.2 : 0) - d / 6000, i, j]);
  }));
  const A = new Map(), B = new Map();
  for (const [, i, j] of pairs.sort((p, q) => q[0] - p[0])) if (!A.has(i) && !B.has(j)) { A.set(i, j); B.set(j, i); }
  return { A, B };
};

const stage = `<!doctype html><meta charset=utf8><style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#000}
.l,iframe,img.full{position:absolute;inset:0;width:${W}px;height:${H}px;border:0}.l{overflow:hidden}.l>div{position:absolute}.k{outline:2px solid #00a19b;outline-offset:3px;border-radius:2px;opacity:0}</style>
<div class=l id=ga></div><div class=l id=gb></div><div class=l id=sa></div><div class=l id=sb></div><iframe id=fa></iframe><iframe id=fb></iframe><div class=l id=marks></div><img class=full id=pa><img class=full id=pb>`;

const setup = ({ a, b, A, B, shots, T, H }) => {
  const $ = id => document.getElementById(id);
  const doc = f => $(f).contentDocument;
  $('pa').src = shots[0]; $('pb').src = shots[1];
  $('ga').style.background = a.ground; $('gb').style.background = b.ground;
  const div = (layer, s, cls) => { const d = document.createElement('div'); d.style.cssText = `${s.css || ''};left:${s.box[0]}px;top:${s.box[1]}px;width:${s.box[2]}px;height:${s.box[3]}px`; if (cls) d.className = cls; $(layer).append(d); return d; };
  const sa = a.surfaces.map(s => [div('sa', s), s]), sb = b.surfaces.map(s => [div('sb', s), s]);
  const la = a.leaves.map((l, i) => ({ ...l, e: doc('fa').querySelector(`[data-leaf="${i}"]`), to: A[i] === undefined ? null : b.leaves[A[i]].box, mate: b.leaves[A[i]] }));
  const lb = b.leaves.map((l, i) => ({ ...l, e: doc('fb').querySelector(`[data-leaf="${i}"]`), from: B[i] === undefined ? null : a.leaves[B[i]].box, mate: a.leaves[B[i]] }));
  for (const l of [...la, ...lb]) l.base = l.e.ownerDocument.defaultView.getComputedStyle(l.e).transform.replace('none', '');
  const marks = la.filter(l => !l.to).map(l => [div('marks', l, 'k'), l]);
  const clamp = x => Math.min(1, Math.max(0, x)), at = (t, from, dur) => clamp((t - from) / dur);
  const out = x => 1 - (1 - x) ** 4, io = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
  // Text scales by its font size, everything else by its height.
  const ratio = l => l.kind === 'text' && l.mate.kind === 'text' ? l.mate.size / l.size : l.mate.box[3] / l.box[3];
  const late = l => clamp(l.box[1] / H) * 0.55 + clamp(l.box[0] / 1440) * 0.15;
  const put = (l, x, y, sx, sy, o) => { l.e.style.setProperty('transform', `translate(${x}px,${y}px) scale(${sx},${sy}) ${l.base}`, 'important'); l.e.style.setProperty('opacity', o, 'important'); };
  for (const l of [...la, ...lb]) { l.e.style.setProperty('transform-origin', '0 0', 'important'); if (l.e.ownerDocument.defaultView.getComputedStyle(l.e).display === 'inline') l.e.style.setProperty('display', 'inline-block'); }
  window.set = t => {
    $('pa').style.opacity = t < T.mark ? 1 : t >= T.back ? io(at(t, T.back, T.end - T.back)) : 0;
    $('pb').style.opacity = t >= T.done - 0.25 ? at(t, T.done - 0.25, 0.25) : 0;
    $('gb').style.opacity = io(at(t, T.move, 0.9));
    // Lines and dots drawn with pseudo-elements belong to neither list: they fade with their page.
    $('fb').style.opacity = at(t, T.move + 0.35, 0.4); $('fa').style.opacity = 1 - at(t, T.move + 1.3, 0.4);
    marks.forEach(([d, l]) => { d.style.opacity = Math.min(at(t, T.mark + late(l) * 0.9, 0.2), 1 - at(t, T.leave + late(l), 0.25)); });
    sa.forEach(([d, s]) => { const p = io(at(t, T.leave + 0.3 + late(s) * 0.6, 0.7)); d.style.opacity = 1 - p; d.style.transform = `scale(${1 - p * 0.03})`; });
    sb.forEach(([d, s]) => { const p = out(at(t, T.move + 0.1 + late(s) * 0.8, 0.9)); d.style.opacity = Math.min(1, p * 1.6); d.style.clipPath = p < 1 ? `inset(0 ${(1 - p) * 100}% 0 0)` : s.css.match(/clip-path:(.*)$/)[1]; });
    la.forEach(l => {
      if (!l.to) { const p = io(at(t, T.leave + late(l), 0.45)); return put(l, 0, 14 * p, 1 - .04 * p, 1 - .04 * p, 1 - p); }
      const p = io(at(t, T.move + late(l) * 0.7, 1.1)), k = ratio(l), s = 1 + (k - 1) * p;
      put(l, (l.to[0] - l.box[0]) * p, (l.to[1] - l.box[1]) * p, s, s, 1 - at(p, 0.35, 0.3));
    });
    lb.forEach(l => {
      if (!l.from) { const p = out(at(t, T.arrive + late(l) * 1.4, 0.8)); return put(l, 0, 26 * (1 - p), 1, 1, p); }
      const p = io(at(t, T.move + late({ box: l.from }) * 0.7, 1.1)), k = ratio(l), s = k + (1 - k) * p;
      put(l, (l.from[0] - l.box[0]) * (1 - p), (l.from[1] - l.box[1]) * (1 - p), s, s, at(p, 0.35, 0.3));
    });
  };
};

const browser = await chromium.launch();
const make = async id => {
  const out = join(media, id); mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 4 / 3, reducedMotion: 'reduce' });
  const shots = [];
  for (const which of ['before', 'after']) { const p = await ctx.newPage(); await p.goto(pathToFileURL(join(pages, id, which + '.html')).href); await p.waitForTimeout(500); shots.push('data:image/png;base64,' + (await p.screenshot()).toString('base64')); await p.close(); }
  const p = await ctx.newPage(); await p.setContent(stage);
  const got = [];
  for (const [f, which] of [['fa', 'before'], ['fb', 'after']]) {
    await p.evaluate(([f, html]) => new Promise(r => { const e = document.getElementById(f); e.onload = r; e.srcdoc = html; }), [f, readFileSync(join(pages, id, which + '.html'), 'utf8')]);
    await p.waitForTimeout(500);
    got.push(await (await (await p.$('#' + f)).contentFrame()).evaluate(collect, { W, H }));
  }
  const { A, B } = match(got[0].leaves, got[1].leaves);
  await p.evaluate(setup, { a: got[0], b: got[1], A: Object.fromEntries(A), B: Object.fromEntries(B), shots, T, H });
  await p.waitForTimeout(200);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=1920:1200:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-threads', '3', '-movflags', '+faststart', join(out, 'morph.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  let last, key;
  for (let n = 0; n < T.end * FPS; n++) {
    const t = n / FPS, k = t < T.mark ? 'a' : t >= T.done && t < T.back ? 'b' : n;
    if (k !== key) { await p.evaluate(x => window.set(x), k === 'a' ? 0 : t); last = await p.screenshot({ type: 'jpeg', quality: 92 }); key = k; }
    if (!ff.stdin.write(last)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end(); await once(ff, 'close');
  await sharp(Buffer.from(shots[1].split(',')[1], 'base64')).webp({ quality: 82 }).toFile(join(out, 'morph.webp'));
  console.log(id, 'morph ok, matched', A.size, 'of', got[0].leaves.length, 'and', got[1].leaves.length);
  await ctx.close();
};
const queue = [...ids];
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await make(queue.shift()); }));
await browser.close();
