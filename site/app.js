for (const input of document.querySelectorAll('input[type=range]')) {
  const target = document.querySelector('.compare');
  const set = () => target.style.setProperty('--p', input.value + '%');
  input.addEventListener('input', set); set();
  const drag = e => {
    const box = (e.target.closest('.shot') || target).getBoundingClientRect();
    input.value = (e.clientX - box.left) / box.width * 100; set();
  };
  target.addEventListener('pointerdown', drag);
  target.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') drag(e); });
}
for (const button of document.querySelectorAll('[data-copy]')) {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(document.querySelector(button.dataset.copy).textContent.trim()); button.textContent = button.dataset.copied; }
    catch { button.textContent = button.dataset.failed; }
    setTimeout(() => { button.textContent = label; }, 1600);
  });
}
// Videos play only while visible, and never on their own when the visitor prefers less motion.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video').forEach(v => { v.controls = !v.closest('a'); });
} else {
  const seen = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => isIntersecting ? target.play().catch(() => {}) : target.pause()), { threshold: 0.4 });
  document.querySelectorAll('video').forEach(v => seen.observe(v));
}
