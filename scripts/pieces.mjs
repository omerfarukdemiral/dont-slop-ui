// Shared by the films: finds the visible pieces of a page and pairs them between two pages.

// Runs in each page: finds the visible pieces and where they are.
export const collect = ({ W, H, whole }) => {
  document.querySelectorAll('body *').forEach(e => { const s = getComputedStyle(e); if (s.overflow !== 'visible' && !e.matches('input,textarea,select,svg,svg *')) e.style.setProperty('overflow', 'visible', 'important'); });
  const clear = c => c === 'transparent' || /, 0\)$/.test(c) || /\/ 0\)$/.test(c);
  const leaves = [], surfaces = [];
  const seen = r => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const walk = e => {
    if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (whole && e.matches(whole)) { if (seen(r)) leaves.push(e); return; }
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
    surfaces: surfaces.map((e, i) => { e.dataset.surface = i; const s = getComputedStyle(e); return { box: box(e), css: props.map(p => `${p}:${s.getPropertyValue(p)}`).join(';') }; }),
  };
  // From here on the page only shows its leaves; surfaces are redrawn on the stage below them.
  surfaces.forEach(e => { e.style.setProperty('background', 'none', 'important'); e.style.setProperty('border-color', 'transparent', 'important'); e.style.setProperty('box-shadow', 'none', 'important'); });
  document.querySelectorAll('body *').forEach(e => e.style.setProperty('backdrop-filter', 'none', 'important'));
  document.documentElement.style.setProperty('background', 'transparent', 'important'); document.body.style.setProperty('background', 'transparent', 'important');
  const css = document.createElement('style'); css.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.append(css);
  return out;
};

export const match = (a, b) => {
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
