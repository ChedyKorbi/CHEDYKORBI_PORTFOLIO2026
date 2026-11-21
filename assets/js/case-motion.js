/* Case-study motion: smooth scroll, a reading-progress line, headings that rise line by line,
   pictures that tip up into place and a cover that drifts. Works alongside each page's own script. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const t = id.length > 1 && document.querySelector(id);
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); }
    }));
  }

  const bar = document.createElement('div');
  bar.className = 'cs-progress'; bar.innerHTML = '<i></i>';
  document.body.append(bar);
  const fill = bar.firstChild;

  /* headings into masked lines (only plain-text headings, so nothing inside is lost) */
  const split = el => {
    if (el.children.length && [...el.children].some(c => !['EM', 'BR', 'SPAN'].includes(c.tagName))) return false;
    const html = el.innerHTML.replace(/<br\s*\/?>/gi, ' ');
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const words = [];
    [...tmp.childNodes].forEach(n => {
      const em = n.nodeType === 1 && n.tagName === 'EM';
      (n.textContent || '').split(/\s+/).filter(Boolean).forEach(w => words.push(em ? `<em>${w}</em>` : w));
    });
    el.innerHTML = words.map(w => `<span class="cs-w" style="display:inline-block">${w}</span>`).join(' ');
    const lines = []; let top = null;
    $$('.cs-w', el).forEach(s => { if (top === null || Math.abs(s.offsetTop - top) > 4) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.innerHTML); });
    el.innerHTML = lines.map((l, i) => `<span class="cs-line" style="--i:${i}"><span>${l.join(' ')}</span></span>`).join('');
    el.classList.add('cs-split');
    return true;
  };

  const start = () => {
    $$('h1, h2, .h2').forEach(split);
    $$('.stats > *, .st, .kpi, .metric, .card, .mini, .box, .block, .step, .cs-note, .cs-table-wrap, .cs-next, .stack li').forEach((el, i) => {
      if (!el.closest('.reveal')) el.classList.add('cs-rise');
    });
    $$('.cs-figure, .cs-ui, .gallery > .g, .shot').forEach(el => el.classList.add('cs-tilt'));
    const io = new IntersectionObserver(es => {
      let n = 0;
      es.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', `${(n++ % 6) * 0.06}s`);
        e.target.classList.add('cs-in'); io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    $$('.cs-split, .cs-rise, .cs-tilt').forEach(el => io.observe(el));
  };

  const cover = document.querySelector('.case-cover, .cs-video');
  let ticking = false;
  const tick = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (cover && scrollY < innerHeight * 1.2) cover.style.transform = `translateY(${scrollY * 0.35}px) scale(${1 + scrollY / innerHeight * 0.08})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  tick();
})();
