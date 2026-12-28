// Makes site media from the experiment pages: webp screenshots, mp4 wipes and the social card.
// Usage: node scripts/media.mjs [--tr] [id ...]
// --tr only renders the Turkish video, poster and card, from the screenshots that already exist.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = join(root, 'experiments/pages');
const TR = process.argv.includes('--tr'), ext = TR ? '.tr' : '';
const only = process.argv.slice(2).filter(a => a !== '--tr');
const tr = JSON.parse(readFileSync(join(root, 'site/tr.json'), 'utf8'));
const [BEFORE, AFTER] = TR ? ['Önce', 'Sonra'] : ['Before', 'After'];
const briefs = JSON.parse(readFileSync(join(root, 'experiments/briefs.json'), 'utf8')).filter(b => !only.length || only.includes(b.id));
const font = name => readFileSync(join(root, `site/fonts/plus-jakarta-sans-${name}-wght-normal.woff2`)).toString('base64');
const [latin, latinExt] = [font('latin'), font('latin-ext')];
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const FPS = 30, WIPE = 1.2, HOLD = 1.8, STEP = 1.9, BACK = 0.7;
const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

const stage = (b, img, changes) => `<!doctype html><meta charset=utf8><style>
@font-face{font-family:J;src:url(data:font/woff2;base64,${latin});font-weight:200 800}
@font-face{font-family:J;src:url(data:font/woff2;base64,${latinExt});font-weight:200 800;unicode-range:U+0100-02BA}
*{box-sizing:border-box;margin:0}body{width:1600px;height:900px;background:#000;color:#f2f2f2;font:500 26px/34px J;overflow:hidden;position:relative}
.s{position:absolute;top:0;height:764px;border-radius:12px;overflow:hidden;background:#fff}
.d{left:0;width:1223px}.m{left:1247px;width:353px}
.s img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}
.l{position:absolute;top:0;bottom:0;width:3px;background:#00a19b}
.c{position:absolute;left:0;right:0;top:790px;display:grid;grid-template-columns:220px 1fr auto;align-items:center}
b{font-weight:700}#t{color:#b5b5b5}#n{color:#b5b5b5;text-align:right}</style>
<div class="s d"><img src="${img.bd}"><img class=a src="${img.ad}"><i class=l></i></div>
<div class="s m"><img src="${img.bm}"><img class=a src="${img.am}"><i class=l></i></div>
<div class=c><b id=w></b><span id=t></span><span id=n>${TR ? tr.briefs[b.id].sector : b.sector}</span></div>
<script>const ch=${JSON.stringify(changes)};
window.set=(p,i,o)=>{document.querySelectorAll('.a').forEach(e=>e.style.clipPath='inset(0 '+(100-p*100)+'% 0 0)');
document.querySelectorAll('.l').forEach(e=>{e.style.left='calc('+p*100+'% - 1px)';e.style.opacity=p>0&&p<1?1:0});
w.textContent=p<.5?'${BEFORE}':'${AFTER}';t.textContent=i<0?'':ch[i];t.style.opacity=o}</script>`;

const sizesFile = join(root, 'site/media/sizes.json');
const sizes = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : {};
const browser = await chromium.launch();
const make = async b => {
  const dir = join(pages, b.id), out = join(root, 'site/media', b.id), tmp = join(root, '.tmp/frames', b.id);
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true }); mkdirSync(out, { recursive: true });
  const img = {};
  if (!TR) sizes[b.id] = {};
  for (const [k, which, w, h, mobile] of [['bd', 'before', 1440, 900, 0], ['ad', 'after', 1440, 900, 0], ['bm', 'before', 390, 843, 1], ['am', 'after', 390, 843, 1]]) {
    if (TR) { img[k] = 'data:image/webp;base64,' + readFileSync(join(out, `${which}-${mobile ? 'mobile' : 'desktop'}.webp`)).toString('base64'); continue; }
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: !!mobile, reducedMotion: 'reduce' });
    await p.goto('file://' + join(dir, which + '.html')); await p.waitForTimeout(400);
    const device = mobile ? 'mobile' : 'desktop';
    const top = join(tmp, k + '.png'), full = join(tmp, k + '-full.png');
    await p.screenshot({ path: top });
    // Full height viewport, so sticky bars land at the bottom and not mid page.
    await p.setViewportSize({ width: w, height: Math.max(h, await p.evaluate(() => document.documentElement.scrollHeight)) });
    await p.waitForTimeout(150); await p.screenshot({ path: full }); await p.close();
    await sharp(top).resize(mobile ? 780 : 2000).webp({ quality: 84 }).toFile(join(out, `${which}-${device}.webp`));
    await sharp(full).resize(mobile ? 780 : 1440).webp({ quality: 80 }).toFile(join(out, `${which}-${device}-full.webp`)).then(i => { sizes[b.id][`${which}-${device}`] = [i.width, i.height]; });
    img[k] = 'data:image/png;base64,' + readFileSync(top).toString('base64');
  }
  const changes = (TR ? tr.changes[b.id] : JSON.parse(readFileSync(join(dir, 'changes.json'), 'utf8')).map(c => c.change)).slice(0, 3);
  const p = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await p.setContent(stage(b, img, changes)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  // Static stretches are captured once and held, so only moving frames cost time.
  const list = []; let n = 0;
  const frame = async (p1, i, o, dur) => { const f = join(tmp, `f${String(n++).padStart(4, '0')}.jpg`); await p.evaluate(a => window.set(...a), [p1, i, o]); await p.screenshot({ path: f, type: 'jpeg', quality: 95 }); list.push(`file '${f}'\nduration ${dur}`); };
  await frame(0, -1, 0, HOLD); await p.screenshot({ path: join(tmp, 'poster.png') });
  for (let i = 1; i < WIPE * FPS; i++) await frame(ease(i / (WIPE * FPS)), -1, 0, 1 / FPS);
  for (let c = 0; c < changes.length; c++) {
    for (let i = 1; i <= 6; i++) await frame(1, c, i / 6, 1 / FPS);
    await frame(1, c, 1, STEP);
    for (let i = 5; i >= 0; i--) await frame(1, c, i / 6, 1 / FPS);
  }
  for (let i = 1; i <= BACK * FPS; i++) await frame(1 - ease(i / (BACK * FPS)), -1, 0, 1 / FPS);
  await p.evaluate(() => window.set(.5, -1, 0)); await p.screenshot({ path: join(tmp, 'half.png') });
  await p.close();
  const txt = join(tmp, 'list.txt'); writeFileSync(txt, list.join('\n') + `\nfile '${join(tmp, `f${String(n - 1).padStart(4, '0')}.jpg`)}'\n`);
  ff('-f', 'concat', '-safe', '0', '-i', txt, '-vf', `fps=${FPS},scale=1600:900:out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-threads', '3', '-movflags', '+faststart', join(out, `wipe${ext}.mp4`));
  await sharp(join(tmp, 'half.png')).webp({ quality: 84 }).toFile(join(out, `poster${ext}.webp`));
  if (b.id === 'restaurant') await sharp(join(tmp, 'half.png')).extract({ left: 0, top: 0, width: 1600, height: 840 }).resize(1200, 630).png().toFile(join(root, `site/media/og${ext}.png`));
  console.log(b.id, 'media ok', n, 'frames');
};
const queue = [...briefs];
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await make(queue.shift()); }));
await browser.close();
if (!TR) writeFileSync(sizesFile, JSON.stringify(sizes));
