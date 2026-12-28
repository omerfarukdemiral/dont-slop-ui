// Counts what the rules talk about, on the rendered page at 1440 px. Writes results.json.
// Usage: node experiments/measure.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const briefs = JSON.parse(readFileSync(join(here, 'briefs.json'), 'utf8'));
const facts = JSON.parse(readFileSync(join(here, 'facts.json'), 'utf8'));

const count = () => {
  const seen = [...document.querySelectorAll('body *')].filter(e => {
    if (e.closest('script,style,noscript,option')) return false;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0' && e.checkVisibility();
  });
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
  const text = seen.filter(e => own(e));
  const all = text.map(own).join(' ');
  const clear = c => c === 'transparent' || /, 0\)$/.test(c);
  const chroma = c => { const m = c.match(/[\d.]+/g).map(Number); return Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)); };
  const css = e => getComputedStyle(e);
  return {
    words: all.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length,
    fontSizes: new Set(text.map(e => Math.round(parseFloat(css(e).fontSize) * 2) / 2)).size,
    eyebrows: text.filter(e => { const s = css(e); return own(e).length > 2 && s.textTransform === 'uppercase' && parseFloat(s.letterSpacing) > 0.3 && parseFloat(s.fontSize) <= 14; }).length,
    pills: seen.filter(e => { const s = css(e), r = e.getBoundingClientRect(); return !e.closest('button,a,input,label,select') && e.innerText?.trim() && !e.children.length && !clear(s.backgroundColor) && r.height <= 34 && r.width < 260 && parseFloat(s.borderTopLeftRadius) >= 4; }).length,
    boxes: seen.filter(e => { const s = css(e), r = e.getBoundingClientRect(); return !e.matches('button,a,input,select,textarea,label,svg *') && r.height > 40 && r.width > 80 && ['Top', 'Right', 'Bottom', 'Left'].every(d => parseFloat(s['border' + d + 'Width']) > 0 && !clear(s['border' + d + 'Color'])); }).length,
    stripes: seen.filter(e => { const s = css(e); return parseFloat(s.borderLeftWidth) >= 2 && !parseFloat(s.borderRightWidth) && !clear(s.borderLeftColor) && chroma(s.borderLeftColor) > 40; }).length,
    gradients: seen.filter(e => css(e).backgroundImage.includes('gradient')).length,
    emoji: (all.match(/\p{Emoji_Presentation}/gu) || []).length,
    oddCharacters: (all.match(/[\u2010-\u2027\u2190-\u21ff\u00a7\u00b6\u00b7\u2726\u2728]/gu) || []).length,
    height: document.documentElement.scrollHeight,
  };
};

// UX counts, taken on the phone width: text below WCAG AA contrast, touch targets under 44 px, fields without a label.
const ux = () => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  let lowContrast = 0;
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg,script,style,noscript,option,[disabled],[aria-disabled=true]') || !vis(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const stack = []; let skip = false;
    for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); const under = getComputedStyle(p, '::before'); if (s.backgroundImage !== 'none' || (under.content !== 'none' && (under.position === 'absolute' || under.zIndex !== 'auto') && rgba(under.backgroundColor)[3])) { skip = true; break; } const c = rgba(s.backgroundColor); stack.push(c); if (c[3] === 1) break; }
    if (skip) continue;
    const bg = stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]), s = getComputedStyle(e), fg = over(rgba(s.color), bg);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    if ((a + .05) / (b + .05) < (large ? 3 : 4.5)) lowContrast++;
  }
  const target = e => { const l = e.matches('input') && (e.closest('label') || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`))); const h = Math.max(e.getBoundingClientRect().height, l && /radio|checkbox/.test(e.type) ? l.getBoundingClientRect().height : 0); return h; };
  const controls = [...document.querySelectorAll('button,select,textarea,input:not([type=hidden]),a[href],summary')].filter(e => vis(e) && !(e.matches('a') && getComputedStyle(e).display === 'inline'));
  return {
    lowContrast, controls: controls.length,
    smallTargets: controls.filter(e => target(e) < 43.5).length,
    noLabel: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => vis(e) && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).length,
  };
};

const browser = await chromium.launch();
const out = {};
for (const [arm, dir] of [['haiku', 'pages'], ['opus', 'pages-opus'], ['rework', 'pages-rework'], ['plain', 'pages-plain']]) {
  out[arm] = {};
  await Promise.all(briefs.map(async ({ id }) => {
    out[arm][id] = {};
    for (const which of ['before', 'after']) {
      const file = join(here, dir, id, which + '.html');
      if (!existsSync(file)) { console.log('missing', arm, id, which); continue; }
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await page.goto('file://' + file); await page.waitForTimeout(400);
      const m = await page.evaluate(count);
      const source = (readFileSync(file, 'utf8') + ' ' + await page.evaluate(() => document.body.innerText)).replace(/\s+|&nbsp;/g, ' ');
      m.factsMissing = facts[id].filter(f => !new RegExp(f, 'i').test(source));
      m.facts = facts[id].length - m.factsMissing.length; m.factsTotal = facts[id].length;
      await page.close();
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      await phone.goto('file://' + file); await phone.waitForTimeout(400);
      Object.assign(m, await phone.evaluate(ux)); await phone.close();
      out[arm][id][which] = m;
    }
  }));
}
await browser.close();
writeFileSync(join(here, 'results.json'), JSON.stringify(out, null, 1));
for (const arm of Object.keys(out)) {
  const sum = w => Object.values(out[arm]).reduce((a, r) => { for (const [k, v] of Object.entries(r[w] || {})) if (typeof v === 'number') a[k] = (a[k] || 0) + v; return a; }, {});
  console.log(arm); console.table({ before: sum('before'), after: sum('after') });
  for (const [id, r] of Object.entries(out[arm])) for (const w of ['before', 'after']) if (r[w]?.factsMissing.length) console.log(' ', id, w, 'missing', r[w].factsMissing);
}
