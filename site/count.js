/* Visit counter, sends to the counter of ofd.works. Runs only on dont-slop-ui.ofd.works, so local copies send nothing.
   Sent: page, where the visit came from, time the tab was open, scroll depth, and whether an install line, the prompt, a skill file or GitHub was opened. No cookies.
   ?sayma=0 leaves this browser out, ?sayma=1 counts it again. */
(() => {
  const keep = (store, k, v) => { try { return v === undefined ? store().getItem(k) : v === null ? store().removeItem(k) : store().setItem(k, v); } catch { return null; } };
  const local = () => localStorage, session = () => sessionStorage;
  const query = new URLSearchParams(location.search), choice = query.get('sayma');
  if (choice === '0') keep(local, 'sayma', '0'); else if (choice === '1') keep(local, 'sayma', null);
  if (location.hostname !== 'dont-slop-ui.ofd.works' || keep(local, 'sayma') === '0') return;

  const p = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const send = o => { try { navigator.sendBeacon('https://ofd.works/v', new Blob([JSON.stringify({ p, ...o })], { type: 'text/plain' })); } catch { /* not counted */ } };
  const first = !keep(session, 'count'); keep(session, 'count', '1');
  send({ t: 'v', n: first ? 1 : 0, r: first ? document.referrer : '', u: first ? query.get('utm_source') ?? '' : '' });

  // Each event counts once per visit.
  const sent = new Set((keep(session, 'events') || '').split('|').filter(Boolean));
  const event = name => { if (sent.has(name)) return; sent.add(name); keep(session, 'events', [...sent].join('|')); send({ t: 'o', o: name }); };
  document.addEventListener('click', e => {
    const copy = e.target.closest('.copy'), link = e.target.closest('a[href]');
    if (copy) event(copy.closest('#prompt') ? 'prompt' : copy.closest('#install-p1') ? 'kur-curl' : 'kur-npx');
    else if (link?.pathname === '/SKILL.md') event('skill-en');
    else if (link?.pathname === '/SKILL.tr.md') event('skill-tr');
    else if (link?.hostname === 'github.com') event('github');
  });

  let total = 0, start = document.visibilityState === 'visible' ? performance.now() : 0, depth = 0, done = false;
  const measure = () => { const h = document.documentElement.scrollHeight; depth = Math.max(depth, h <= innerHeight + 4 ? 100 : (scrollY + innerHeight) / h * 100); };
  const close = () => { if (start) total += performance.now() - start; start = 0; if (done || total < 1000) return; done = true; send({ t: 'e', s: Math.round(total / 1000), d: Math.round(depth) }); };
  requestAnimationFrame(measure);
  addEventListener('scroll', measure, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') close(); else if (!done) start = performance.now(); });
  addEventListener('pagehide', close);
})();
