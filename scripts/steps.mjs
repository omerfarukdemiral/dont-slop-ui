// Renders the opening film: the banking page is fixed one step at a time (desktop, 60 fps).
// Both ends are the real pages. The captions are in site/text.mjs, the times in site/steps.json.
// Usage: node scripts/steps.mjs            whole film to site/media/banking/steps.mp4
//        node scripts/steps.mjs 4.2 7 ...  stills at these seconds to .tmp/step-<t>.jpg
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collect, match } from './pieces.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'experiments/pages-rework/banking'), out = join(root, 'site/media/banking'), tmp = join(root, '.tmp');
const stills = process.argv.slice(2).map(Number);
const W = 1440, H = 900, FPS = 60, WORKERS = 4;

// Seconds. Every step: the pointer walks to a part (walk), the part is outlined and the site shows a tooltip,
// the pointer clicks (act) and the part changes, the page rests.
const T = { first: 1, step: 5, walk: 0.7, act: 2.8, rest: 4.85, hold: 3.4, back: 0.8 };
// Where the pointer stops, in px of the 1440 x 900 page, and the side its tooltip opens to.
const WALK = [[690, 150, 'right'], [262, 372, 'right'], [424, 124, 'right'], [640, 44, 'right'], [204, 352, 'right'], [1130, 716, 'left'], [900, 806, 'left up']];
const COUNT = 7, done = T.first + COUNT * T.step, end = done + T.hold + T.back;

// What happens to each piece. The first selector that matches wins; numbers are steps.
// Old page: leave = fades out, move = goes to the place of its counterpart, swap = the counterpart takes over.
const OLD = [
  ['.top, .top *', { move: 4, swap: 4 }],
  ['.pot', { leave: 2 }], ['.tx', { move: 3, swap: 7 }],
  ['.card, .io > div', { leave: 1 }],
  ['.actions *, .invoice *, .desc', { leave: 2 }],
  ['.pots *', { move: 2, swap: 6 }],
  ['.hero *, .head span, .note', { move: 3, swap: 3 }],
  ['.txns *', { move: 3, swap: 7 }],
];
// New page: the step in which the piece arrives.
const NEW = [
  ['.top, .top *', 4], ['.band', 4], ['.panel, .panel *', 2], ['.rule *', 5], ['.account *', 3], ['.pots, .pots *', 6], ['.tx, .tx *', 7],
];
// Outlined before each step. b: = measured on the new page.
const MARK = ['.card, .io > div', '.actions .btn, .invoice .btn', '.balance', '.top', 'b:.total .fig', 'b:.pots', 'b:.row.has-action'];

// Pieces only pair up inside the same part of the page.
const ZONES = [['.top', '.top'], ['.hero', '.account'], ['.pots', '.pots'], ['.txns', '.tx']];
// Pieces become separate layers in the film. These keep the look of the page when that happens.
const FIX = `.today-tag{width:40px!important}.money span{z-index:1}${Array.from({ length: 18 }, (_, i) => `.day[style*="grid-column: ${i + 1};"]{z-index:${19 - i}}`).join('')}`;

const stage = `<!doctype html><meta charset=utf8><style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#000}
.l,iframe,img{position:absolute;inset:0;width:${W}px;height:${H}px;border:0}.l{overflow:hidden}.l>div{position:absolute}.k{outline:3px solid #00a19b;outline-offset:6px;border-radius:2px;opacity:0}</style>
<div class=l id=ga></div><div class=l id=gb></div><div class=l id=sa></div><div class=l id=sb></div><iframe id=fa></iframe><iframe id=fb></iframe><div class=l id=marks></div><img id=pa><img id=pb>`;

const setup = ({ a, b, A, B, shots, T, done, OLD, NEW, MARK, H }) => {
  const $ = id => document.getElementById(id), doc = f => $(f).contentDocument;
  $('pa').src = shots[0]; $('pb').src = shots[1];
  $('ga').style.background = a.ground; $('gb').style.background = b.ground;
  const rule = (list, e) => (list.find(([s]) => e.matches(s)) || [])[1];
  const div = (layer, box, css) => { const d = document.createElement('div'); d.style.cssText = `${css || ''};left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; $(layer).append(d); return d; };
  const clamp = x => Math.min(1, Math.max(0, x)), at = (t, from, dur) => clamp((t - from) / dur), mix = (x, y, p) => x + (y - x) * p;
  const quint = x => 1 - (1 - x) ** 5, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const start = n => T.first + (n - 1) * T.step + T.act;
  const late = box => clamp(box[1] / H) * 0.3 + clamp(box[0] / 1440) * 0.1;

  const old = a.leaves.map((l, i) => { const e = doc('fa').querySelector(`[data-leaf="${i}"]`); return { ...l, e, r: rule(OLD, e), right: e.matches('.amtv, .amt'), mate: A[i] === undefined ? null : b.leaves[A[i]] }; });
  // A badge has no counterpart of its own: it travels with the amount below it.
  old.filter(l => l.e.matches('.badge')).forEach(l => { const m = old.find(o => o.e === l.e.parentElement.querySelector('.amtv')); if (m && m.mate) l.mate = { ...l, box: [m.mate.box[0] + m.mate.box[2] - l.box[2], m.mate.box[1] + m.mate.box[3] / 2 - m.box[3] / 2 + l.box[1] - m.box[1], l.box[2], l.box[3]] }; });
  const fresh = b.leaves.map((l, i) => { const e = doc('fb').querySelector(`[data-leaf="${i}"]`), m = B[i] === undefined ? null : old[B[i]]; return { ...l, e, n: rule(NEW, e), mate: m && m.r.move === m.r.swap ? m : null }; });
  const win = e => e.ownerDocument.defaultView;
  for (const l of [...old, ...fresh]) {
    const s = win(l.e).getComputedStyle(l.e); l.base = s.transform.replace('none', '');
    if (s.display === 'inline') l.e.style.display = 'inline-block';
    l.e.style.setProperty('transform-origin', '0 0', 'important');
  }
  const rows = [...doc('fb').querySelectorAll('.row')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  let row = 0;
  const oldS = a.surfaces.map((s, i) => { const e = doc('fa').querySelector(`[data-surface="${i}"]`); return { ...s, d: div('sa', s.box, s.css), r: rule(OLD, e), to: e.matches('.tx') ? rows[row++] : null }; });
  const newS = b.surfaces.map((s, i) => { const e = doc('fb').querySelector(`[data-surface="${i}"]`); return { ...s, d: div('sb', s.box, s.css), n: rule(NEW, e), band: e.matches('.band'), still: e.matches('.row') }; });
  const marks = MARK.map(m => { const f = m.startsWith('b:') ? 'fb' : 'fa'; return [...doc(f).querySelectorAll(m.replace('b:', ''))].map(e => { const r = e.getBoundingClientRect(), x = Math.max(12, r.left), y = Math.max(12, r.top); const d = div('marks', [x, y, Math.min(1428, r.right) - x, Math.min(H - 12, r.bottom) - y]); d.className = 'k'; return d; }); });

  // The balance block arrives before its navy ground does, so it starts in dark ink.
  const ink = fresh.filter(l => l.e.matches('.account *') && l.n === 3).map(l => ({ e: l.e, y: l.box[1] + l.box[3] / 2, to: win(l.e).getComputedStyle(l.e).color.match(/\d+/g).map(Number), from: l.e.matches('.in .fig') ? [7, 97, 74] : l.e.matches('.fig') ? [11, 37, 64] : [70, 88, 106] }));
  const band = newS.find(s => s.band);
  const ratio = (l, m) => l.kind === 'text' && m.kind === 'text' ? m.size / l.size : m.box[3] / l.box[3];
  // Vertical middles travel together, so two versions of one line stay on top of each other.
  const lift = (own, other, p, s) => mix(own[1] + own[3] / 2, other[1] + other[3] / 2, p) - own[3] * s / 2 - own[1];
  const put = (l, x, y, sx, sy, o) => { l.e.style.setProperty('transform', `translate(${x}px,${y}px) scale(${sx},${sy}) ${l.base}`, 'important'); l.e.style.setProperty('opacity', o, 'important'); };
  const column = l => parseInt(win(l.e).getComputedStyle(l.e.closest('.stack,.day,.today-tag,.due-tag') || l.e).gridColumnStart) || 1;

  window.set = t => {
    $('pa').style.opacity = t < T.first ? 1 : io(at(t, done + T.hold, T.back));
    $('pb').style.opacity = at(t, done - 0.3, 0.25);
    $('gb').style.opacity = io(at(t, start(1), 0.8));
    marks.forEach((list, i) => list.forEach((d, j) => { const s = start(i + 1) - T.act + T.walk - 0.1 + Math.min(j * 0.05, 0.25); d.style.opacity = Math.min(at(t, s, 0.18), 1 - at(t, start(i + 1) - 0.02, 0.2)); }));
    oldS.forEach(s => {
      const { leave, move, swap } = s.r;
      if (leave) { const p = io(at(t, start(leave) + late(s.box), 0.7)); s.d.style.opacity = 1 - p; return; }
      if (s.to) { const p = io(at(t, start(move) + 0.1, 1)); s.box.forEach((v, i) => { s.d.style[['left', 'top', 'width', 'height'][i]] = mix(v, s.to[i], p) + 'px'; }); }
      s.d.style.opacity = 1 - at(t, start(swap) + 0.5, 0.4);
    });
    newS.forEach(s => {
      const p = (s.band ? io : quint)(at(t, start(s.n) + (s.band ? 0 : late(s.box) * 0.8 + (s.n === 2 ? 0.4 : 0.15)), s.band ? 1.1 : 0.8));
      if (s.still) s.d.style.opacity = at(t, start(s.n) + 0.4, 0.4);
      else if (s.band) s.d.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`;
      else { s.d.style.opacity = p; s.d.style.transform = p < 1 ? `translateY(${24 * (1 - p)}px)` : 'none'; }
    });
    old.forEach(l => {
      const { leave, move, swap } = l.r, go = leave || (!l.mate && move);
      if (go) { const p = io(at(t, start(go) + late(l.box), 0.45)); return put(l, 0, -10 * p, 1, 1, 1 - p); }
      const p = io(at(t, start(move) + late(l.box) * 0.6, 1.1)), s = move === swap ? mix(1, ratio(l, l.mate), p) : 1;
      const dx = l.right ? l.mate.box[0] + l.mate.box[2] - l.box[0] - l.box[2] : l.mate.box[0] - l.box[0];
      put(l, dx * p, lift(l.box, l.mate.box, p, s), s, s, 1 - (move === swap ? at(p, 0.44, 0.12) : at(t, start(swap) + 0.2 + late(l.box), 0.3)));
    });
    fresh.forEach(l => {
      const s0 = start(l.n);
      if (l.mate) { const p = io(at(t, s0 + late(l.mate.box) * 0.6, 1.1)), k = mix(ratio(l, l.mate), 1, p); return put(l, (l.mate.box[0] - l.box[0]) * (1 - p), lift(l.box, l.mate.box, 1 - p, k), k, k, at(p, 0.44, 0.12)); }
      if (l.n === 5) { // the ruler unfolds day by day, then the bars grow out of it
        const c = column(l), p = quint(at(t, s0 + c * 0.035, 0.5));
        if (l.e.matches('.day')) return put(l, -18 * (1 - p), 0, 1, 1, p);
        const q = quint(at(t, s0 + 0.45 + c * 0.035, 0.6));
        if (l.e.matches('.bar')) { const up = l.e.closest('.up'); return put(l, 0, up ? l.box[3] * (1 - q) : 0, 1, Math.max(q, 0.001), q ? 1 : 0); }
        return put(l, 0, 0, 1, 1, q);
      }
      if (l.e.matches('.board')) { const p = io(at(t, s0 + 0.25 + late(l.box) * 0.5, 0.9)); l.e.style.clipPath = p < 1 ? `inset(0 ${(1 - p) * 100}% 0 0)` : 'none'; return put(l, 0, 0, 1, 1, p ? 1 : 0); }
      const paired = l.n > 5 && B[l.e.dataset.leaf] !== undefined;
      const p = quint(at(t, s0 + (paired ? 0.2 + late(l.box) : (l.n === 2 ? 0.55 : 0.3) + late(l.box) * 1.6), paired ? 0.3 : 0.7));
      put(l, 0, paired ? 0 : 18 * (1 - p), 1, 1, p);
    });
    // Dark text turns light as the navy edge passes it.
    const edge = band.box[1] + band.box[3] * io(at(t, start(4), 1.1));
    ink.forEach(({ e, from, to, y }) => { const p = clamp((edge - y) / 24 + 0.5); e.style.setProperty('color', `rgb(${from.map((v, i) => Math.round(mix(v, to[i], p))).join(',')})`, 'important'); });
  };
};

const browser = await chromium.launch();
const open = async () => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 4 / 3, reducedMotion: 'reduce' });
  const shots = [], got = [];
  for (const which of ['before', 'after']) { const p = await ctx.newPage(); await p.goto(pathToFileURL(join(dir, which + '.html')).href); await p.waitForTimeout(400); shots.push('data:image/png;base64,' + (await p.screenshot()).toString('base64')); await p.close(); }
  const p = await ctx.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.setContent(stage);
  for (const [f, which] of [['fa', 'before'], ['fb', 'after']]) {
    await p.evaluate(([f, html]) => new Promise(r => { const e = document.getElementById(f); e.onload = r; e.srcdoc = html; }), [f, readFileSync(join(dir, which + '.html'), 'utf8').replace('</head>', `<style>${f === 'fb' ? FIX : ''}</style></head>`)]);
    await p.waitForTimeout(400);
    got.push(await (await (await p.$('#' + f)).contentFrame()).evaluate(collect, { W, H: H + 300, whole: '.day, .bar, .board' }));
  }
  const zone = (f, i) => p.evaluate(([f, sel]) => [...document.getElementById(f).contentDocument.querySelectorAll('[data-leaf]')].filter(e => e.closest(sel)).map(e => +e.dataset.leaf), [f, i]);
  const A = new Map(), B = new Map();
  for (const [x, y] of ZONES) {
    const i = await zone('fa', x), j = await zone('fb', y);
    for (const [m, n] of match(i.map(k => got[0].leaves[k]), j.map(k => got[1].leaves[k])).A) { A.set(i[m], j[n]); B.set(j[n], i[m]); }
  }
  await p.evaluate(setup, { a: got[0], b: got[1], A: Object.fromEntries(A), B: Object.fromEntries(B), shots, T, done, OLD, NEW, MARK, H });
  await p.waitForTimeout(150);
  return p;
};
mkdirSync(tmp, { recursive: true });
if (stills.length) {
  const p = await open();
  for (const t of stills) { await p.evaluate(x => window.set(x), t); await p.screenshot({ type: 'jpeg', quality: 85, path: join(tmp, `step-${t}.jpg`) }); }
} else {
  const total = Math.round(end * FPS), size = Math.ceil(total / WORKERS), files = [];
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const p = await open(), file = join(tmp, `part-${w}.mkv`); files[w] = file;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c', 'copy', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    let last, key;
    for (let n = w * size; n < Math.min(total, (w + 1) * size); n++) {
      const t = n / FPS, s = t - T.first, k = s < 0 ? 'a' : t >= done && t < done + T.hold ? 'b' : t < done && (s % T.step > T.rest || (s % T.step > 1.1 && s % T.step < T.act - 0.05)) && t < done - 0.35 ? 'r' + Math.floor(s / T.step) + (s % T.step > T.rest) : n;
      if (k !== key) { await p.evaluate(x => window.set(x), t); last = await p.screenshot({ type: 'jpeg', quality: 93 }); key = k; }
      if (!ff.stdin.write(last)) await once(ff.stdin, 'drain');
    }
    ff.stdin.end(); await once(ff, 'close');
  }));
  writeFileSync(join(tmp, 'parts.txt'), files.map(f => `file '${f}'\n`).join(''));
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'parts.txt'), '-vf', 'scale=1920:1200:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-g', '60', '-movflags', '+faststart', join(out, 'steps.mp4')], { stdio: 'inherit' });
  await once(ff, 'close'); files.forEach(f => rmSync(f)); rmSync(join(tmp, 'parts.txt'));
  writeFileSync(join(root, 'site/steps.json'), JSON.stringify({ hero: 'banking', starts: Array.from({ length: COUNT }, (_, i) => +(T.first + i * T.step).toFixed(2)), done, end, walk: T.walk, act: T.act, points: WALK.map(([x, y, side]) => [+(x / W * 100).toFixed(2), +(y / H * 100).toFixed(2), side]) }) + '\n');
  console.log('steps.mp4 ready', end.toFixed(1) + 's');
}
await browser.close();
