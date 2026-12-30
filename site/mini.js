// The small drawing next to the title. A template screen slides in, a drop of the owner's colour lands on it,
// everything that belongs to nobody falls off, and the six pieces that do the work take the owner's shape.
// frame(ms) is pure: the build draws the still picture with it, the page draws the motion with it.
const W = 372, H = 300;
export const LAP = 7000;
const HIT = 2050, X = 186, Y = 168;

// The six pieces, always in this order: three choices, title, line under it, button. [cx, cy, w, h, corner, turn, fill]
const TEMPLATE = [
  [74, 170, 100, 92, 16, 0, '#ffffff'], [186, 170, 100, 92, 16, 0, '#ffffff'], [298, 170, 100, 92, 16, 0, '#ffffff'],
  [186, 68, 184, 20, 10, 0, '#ffffff'], [186, 92, 124, 8, 4, 0, '#e9d7ff'], [186, 256, 324, 44, 22, 0, '#a845cc'],
];
const OWNERS = [
  { ground: '#e4391f', drop: '#e4391f', pieces: [
    [66, 128, 34, 34, 0, -24, '#f4ead7'], [138, 88, 62, 62, 0, -24, '#f4ead7'], [262, 48, 122, 122, 0, -24, '#f4ead7'],
    [170, 160, 470, 40, 0, -24, '#17120f'], [150, 204, 470, 8, 0, -24, '#17120f'], [276, 254, 144, 44, 0, 0, '#17120f']],
  detail: p => `<circle cx="262" cy="48" r="${(34 * p).toFixed(1)}" fill="#e4391f"/><circle cx="70" cy="262" r="58" fill="none" stroke="#f4ead7" stroke-width="16" stroke-dasharray="${(365 * p).toFixed(1)} 400" transform="rotate(-114 70 262)"/>` },
  { ground: '#17224f', drop: '#17224f', pieces: [
    [70, 268, 92, 200, 46, 0, '#6f86e0'], [186, 230, 92, 260, 46, 0, '#f5bd45'], [302, 280, 92, 200, 46, 0, '#f3e3cc'],
    [76, 38, 104, 28, 14, 0, '#f3e3cc'], [54, 66, 60, 10, 5, 0, '#ef7b54'], [186, 264, 372, 72, 0, 0, '#ef7b54']],
  detail: p => `<circle cx="302" cy="${(150 - 86 * p).toFixed(1)}" r="${(34 * Math.min(1, p * 2)).toFixed(1)}" fill="#f5bd45"/>`, under: true,
  over: p => [[70, 16], [186, 62], [302, 6]].map(([x, tall]) => `<path d="M${x - 22} 228v-${(tall * p).toFixed(1)}a22 ${(22 * p).toFixed(1)} 0 0 1 44 0v${(tall * p).toFixed(1)}z" fill="#17224f"/>`).join('') },
  { ground: '#00a19b', drop: '#00a19b', pieces: [
    [50, 160, 52, 52, 26, 0, '#007a75'], [256, 116, 184, 184, 92, 0, '#ffffff'], [114, 160, 52, 52, 26, 0, '#007a75'],
    [87, 38, 126, 28, 0, 0, '#ffffff'], [64, 68, 80, 8, 0, 0, '#000000'], [186, 254, 324, 44, 0, 0, '#000000']],
  detail: (p, ms) => { const a = (-90 + 120 * p + ms * .012) * Math.PI / 180, r = 93; return `<path d="M256 116V23A${r} ${r} 0 ${a > Math.PI / 2 ? 1 : 0} 1 ${(256 + r * Math.cos(a)).toFixed(1)} ${(116 + r * Math.sin(a)).toFixed(1)}z" fill="#000" opacity="${p > 0 ? 1 : 0}"/><circle cx="256" cy="116" r="${(13 * p).toFixed(1)}" fill="#00a19b"/>`; } },
];

const star = 'M0-9l2.300 6.700L9 0 2.300 2.300 0 9l-2.300-6.700L-9 0l6.700-2.300z';
const box = (w, h, r, fill, more = '') => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${more}/>`;
// What the template adds to every screen. [cx, cy, drawing, twinkles]
const JUNK = [
  [186, 34, box(112, 24, 12, '#ffffff', ' fill-opacity=".26"')], [150, 34, `<path d="${star}" transform="scale(.7)" fill="#fff"/>`, 1], [194, 34, box(60, 6, 3, '#ffffff')],
  ...[['#ede4ff', '#8b5cf6'], ['#ffe3f1', '#ec4fa4'], ['#dfeaff', '#4f7df5']].flatMap(([soft, hard], i) => { const x = 74 + i * 112; return [
    [x, 150, box(34, 34, 11, soft)], [x, 150, `<path d="${star}" fill="${hard}"/>`, 1], [x, 184, box(60, 7, 3.5, '#cfc8e2')], [x, 199, box(40, 6, 3, '#e6e1f1')]]; }),
  [334, 124, `<circle r="11" fill="#ff3b6b" stroke="#fff" stroke-width="3"/>`], [324, 40, `<path d="${star}" transform="scale(1.500)" fill="#ffffff"/>`, 1], [48, 92, `<path d="${star}" fill="#ffd9f0"/>`, 1],
  [262, 256, `<path d="${star}" transform="scale(.9)" fill="#ffffff"/>`, 1],
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, p) => a + (b - a) * p;
const smooth = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
const out = p => 1 - (1 - p) ** 3;
const spring = s => s <= 0 ? 0 : 1 - Math.exp(-7.2 * s) * (Math.cos(9 * s) + .8 * Math.sin(9 * s));
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, p) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], p)))})`; };
const n = x => x.toFixed(2);
const piece = ([x, y, w, h, r, turn, fill], more = '') => `<rect x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" rx="${n(clamp(r, 0, Math.min(w, h) / 2))}" fill="${fill}"${turn ? ` transform="rotate(${n(turn)} ${n(x)} ${n(y)})"` : ''}${more}/>`;

const scene = (owner, ms) => {
  const s = (ms - HIT) / 1000; // seconds since the drop landed
  let svg = '';
  if (s < .7) svg += `<rect width="${W}" height="${H}" rx="24" fill="#f6f3ff"/><path d="M0 134V24A24 24 0 0 1 24 0h324a24 24 0 0 1 24 24v110z" fill="url(#sg)"/>`;
  if (s >= 0) svg += s > .6 ? `<rect width="${W}" height="${H}" fill="${owner.ground}"/>` : `<circle cx="${X}" cy="${Y}" r="${n(mix(13, 262, smooth(clamp(s / .6 + .12))))}" fill="${owner.ground}"/>`;
  const shown = out(clamp((s - .75) / .7));
  if (owner.under && shown) svg += owner.detail(shown, ms);
  TEMPLATE.forEach((from, i) => {
    const to = owner.pieces[i], late = s - .1 - i * .055, p = spring(late), q = clamp(late / .22);
    // The landing pushes every piece away from the drop before it finds its place.
    const push = s > 0 ? Math.sin(clamp(s / .3) * Math.PI) * 9 : 0, d = Math.hypot(from[0] - X, from[1] - Y) || 1;
    const now = [0, 1, 2, 3, 4, 5].map(k => mix(from[k], to[k], p)); now.push(blend(from[6], to[6], q));
    now[0] += (from[0] - X) / d * push; now[1] += (from[1] - Y) / d * push;
    svg += piece(now, i < 3 && q < 1 ? ` stroke="#ddd2f7" stroke-opacity="${n(1 - q)}"` : '');
    if (i === 5 && q < 1) svg += piece([...now.slice(0, 6), 'url(#sg)'], ` opacity="${n(1 - q)}"`);
  });
  if (!owner.under && shown) svg += owner.detail(shown, ms - HIT);
  if (owner.over && shown) svg += owner.over(shown);
  if (s < 1.6) JUNK.forEach(([x, y, drawing, twinkles], i) => {
    const f = Math.max(0, s - .02 - Math.hypot(x - X, y - Y) * .0009), side = (x - X) / 150 + ((i * 37) % 10 - 4.5) / 14;
    const dy = -(170 + (i * 53) % 110) * f + 620 * f * f, turn = side * 260 * f;
    if (y + dy < H + 30) svg += `<g transform="translate(${n(x + side * 120 * f)} ${n(y + dy)}) rotate(${n(turn)}) scale(${n(twinkles && !f ? 1 + .16 * Math.sin(ms / 190 + i) : 1)})">${drawing}</g>`;
  });
  const fall = (ms - 1500) / (HIT - 1500);
  if (fall > 0 && fall < 1) { const long = 1 + fall * .5; svg += `<ellipse cx="${X}" cy="${n(mix(-24, Y, fall * fall))}" rx="${n(13 / Math.sqrt(long))}" ry="${n(13 * long)}" fill="${owner.drop}" stroke="#fff" stroke-width="3"/>`; }
  return svg;
};

export const frame = t => {
  const lap = Math.floor(t / LAP), ms = t - lap * LAP, slide = smooth(clamp(ms / 800)) * H;
  const last = OWNERS[(lap + OWNERS.length - 1) % OWNERS.length], next = OWNERS[lap % OWNERS.length];
  return (slide < H ? `<g transform="translate(0 ${n(slide)})">${scene(last, LAP + ms)}</g>` : '') + (slide > 0 ? `<g transform="translate(0 ${n(slide - H)})">${scene(next, ms)}</g>` : '');
};
// Which of the two captions is true at this moment.
export const done = t => { const ms = t % LAP; return ms < 400 || ms > HIT + 350; };

const mini = typeof document === 'undefined' ? null : document.querySelector('.mini');
if (mini && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const art = mini.querySelector('.art');
  let t = -1700, before, seen = false, held = false, asked = 0;
  const step = at => {
    asked = 0;
    if (!seen || held) return;
    t += Math.min(50, at - (before ?? at)); before = at;
    if (t > 0) { art.innerHTML = frame(t); mini.toggleAttribute('data-before', !done(t)); }
    asked = requestAnimationFrame(step);
  };
  const go = () => { before = undefined; asked ||= requestAnimationFrame(step); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(mini);
  const toggle = mini.querySelector('.toggle');
  toggle.addEventListener('click', () => { held = !held; mini.toggleAttribute('data-held', held); toggle.setAttribute('aria-label', held ? toggle.dataset.play : toggle.dataset.pause); go(); });
}
