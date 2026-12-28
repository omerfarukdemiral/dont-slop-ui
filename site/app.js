for (const box of document.querySelectorAll('.term')) {
  const tabs = [...box.querySelectorAll('[role=tab]')], panels = [...box.querySelectorAll('.panel')], said = box.querySelector('.said');
  const pick = (n, focus) => { tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; }); if (focus) tabs[n].focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
  });
  for (const button of box.querySelectorAll('.copy')) button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code span');
    try { await navigator.clipboard.writeText(code.textContent); button.dataset.done = ''; said.textContent = said.dataset.copied; }
    catch { getSelection().selectAllChildren(code); said.textContent = said.dataset.failed; }
    setTimeout(() => { delete button.dataset.done; said.textContent = ''; }, 1800);
  });
}

// Seconds from scripts/morph.mjs: before is still, marks, elements move, after is still.
const STEPS = [0, 1.2, 2.6, 6.2, 9.4];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const videos = document.querySelectorAll('video');
if (calm) videos.forEach(v => { v.controls = !v.closest('a'); });
else {
  // Cards rest on the finished page, so they start from that moment. Videos play only while visible.
  const seen = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return target.pause();
    if (target.dataset.start && !target.currentTime) target.currentTime = +target.dataset.start;
    target.play().catch(() => {});
  }), { threshold: 0.35 });
  videos.forEach(v => seen.observe(v));
}

const film = document.querySelector('.film video'), steps = [...document.querySelectorAll('.film li')];
if (film) {
  const show = () => {
    const t = film.currentTime;
    steps.forEach((li, i) => {
      const p = Math.min(1, Math.max(0, (t - STEPS[i]) / (STEPS[i + 1] - STEPS[i])));
      li.style.setProperty('--p', t > STEPS[4] ? 0 : p);
      li.toggleAttribute('data-on', t >= STEPS[i] && (t < STEPS[i + 1] || (i === 3 && t >= STEPS[4])));
    });
    if (!film.paused) requestAnimationFrame(show);
  };
  film.addEventListener('play', show); film.addEventListener('seeked', show); show();
}

// The clicked card grows into the video of its own page.
for (const a of document.querySelectorAll('.examples a')) a.addEventListener('click', () => { a.querySelector('.shot').style.viewTransitionName = 'film'; });
addEventListener('pageshow', () => document.querySelectorAll('.examples .shot').forEach(e => { e.style.viewTransitionName = ''; }));

// Marks the section you are in.
const links = new Map([...document.querySelectorAll('.nav a[href*="#"]')].map(a => [a.hash.slice(1), a]));
const spy = new IntersectionObserver(list => list.forEach(e => links.get(e.target.id)?.toggleAttribute('aria-current', e.isIntersecting)), { rootMargin: '-45% 0px -54% 0px' });
links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
