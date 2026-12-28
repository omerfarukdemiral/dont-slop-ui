document.documentElement.classList.add('js');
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
const now = document.querySelector('.now');
if (calm) videos.forEach(v => { v.controls = !v.closest('a') && !now; });
if (calm && now) now.dataset.seen = '';
else {
  // Cards rest on the finished page, so they start from that moment. Videos play only while visible.
  const seen = new IntersectionObserver(list => list.forEach(({ target, isIntersecting, intersectionRatio }) => {
    const ready = target.closest('.film') ? .6 : .35;
    if (!isIntersecting || intersectionRatio < ready) return target.pause();
    if (target.dataset.start && !target.currentTime) target.currentTime = +target.dataset.start;
    if (now && target.closest('.film')) now.dataset.seen = '';
    if (!target.dataset.hold) target.play().catch(() => {});
  }), { threshold: [0, 0.35, 0.6] });
  videos.forEach(v => seen.observe(v));
}

const film = document.querySelector('.film video'), steps = [...document.querySelectorAll('.film li')];
if (film && now) {
  // Caption bar of the opening film: says which rule is at work, jumps to a step, pauses.
  const jumps = [...now.querySelectorAll('ol button')], toggle = now.querySelector('.toggle'), [rule, line, reason] = now.querySelectorAll('p > *');
  const pointer = document.querySelector('.pointer'), tip = pointer.querySelector('.tip'), points = JSON.parse(pointer.dataset.points), walk = +pointer.dataset.walk, act = +pointer.dataset.act;
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const starts = jumps.map(b => +b.dataset.t), done = +now.dataset.done;
  let shown;
  const show = () => {
    const t = film.currentTime, i = t >= done ? starts.length : starts.findLastIndex(s => t >= s);
    jumps.forEach((b, n) => b.style.setProperty('--p', Math.min(1, Math.max(0, (t - starts[n]) / ((starts[n + 1] ?? done) - starts[n])))));
    // The pointer walks from block to block, says what is wrong, then clicks and the block changes.
    const s = t - (starts[i] ?? 0), from = points[i - 1] || [50, 62], to = points[i] || (i < 0 ? from : points.at(-1)), p = i < 0 ? 1 : ease(Math.min(1, s / walk));
    pointer.style.left = from[0] + (to[0] - from[0]) * p + '%'; pointer.style.top = from[1] + (to[1] - from[1]) * p + '%';
    pointer.toggleAttribute('data-off', i >= starts.length);
    pointer.toggleAttribute('data-tip', !!jumps[i] && s > walk - .1 && s < act + .15);
    pointer.toggleAttribute('data-click', !!jumps[i] && s > act - .12 && s < act + .1);
    if (i !== shown) {
      if (jumps[i]) { tip.textContent = jumps[i].dataset.why; pointer.dataset.side = points[i][2]; }
      reason.textContent = jumps[i] ? jumps[i].dataset.why : '';
      shown = i; const on = jumps[i];
      rule.textContent = on ? on.dataset.rule : ''; line.textContent = on ? on.dataset.text : i < 0 ? now.dataset.before : now.dataset.after;
      jumps.forEach(b => b.toggleAttribute('aria-current', b === on));
      if (!calm) line.parentElement.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }
    if (!film.paused) requestAnimationFrame(show);
  };
  const label = () => { now.toggleAttribute('data-playing', !film.paused); toggle.setAttribute('aria-label', film.paused ? toggle.dataset.play : toggle.dataset.pause); };
  const play = () => { delete film.dataset.hold; film.play().catch(() => {}); };
  toggle.addEventListener('click', () => { if (film.paused) play(); else { film.dataset.hold = 1; film.pause(); } });
  jumps.forEach(b => b.addEventListener('click', () => { film.currentTime = +b.dataset.t + walk; play(); }));
  film.addEventListener('play', () => { label(); show(); }); film.addEventListener('pause', label); film.addEventListener('seeked', show); label(); show();
} else if (film) {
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
