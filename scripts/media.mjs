// Makes the still images of the site: webp screenshots, the identity set and the social cards.
// The films are made by scripts/morph.mjs. Usage: node scripts/media.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { text } from '../site/text.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = join(root, 'experiments/pages-rework'), media = join(root, 'site/media');
const ids = JSON.parse(readFileSync(join(root, 'experiments/briefs.json'), 'utf8')).map(b => b.id);
const heroId = JSON.parse(readFileSync(join(root, 'site/findings.json'), 'utf8')).hero;
const browser = await chromium.launch();
const sizes = {};
const open = async (file, w, h, mobile) => {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(file).href); await p.waitForTimeout(500); return p;
};
const jobs = ids.flatMap(id => ['before', 'after'].flatMap(which => [false, true].map(mobile => async () => {
  const out = join(media, id); mkdirSync(out, { recursive: true });
  const [w, h] = mobile ? [390, 844] : [1440, 900], device = mobile ? 'mobile' : 'desktop';
  const p = await open(join(pages, id, which + '.html'), w, h, mobile);
  if (!mobile && which === 'before') await sharp(await p.screenshot()).resize(1920).webp({ quality: 82 }).toFile(join(out, 'before-desktop.webp'));
  // Full height viewport, so sticky bars land at the bottom and not mid page.
  await p.setViewportSize({ width: w, height: Math.min(8000, Math.max(h, await p.evaluate(() => document.documentElement.scrollHeight))) });
  await p.waitForTimeout(200);
  const i = await sharp(await p.screenshot({ fullPage: true })).resize(mobile ? 780 : 1440).webp({ quality: 80 }).toFile(join(out, `${which}-${device}-full.webp`));
  (sizes[id] ??= {})[`${which}-${device}`] = [i.width, i.height];
  await p.close();
})));
mkdirSync(join(media, 'identity'), { recursive: true });
for (const name of ['none-1', 'none-2', 'none-3', 'nadia', 'tolga', 'pip']) jobs.push(async () => {
  const file = join(root, 'experiments/pages-identity', name + '.html');
  if (!existsSync(file)) return console.log('missing', name);
  const p = await open(file, 1440, 900, false);
  await sharp(await p.screenshot()).resize(1600).webp({ quality: 82 }).toFile(join(media, 'identity', name + '.webp')); await p.close();
});
const font = n => readFileSync(join(root, `site/fonts/plus-jakarta-sans-${n}-wght-normal.woff2`)).toString('base64');
const run = async () => { while (jobs.length) await jobs.shift()(); };
await Promise.all([run(), run(), run(), run()]);
const shot = join(pages, heroId, 'after.html'), hp = await open(shot, 1440, 900, false), img = (await hp.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
for (const t of Object.values(text)) {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<!doctype html><meta charset=utf8><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font('latin')});font-weight:200 800}@font-face{font-family:J;src:url(data:font/woff2;base64,${font('latin-ext')});font-weight:200 800;unicode-range:U+0100-02BA}
*{margin:0}body{width:1200px;height:630px;background:#000;color:#f2f2f2;font:800 150px/.92 J;letter-spacing:-.05em;overflow:hidden;position:relative}
h1{font:inherit;position:absolute;left:56px;top:44px;z-index:1}span{display:block;white-space:nowrap}.l{margin-left:.5em;color:#000;-webkit-text-stroke:3px #f2f2f2;paint-order:stroke fill}
img{position:absolute;left:604px;top:270px;width:760px;border-radius:6px}p{position:absolute;left:62px;bottom:52px;font:600 28px/1.3 J;letter-spacing:0;color:#b5b5b5}</style>
<img src="data:image/jpeg;base64,${img}"><h1><span>${t.name[0]}</span><span class=l>${t.name[1]}</span></h1><p>dont-slop-ui</p>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
  await p.screenshot({ path: join(media, t.og) }); await p.close();
}
await browser.close();
writeFileSync(join(media, 'sizes.json'), JSON.stringify(Object.fromEntries(ids.map(id => [id, sizes[id]]))));
console.log('stills ready');
