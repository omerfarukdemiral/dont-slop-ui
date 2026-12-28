// Screenshots pages. Usage: node experiments/shoot.mjs before|after [id ...]
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = join(dirname(fileURLToPath(import.meta.url)), process.env.OUT || 'pages');
const [which, ...ids] = process.argv.slice(2);
const list = ids.length ? ids : readdirSync(here).filter(d => !d.startsWith('.'));
const browser = await chromium.launch();
await Promise.all(list.map(async id => {
  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: name === 'mobile', hasTouch: name === 'mobile' });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + join(here, id, which + '.html'));
    await page.waitForTimeout(500);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const prefix = which === 'after' ? '' : which + '-';
    await page.screenshot({ path: join(here, id, `${prefix}${name}.png`), fullPage: true });
    if (over > 0 || errors.length) console.log(id, which, name, 'overflow', over, errors.join('; '));
    await page.close();
  }
}));
await browser.close();
