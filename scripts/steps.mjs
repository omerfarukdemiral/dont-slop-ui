// Renders the opening film: the restaurant page is fixed one step at a time (desktop, 60 fps).
// Both ends are the real pages. The captions are in site/text.mjs, the times in site/steps.json.
// Usage: node scripts/steps.mjs            whole film to site/media/restaurant/steps.mp4
//        node scripts/steps.mjs 4.2 7 ...  stills at these seconds to .tmp/step-<t>.jpg
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collect } from './pieces.mjs';
const HERO = 'restaurant';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'experiments/pages-rework', HERO), out = join(root, 'site/media', HERO), tmp = join(root, '.tmp');
const stills = process.argv.slice(2).map(Number);
const W = 1440, H = 900, FPS = 60, WORKERS = 4;

// Seconds. Every step: the pointer walks to a part (walk), the part is outlined and the site shows a tooltip,
// the pointer clicks (act) and the part changes, the page rests.
const T = { first: 1, step: 5, walk: 0.7, act: 2.8, rest: 4.85, hold: 3.4, back: 0.8 };
// Where the pointer stops, in px of the 1440 x 900 page, and the side its tooltip opens to.
const WALK = [[1360, 58, 'left'], [470, 400, 'right'], [1180, 330, 'left'], [1100, 74, 'left'], [250, 196, 'right'], [722, 318, 'right']];
const COUNT = 6, done = T.first + COUNT * T.step, end = done + T.hold + T.back;

// 1 the top gets its colour, 2 the boxes of the list go, 3 the squares become tables, 4 the counters go,
// 5 the late party gets the largest type, 6 one filled button stays.
const stage = `<!doctype html><meta charset=utf8><style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#000}
.l,iframe,img{position:absolute;inset:0;width:${W}px;height:${H}px;border:0}.l{overflow:hidden;isolation:isolate}.l>div{position:absolute}.k{outline:3px solid #00a19b;outline-offset:6px;border-radius:2px;opacity:0}</style>
<div class=l id=ga></div><div class=l id=gb></div><div class=l id=band></div><div class=l id=sa></div><div class=l id=sb></div><div class=l id=room></div><iframe id=fa></iframe><iframe id=fb></iframe><div class=l id=marks></div><img id=pa><img id=pb>`;

const setup = ({ a, b, shots, T, done, H }) => {
  const $ = id => document.getElementById(id), A = $('fa').contentDocument, B = $('fb').contentDocument;
  $('pa').src = shots[0]; $('pb').src = shots[1];
  $('ga').style.background = a.ground; $('gb').style.background = b.ground;
  const div = (layer, box, css) => { const d = document.createElement('div'); d.style.cssText = `${css || ''};left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; $(layer).append(d); return d; };
  const clamp = x => Math.min(1, Math.max(0, x)), at = (t, from, dur) => clamp((t - from) / dur), mix = (x, y, p) => x + (y - x) * p;
  const quint = x => 1 - (1 - x) ** 5, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const start = n => T.first + (n - 1) * T.step + T.act;
  const late = box => clamp(box[1] / H) * 0.35;
  const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const blend = (x, y, p) => `rgba(${x.map((v, i) => mix(v, y[i], p)).join(',')})`;
  const css = e => e.ownerDocument.defaultView.getComputedStyle(e);
  const all = (root, q) => [...root.querySelectorAll(q)], text = e => e.textContent.trim();

  const load = (doc, page) => new Map(page.leaves.map((l, i) => { const e = doc.querySelector(`[data-leaf="${i}"]`); return [e, { ...l, e, x: 0, y: 0 }]; }));
  const old = load(A, a), fresh = load(B, b), O = e => old.get(e), N = e => fresh.get(e);
  const surface = (doc, page, e) => page.surfaces[e.dataset.surface];
  for (const l of [...old.values(), ...fresh.values()]) {
    const s = css(l.e); l.base = s.transform.replace('none', ''); l.color = rgb(s.color); l.fill = rgb(s.backgroundColor);
    if (s.display === 'inline') l.e.style.display = 'inline-block';
    l.e.style.setProperty('transform-origin', '0 0', 'important');
  }

  // One plan per piece. Without a plan a piece fades with step 2 (old page) or arrives with it (new page).
  const out = (e, n) => { if (O(e)) O(e).out = n; };
  const into = (e, n, wait = 0) => { if (N(e)) Object.assign(N(e), { n, wait }); };
  const pair = (x, y, n) => { const o = O(x), f = N(y); if (!o || !f) return; o.mate = f; o.n = n; f.mate = o; f.n = n; };
  const q = (root, s) => root.querySelector(s);

  // Header and counters
  all(A, '.stats *, .top *').forEach(e => out(e, 4)); all(B, '.bar *, #seatsFree').forEach(e => into(e, 4, 0.35));
  pair(q(A, '.brand h1'), q(B, '.bar h1'), 4); pair(q(A, '.brand p'), q(B, '.day span'), 4); pair(q(A, '.top .btn'), q(B, '.walkin'), 4);
  const stat = i => all(A, '.stat')[i];
  pair(q(stat(5), 'b'), q(B, '#seatsFree'), 4);
  const add = O(q(A, '.top .btn')), added = N(q(B, '.walkin')); all(A, '.brand *').forEach(e => { if (O(e)) Object.assign(O(e), { tint: [255, 255, 255, 1], all: true }); });

  // Bookings. The late party first gets an ordinary row (step 2), then the largest type (step 5).
  const rowOf = new Map(all(B, '.row').map(e => [text(q(e, '.name')), e]));
  const due = q(B, '#next'); all(due, '*').forEach(e => into(e, 5, 0.3));
  for (const bk of all(A, '.bk')) {
    const row = rowOf.get(text(q(bk, '.name b')));
    const get = s => q(bk, s), btn = all(bk, '.btn');
    if (!row) {
      const shift = (e, x, y) => { if (O(e)) Object.assign(O(e), { x: x - O(e).box[0], y: y - O(e).box[1] }); };
      all(bk, '*').forEach(e => out(e, 5)); out(get('.meta'), 2);
      shift(get('.time b'), 32, 176); shift(get('.time span'), 32, 204); shift(get('.name b'), 144, 178); shift(get('.party'), 144 + O(get('.party')).box[0] - O(get('.name b')).box[0], 178); shift(btn[0], 667, 174); shift(btn[1], 747, 174);
      const h = q(A, '.group.late h3'); out(h, 5); shift(h, 32, 140);
      pair(get('.name b'), q(due, 'h2'), 5); pair(get('.party'), all(due, '.facts span')[1], 5); pair(get('.time b'), all(due, '.facts span')[0], 5); pair(get('.time span'), q(due, '.when'), 5); pair(btn[0], q(due, '.btn.main'), 5); pair(btn[1], q(due, '.btn.quiet'), 5);
      continue;
    }
    [['.time b', '.time b'], ['.time span', '.time span'], ['.name b', '.name'], ['.party', '.facts span'], ['.note', '.note'], ['.meta', '.facts span + span']].forEach(([x, y]) => { const m = get(x), n = q(row, y); if (m && n) pair(m, n, 2); });
    const to = all(row, '.btn'); btn.forEach((e, i) => to[i] && pair(e, to[i], 2));
  }
  pair(q(A, '.group.upcoming h3'), all(B, '.group>h2')[0], 2); pair(q(A, '.group.seated h3'), all(B, '.group>h2')[1], 2);

  // The floor: one box per table travels from the square to the drawn table, its chairs slide out from under it.
  const band = div('band', [0, 0, 1440, 113], surface(B, b, q(B, '.band')).css);
  out(q(A, '.legend'), 3); all(A, 'aside .panel-h *').forEach(e => out(e, 3));
  // The last row leaves first, so the tables do not cross.
  const lag = i => (2 - (i >> 2)) * 0.2 + (i % 4) * 0.04;
  const sets = all(B, '.tables li');
  const tables = all(A, '.tbl').map((e, i) => {
    const t = q(sets[i], '.top'), s1 = css(t), x = surface(A, a, e), y = surface(B, b, t);
    const read = (page, k) => (page.css.split(';').find(v => v.startsWith(k + ':')) || '').slice(k.length + 1);
    const edge = p => rgb((read(p, 'border-top').match(/rgba?\([^)]*\)/) || ['rgba(0,0,0,0)'])[0]);
    const names = [['.tno', '.top span'], ['.tname', '.top b'], ['.tsub', '.top b ~ span']];
    names.forEach(([m, n]) => { pair(q(e, m), q(sets[i], n), 3); const o = O(q(e, m)); o.lag = lag(i); o.tint = rgb(s1.color); o.tintAt = 3; o.all = true; });
    const chairs = all(sets[i], '.chairs i').map(c => { const s = surface(B, b, c); return { d: div('room', s.box, `${s.css};z-index:1`), up: s.box[1] < y.box[1] }; });
    const d = div('room', x.box, 'border:2px solid;z-index:2');
    return { d, chairs, from: x.box, to: y.box, r: [parseFloat(read(x, 'border-radius')) || 0, i < 3 ? y.box[2] / 2 : 8], bg: [rgb(read(x, 'background-color')), rgb(read(y, 'background-color'))], line: [edge(x), edge(y)], dashed: [x, y].map(k => /dashed/.test(read(k, 'border-top'))), i };
  });

  // Every other box
  const skip = e => e.matches('.tbl, .tables .top, .chairs i, .band');
  const oldS = all(A, '[data-surface]').filter(e => !skip(e)).map(e => { const s = surface(A, a, e), stat = e.matches('.stat'), aside = e.matches('aside'); return { box: s.box, d: div('sa', s.box, s.css), n: stat ? 4 : aside ? 3 : 2, aside }; });
  const newS = all(B, '[data-surface]').filter(e => !skip(e)).map(e => { const s = surface(B, b, e); return { box: s.box, d: div('sb', s.box, s.css), n: e.matches('.floor') ? 3 : 2 }; });

  // Seat buttons keep their old fill until step 6.
  const soft = all(B, '.row .btn.soft').map(N).filter(Boolean), strong = O(q(A, '.bk .btn.primary'));

  const outline = box => { const x = Math.max(12, box[0]), y = Math.max(12, box[1]); const d = div('marks', [x, y, Math.min(1428, box[0] + box[2]) - x, Math.min(H - 12, box[1] + box[3]) - y]); d.className = 'k'; return d; };
  const boxes = (doc, s) => all(doc, s).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }).filter(r => r[1] < H - 40);
  const marks = [boxes(A, '.top'), boxes(A, '.bk'), boxes(A, '.tbl'), boxes(A, '.stat'), [[32, 166, 843, 64]], boxes(B, '.row .btn.soft')].map(l => l.map(outline));

  const ratio = (l, m) => l.kind === 'text' && m.kind === 'text' ? m.size / l.size : m.box[3] / l.box[3];
  const put = (l, x, y, s, o) => { l.e.style.setProperty('transform', `translate(${x}px,${y}px) scale(${s}) ${l.base}`, 'important'); l.e.style.setProperty('opacity', o, 'important'); };

  window.set = t => {
    $('pa').style.opacity = t < T.first ? 1 : io(at(t, done + T.hold, T.back));
    $('pb').style.opacity = at(t, done - 0.3, 0.25);
    $('gb').style.opacity = io(at(t, start(2), 0.8));
    marks.forEach((list, i) => list.forEach((d, j) => { const s = start(i + 1) - T.act + T.walk - 0.1 + Math.min(j * 0.05, 0.3); d.style.opacity = Math.min(at(t, s, 0.18), 1 - at(t, start(i + 1) - 0.02, 0.2)); }));

    // The colour floods the old header, shrinks with it when the counters go and opens up for the late party.
    const f = io(at(t, start(1), 1)), thin = io(at(t, start(4) + 0.2, 0.9)), tall = io(at(t, start(5), 0.9));
    Object.assign(band.style, { height: mix(mix(113, 64, thin), 220, tall) + 'px', clipPath: f < 1 ? `circle(${f * 1500}px at 1360px 56px)` : 'none', opacity: f ? 1 : 0 });

    oldS.forEach(s => { const p = io(at(t, start(s.n) + (s.aside ? 0 : late(s.box)), 0.6)); s.d.style.opacity = 1 - p; });
    newS.forEach(s => { s.d.style.opacity = at(t, s.n === 3 ? start(3) : start(2) + 0.6 + late(s.box), 0.4); });

    tables.forEach(m => {
      const c = io(at(t, start(3) + lag(m.i), 0.6)), p = io(at(t, start(3) + lag(m.i), 0.9));
      ['left', 'top', 'width', 'height'].forEach((k, i) => { m.d.style[k] = mix(m.from[i], m.to[i], p) + 'px'; });
      Object.assign(m.d.style, { borderRadius: mix(m.r[0], m.r[1], p) + 'px', backgroundColor: blend(m.bg[0], m.bg[1], c), borderColor: blend(m.line[0], m.line[1], c), borderStyle: m.dashed[c < 0.5 ? 0 : 1] ? 'dashed' : 'solid' });
      m.chairs.forEach((h, j) => { const k = quint(at(t, start(3) + 0.85 + lag(m.i) + j * 0.03, 0.45)); h.d.style.opacity = k ? 1 : 0; h.d.style.transform = `translateY(${(h.up ? 1 : -1) * 22 * (1 - k)}px)`; });
    });

    old.forEach(l => {
      const go = l.x || l.y ? io(at(t, start(2) + late(l.box) * 0.6, 1.1)) : 0, dx = l.x * go, dy = l.y * go;
      if (l.tint) l.e.style.setProperty('color', blend(l.color, l.tint, io(at(t, l.tintAt ? start(l.tintAt) + (l.lag || 0) : start(1) + 0.35, 0.5))), 'important');
      if (l.tint && l.all) l.e.querySelectorAll('*').forEach(e => e.style.setProperty('color', 'inherit', 'important'));
      if (!l.mate) { const p = io(at(t, start(l.out || 2) + (l.out === 3 ? 0 : late(l.box)), 0.4)); return put(l, dx, dy - 10 * p, 1, 1 - p); }
      const p = travel(t, l), s = mix(1, ratio(l, l.mate), p), m = l.mate.box;
      put(l, mix(dx, m[0] - l.box[0], p), mix(dy, m[1] + m[3] / 2 - l.box[1] - l.box[3] / 2, p) + l.box[3] * (1 - s) / 2, s, 1 - at(p, 0.42, 0.14));
    });
    fresh.forEach(l => {
      if (l.mate) {
        const o = l.mate, p = travel(t, o), s = mix(ratio(l, o), 1, p), bx = o.box;
        return put(l, (bx[0] + o.x - l.box[0]) * (1 - p), (bx[1] + o.y + bx[3] / 2 - l.box[1] - l.box[3] / 2) * (1 - p) + l.box[3] * (1 - s) / 2, s, at(p, 0.42, 0.14));
      }
      const p = quint(at(t, start(l.n || 2) + (l.wait || 0.6) + late(l.box), 0.6)); put(l, 0, 14 * (1 - p), 1, p);
    });
    const plus = io(at(t, start(1) + 0.1, 0.5)); add.e.style.setProperty('background-color', blend(add.fill, added.fill, plus), 'important'); add.e.style.setProperty('color', blend(add.color, added.color, plus), 'important');
    soft.forEach((l, i) => { const p = io(at(t, start(6) + i * 0.07, 0.5)); l.e.style.setProperty('background-color', blend(strong.fill, l.fill, p), 'important'); l.e.style.setProperty('color', blend([255, 255, 255, 1], l.color, p), 'important'); });
  };
  const travel = (t, l) => io(at(t, start(l.n) + (l.lag ?? late(l.box) * 0.6), l.n === 3 ? 0.9 : 1.1));
};

// The old page cuts long names in its squares with an ellipsis and mixes name and party size in one line.
const prepare = () => {
  document.querySelectorAll('.tbl div').forEach(e => { let s = e.textContent; if (e.children.length || e.scrollWidth <= e.clientWidth) return; while (s && e.scrollWidth > e.clientWidth) { s = s.slice(0, -1); e.textContent = s.trim() + '\u2026'; } });
  document.querySelectorAll('.bk .name').forEach(e => { const b = document.createElement('b'); b.style.font = 'inherit'; b.textContent = e.firstChild.textContent.trim(); e.replaceChild(b, e.firstChild); b.after(' '); });
};

const browser = await chromium.launch();
const open = async () => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 4 / 3, reducedMotion: 'reduce' });
  const shots = [], got = [];
  for (const which of ['before', 'after']) { const p = await ctx.newPage(); await p.goto(pathToFileURL(join(dir, which + '.html')).href); await p.waitForTimeout(400); shots.push('data:image/png;base64,' + (await p.screenshot()).toString('base64')); await p.close(); }
  const p = await ctx.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.setContent(stage);
  for (const [f, which] of [['fa', 'before'], ['fb', 'after']]) {
    await p.evaluate(([f, html]) => new Promise(r => { const e = document.getElementById(f); e.onload = r; e.srcdoc = html; }), [f, readFileSync(join(dir, which + '.html'), 'utf8')]);
    await p.waitForTimeout(400);
    const page = await (await p.$('#' + f)).contentFrame(); await page.evaluate(prepare);
    got.push(await page.evaluate(collect, { W, H: H + 700 }));
  }
  await p.evaluate(setup, { a: got[0], b: got[1], shots, T, done, H });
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
  writeFileSync(join(root, 'site/steps.json'), JSON.stringify({ hero: HERO, starts: Array.from({ length: COUNT }, (_, i) => +(T.first + i * T.step).toFixed(2)), done, end, walk: T.walk, act: T.act, points: WALK.map(([x, y, side]) => [+(x / W * 100).toFixed(2), +(y / H * 100).toFixed(2), side]) }) + '\n');
  console.log('steps.mp4 ready', end.toFixed(1) + 's');
}
await browser.close();
