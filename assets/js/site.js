/* Chedy Korbi — motion system. The particle field lives in field.js, the project map in map3d.js.
   Everything here degrades: without GSAP or with reduced motion the page is a plain, complete document. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width: 761px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !reduce && !!G && !!ST;
  if (!motion) root.classList.add('static');
  if (motion) G.registerPlugin(ST);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  const go = target => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else (typeof target === 'number' ? scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const t = id.length > 1 ? $(id) : $('#top');
    if (!t) return;
    e.preventDefault(); closeMenu(); go(id === '#top' ? 0 : t);
  }));

  /* ---------- text tools ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>*+=#';
  const scramble = (el, dur = 900) => new Promise(res => {
    const final = el.dataset.text || (el.dataset.text = el.textContent);
    if (reduce) { el.textContent = final; return res(); }
    const t0 = performance.now();
    const step = now => {
      const p = clamp((now - t0) / dur);
      el.textContent = [...final].map((c, i) => c === ' ' || c === '@' || c === '.' ? c : (i / final.length < p ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (p < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });

  /* split a heading into masked lines, keeping <em> words */
  const splitLines = el => {
    if (!el.dataset.src) el.dataset.src = el.innerHTML;
    el.innerHTML = el.dataset.src;
    const words = [];
    [...el.childNodes].forEach(n => {
      const em = n.nodeType === 1 && n.tagName === 'EM';
      (n.textContent || '').split(/\s+/).filter(Boolean).forEach(w => words.push({ w, em }));
    });
    el.innerHTML = words.map(({ w, em }) => `<span class="wd">${em ? `<em>${w}</em>` : w}</span>`).join(' ');
    const lines = [];
    let top = null;
    $$('.wd', el).forEach(s => { const t = s.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(s.innerHTML); });
    el.innerHTML = lines.map((l, i) => `<span class="line" style="--i:${i}"><span>${l.join(' ')}</span></span>`).join('');
  };
  const splits = $$('[data-split]');
  const doSplits = () => splits.forEach(splitLines);

  /* hero name into letters */
  const name = $('.hero-name');
  $$('.hn-line', name).forEach(l => { l.innerHTML = [...l.textContent].map(c => `<span class="ch">${c}</span>`).join(''); });
  const chars = $$('.hero-name .ch');

  /* manifesto into words */
  const mfText = $('[data-words]');
  if (mfText) mfText.innerHTML = mfText.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const mfWords = $$('.mf-text .w');

  /* ---------- reveals ---------- */
  const revealSel = ['.hero-meta', '.hero-foot', '.mf-nums', '.work-intro p', '.work-side p', '.work-count', '.xp-sum', '.sx-head p', '.gal-head p', '.search-panel > p', '.ask', '.more-head p', '.more-list li', '.xp-head p', '.xp-gt', '.xrow', '.creds-head p', '.creds-next', '.mt-lead', '.lit-lead', '.lit-list li', '.lit-foot', '.about-lead', '.about-text > p:not(.about-lead)', '.facts', '.about-portrait figcaption', '.stack', '.contact .kicker', '.mail', '.contact-foot', '.foot-row'];
  const reveals = $$(revealSel.join(','));
  reveals.forEach(el => el.classList.add('reveal'));
  $$('.ap-frame').forEach(el => el.classList.add('clip'));
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.classList.contains('reveal')) e.target.style.setProperty('--d', `${(n++ % 5) * 0.07}s`);
      e.target.classList.add('in'); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const startReveals = () => {
    [...reveals, ...splits.filter(s => !s.closest('.hero')), ...$$('.clip')].forEach(el => io.observe(el));
    const hf = $('.hero-foot'); hf && setTimeout(() => hf.classList.add('in'), 350); // it sits on the fold line, so it never crosses the margin
  };

  /* ---------- loader and intro ---------- */
  const loader = $('.loader');
  const intro = () => {
    const claim = $('.hero-claim');
    if (motion) {
      G.fromTo(chars, { yPercent: 115, rotateX: -70, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: 0.045, delay: 0.05 });
      requestAnimationFrame(() => claim.classList.add('in'));
    } else claim.classList.add('in');
    startReveals();
  };
  const finishLoader = () => {
    try { sessionStorage.setItem('ck-seen', '1'); } catch (e) {}
    if (!motion || !loader || getComputedStyle(loader).display === 'none') { loader && loader.remove(); intro(); return; }
    G.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', onComplete: () => loader.remove() });
    G.delayedCall(0.45, intro);
  };
  const runLoader = () => {
    if (!motion || !loader || getComputedStyle(loader).display === 'none') return finishLoader();
    $$('[data-decode]', loader).forEach(el => scramble(el, 1100));
    const pct = $('.loader-pct', loader), bar = $('.loader-bar i', loader);
    const ready = Promise.all([document.fonts ? document.fonts.ready : 0, (document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true })))]);
    let done = false; ready.then(() => { done = true; });
    const t0 = performance.now();
    const tick = now => {
      const t = (now - t0) / 1000;
      const p = done ? Math.min(1, Math.max(t / 1.1, 0)) : Math.min(0.9, t / 2.2);
      pct.textContent = String(Math.round(p * 100)).padStart(3, '0');
      bar.style.transform = `scaleX(${p})`;
      if (p >= 1 || t > 4) finishLoader(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- navigation ---------- */
  const nav = $('.nav'), menuBtn = $('.nav-menu'), menu = $('#menu');
  function closeMenu() { if (!menu.hidden) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); $('span', menuBtn).textContent = 'Menu'; lenis && lenis.start(); } }
  menuBtn.addEventListener('click', () => {
    const open = menu.hidden; menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open); $('span', menuBtn).textContent = open ? 'Close' : 'Menu';
    lenis && (open ? lenis.stop() : lenis.start());
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeLb(); } });
  const navLinks = $$('.nav ul a');
  const hudSecs = $$('[data-hud]'), hud = $('.hud'), hudN = $('.hud-n'), hudL = $('.hud-l');
  const progress = $('.progress i');
  let lastY = scrollY, hudCur = -1;

  /* ---------- work: a deck of cinematic cards; the front one flips away to reveal the next ---------- */
  const deckPin = $('.deck-pin'), pdeck = $('.pdeck'), pcs = $$('.pc'), deckBtns = $$('.deck-nav button'), dcCur = $('.dc-cur');
  let pcCur = -1, deckVis = false, deckST = null;
  const pcVid = () => pcs.forEach((c, i) => {
    const v = $('video', c); if (!v) return;
    const on = !reduce && (deckST ? deckVis && i === pcCur : c.dataset.near === '1');
    if (on) { if (v.paused) { v.preload = 'auto'; v.play().catch(() => {}); } } else if (!v.paused) v.pause();
  });
  const setPc = i => {
    if (i === pcCur) return;
    pcCur = i;
    pcs.forEach((c, k) => {
      const d = k - i;
      c.style.setProperty('--d', Math.max(0, Math.min(d, 3)));
      c.dataset.s = d < 0 ? 'gone' : d === 0 ? 'cur' : d < 3 ? 'behind' : 'deep';
      c.style.zIndex = d < 0 ? 40 + d : 20 - d; // the card that just left flies over the deck
      c.inert = d !== 0;
      if (d !== 0) $('.pc-in', c).style.transform = '';
    });
    deckBtns.forEach((btn, k) => btn.setAttribute('aria-current', k === i));
    if (dcCur) dcCur.textContent = String(i + 1).padStart(2, '0');
    pcVid();
  };
  const resetDeck = () => {
    deckST = null; pcCur = -1;
    pcs.forEach(c => { c.inert = false; c.removeAttribute('data-s'); c.style.removeProperty('--d'); c.style.zIndex = ''; $('.pc-in', c).style.transform = ''; });
  };
  deckBtns.forEach((btn, k) => btn.addEventListener('click', () => {
    if (deckST) {
      const y = deckST.start + (deckST.end - deckST.start) * k / (pcs.length - 1) + 2;
      lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
    } else pcs[k].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  if (pdeck && fine && !reduce) {
    pdeck.addEventListener('pointermove', e => {
      if (!deckST || pcCur < 0) return;
      const r = pdeck.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      $('.pc-in', pcs[pcCur]).style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
    });
    pdeck.addEventListener('pointerleave', () => { if (pcCur >= 0) $('.pc-in', pcs[pcCur]).style.transform = ''; });
  }
  const pcObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.target === deckPin) deckVis = e.isIntersecting; else e.target.dataset.near = e.isIntersecting ? '1' : '';
    pcVid();
  }), { threshold: 0.2 });
  if (deckPin) pcObs.observe(deckPin);
  pcs.forEach(c => pcObs.observe(c));
  // the whole front of a card opens its case study, not just the title and links
  pcs.forEach(c => {
    const front = $('.pc-front', c), href = $('h3 a', c)?.getAttribute('href');
    if (!front || !href) return;
    front.addEventListener('click', e => {
      if (e.target.closest('a,button') || String(getSelection())) return;
      e.metaKey || e.ctrlKey ? window.open(href, '_blank') : (location.href = href);
    });
  });
  // a click on a card peeking out behind the front one brings it forward
  pdeck && pdeck.addEventListener('click', e => {
    if (!deckST || e.target !== pdeck || pcCur >= pcs.length - 1) return;
    const next = pcs[pcCur + 1].getBoundingClientRect(), front = pcs[pcCur].getBoundingClientRect();
    if (e.clientY < front.top && e.clientY >= next.top - 60) deckBtns[pcCur + 1]?.click();
  });

  /* ---------- method: one pinned stage, four steps; the field turns into a new shape for each ---------- */
  const mtPanels = $$('.mt-panel'), mtMarks = $$('.mt-mark'), mtRail = $$('.mt-rail li');
  let mtCur = -1;
  const setMt = i => {
    if (i === mtCur) return;
    mtCur = i;
    mtPanels.forEach((el, k) => el.classList.toggle('on', k === i)); // all four stay readable to screen readers
    mtRail.forEach((el, k) => el.classList.toggle('on', k <= i));
  };
  const mtUpdate = vh => {
    if (!mtMarks.length || !motion) return;
    const line = vh * 0.72; // the text turns over while the shape is mid-morph
    let i = 0;
    mtMarks.forEach((m, k) => {
      const r = m.getBoundingClientRect();
      if (r.top <= line) i = k;
      if (mtRail[k]) mtRail[k].style.setProperty('--p', clamp((line - r.top) / r.height).toFixed(3));
    });
    setMt(i);
  };

  /* ---------- experience: a horizontal run of chapters ---------- */
  const xpPin = $('.xp-pin'), track = $('.xp-track'), panels = $$('.xp .wp');
  const playIfNear = () => {
    panels.forEach(p => {
      const v = $('video', p); if (!v) return;
      const r = p.getBoundingClientRect();
      const near = r.left < innerWidth * 0.9 && r.right > innerWidth * 0.1 && r.top < innerHeight && r.bottom > 0;
      if (near && !reduce) { if (v.paused) { v.preload = 'auto'; v.play().catch(() => {}); } } else if (!v.paused) v.pause();
    });
  };
  const tiltPanels = () => {
    if (!desk.matches || !motion) return;
    const c = innerWidth / 2;
    panels.forEach(p => {
      const r = p.getBoundingClientRect();
      const d = clamp(((r.left + r.width * 0.3) - c) / innerWidth, -1, 1);
      const m = $('.wp-media', p);
      m.style.transform = `rotateY(${(-d * 14).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 120).toFixed(1)}px)`;
    });
  };

  /* ---------- experience: the year rolls like an odometer, digit by digit ---------- */
  const xPanels = $$('.xp-p'), odo = $$('.odo-d'), xG = $('.xp-now-g'), xN = $('.xp-now-n'), xBar = $('.xp-bar');
  let xCur = -1;
  const pad2 = n => String(n).padStart(2, '0');
  const setXp = i => {
    if (i === xCur || i < 0 || !odo.length) return;
    xCur = i;
    const q = xPanels[i];
    [...q.dataset.y].forEach((d, k) => odo[k] && odo[k].style.setProperty('--n', d));
    xG.textContent = q.dataset.g;
    xN.textContent = `${pad2(i + 1)} / ${pad2(xPanels.length)}`;
  };
  const xpUpdate = () => {
    let b = -1, bd = Infinity; const c = innerWidth / 2;
    xPanels.forEach((q, k) => { const r = q.getBoundingClientRect(); const d = Math.abs(r.left + r.width * 0.35 - c); if (d < bd) { bd = d; b = k; } });
    setXp(b);
  };

  /* ---------- stack ---------- */
  const caps = $$('.cap'), plates = $$('.plate'), iso = $('.sx-iso');
  let capCur = -1;
  const setCap = i => {
    if (i === capCur) return; capCur = i;
    caps.forEach((c, k) => c.classList.toggle('on', k === i));
    plates.forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('past', k > i); });
  };

  /* ---------- gallery ring: filter by project, the ring deals the frames out ---------- */
  const ringWrap = $('.ring-wrap'), ring = $('.ring'), items = $$('.gi'), galChips = $$('.gal-filter button');
  const openFig = f => openLb(f.dataset.video || f.dataset.full || f.dataset.src, f.querySelector('figcaption').innerHTML, !!f.dataset.video);
  const mount = f => { // media is created only when a frame is first shown
    if (f.dataset.mounted) return; f.dataset.mounted = '1';
    let media;
    if (f.dataset.video) { media = document.createElement('video'); Object.assign(media, { muted: true, loop: true, playsInline: true, preload: 'none' }); media.setAttribute('muted', ''); media.poster = f.dataset.src; media.src = f.dataset.video; }
    else { media = document.createElement('img'); media.src = f.dataset.src; media.decoding = 'async'; media.alt = ''; }
    if (f.dataset.pos) media.style.objectPosition = f.dataset.pos;
    f.prepend(media);
  };
  items.forEach(f => {
    f.tabIndex = 0;
    f.setAttribute('aria-label', `Open: ${f.querySelector('figcaption').textContent}`);
    f.addEventListener('click', () => { if (!ringDragMoved) openFig(f); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFig(f); } });
  });
  let shown = items, galIn = false;
  let ringScroll = 0, ringDrag = 0, ringVel = 0, ringDragging = false, ringDragMoved = false, ringPx = 0, ringR = 600, deal = 1;
  const layoutRing = () => {
    if (!desk.matches || !motion) { items.forEach(f => { f.style.transform = ''; f.style.opacity = ''; }); return; }
    ring.style.setProperty('--wk', clamp(16 / Math.max(1, shown.length), 1, 1.32).toFixed(3)); // fewer frames, bigger frames
    const w = (shown[0] || items[0]).offsetWidth;
    ringR = Math.max(760, (w * 1.16 * shown.length) / (2 * Math.PI));
  };
  const drawRing = () => {
    if (!desk.matches || !motion) return;
    const rot = ringScroll * 300 + ringDrag, n = shown.length, e = 1 - Math.pow(1 - deal, 3);
    ring.style.transform = `translateZ(${-ringR * 0.55}px) rotateX(-5deg) rotateY(${rot.toFixed(2)}deg)`;
    shown.forEach((f, i) => {
      const a = i / n * 360 + (1 - e) * 90;
      f.style.transform = `rotateY(${a.toFixed(2)}deg) translateZ(${(ringR * e).toFixed(0)}px)`;
      const facing = Math.cos((a + rot) * Math.PI / 180);
      f.style.opacity = (e * (0.12 + 0.88 * clamp((facing + 0.15) / 1.15))).toFixed(3);
      f.style.zIndex = Math.round(facing * 100) + 100;
      f.style.pointerEvents = facing > 0.25 ? '' : 'none';
      const v = f.querySelector('video');
      if (v) { if (galIn && facing > 0.55 && !reduce) { if (v.paused) { v.preload = 'auto'; v.play().catch(() => {}); } } else if (!v.paused) v.pause(); }
    });
  };
  const filterGal = key => {
    galChips.forEach(c => c.setAttribute('aria-pressed', c.dataset.f === key));
    shown = items.filter(f => key === 'all' ? f.hasAttribute('data-all') : f.dataset.p === key);
    items.forEach(f => { const on = shown.includes(f); f.hidden = !on; if (!on) { const v = f.querySelector('video'); v && v.pause(); } });
    shown.forEach(mount);
    if (!desk.matches || !motion) { ring.scrollTo && ring.scrollTo({ left: 0 }); return; }
    layoutRing(); ringDrag = -ringScroll * 300; ringVel = 0; // the first frame of the set faces you
    const t0 = performance.now();
    deal = 0;
    const step = now => { deal = clamp((now - t0) / 1100); drawRing(); if (deal < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  galChips.forEach(c => c.addEventListener('click', () => filterGal(c.dataset.f)));
  shown = items.filter(f => f.hasAttribute('data-all'));
  items.forEach(f => { f.hidden = !shown.includes(f); });
  shown.forEach(mount);
  if (ringWrap) {
    ringWrap.addEventListener('pointerdown', e => { if (!desk.matches || !motion || e.target.closest('.gal-filter')) return; ringDragging = true; ringDragMoved = false; ringPx = e.clientX; ringVel = 0; ringWrap.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!ringDragging) return; const dx = e.clientX - ringPx; ringPx = e.clientX; if (Math.abs(dx) > 1) ringDragMoved = true; ringDrag += dx * 0.18; ringVel = dx * 0.18; drawRing(); });
    addEventListener('pointerup', () => { if (!ringDragging) return; ringDragging = false; ringWrap.classList.remove('drag'); setTimeout(() => { ringDragMoved = false; }, 0); });
  }
  const inertia = () => {
    if (!ringDragging && Math.abs(ringVel) > 0.01) { ringDrag += ringVel; ringVel *= 0.94; drawRing(); }
    requestAnimationFrame(inertia);
  };
  const galVidObs = new IntersectionObserver(es => es.forEach(e => {
    galIn = e.isIntersecting;
    if (!desk.matches || !motion) $$('.gi:not([hidden]) video', e.target).forEach(v => { if (galIn && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
    else drawRing();
  }), { threshold: 0.1 });
  const gal = $('.gallery'); if (gal) galVidObs.observe(gal);

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox'), lbImg = $('img', lb), lbVid = $('video', lb), lbCap = $('figcaption', lb);
  let lbFrom = null;
  function openLb(src, cap, isVideo) {
    lbFrom = document.activeElement;
    lbImg.hidden = isVideo; lbVid.hidden = !isVideo;
    if (isVideo) { lbVid.src = src; lbVid.play().catch(() => {}); } else { lbImg.src = src; lbVid.removeAttribute('src'); }
    lbCap.innerHTML = cap; lb.hidden = false; lenis && lenis.stop(); $('.lb-close', lb).focus();
  }
  function closeLb() { if (lb.hidden) return; lb.hidden = true; lbVid.pause(); lenis && lenis.start(); lbFrom && lbFrom.focus(); }
  $('.lb-close', lb).addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  $$('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openLb(a.dataset.open, a.dataset.cap || '', false); }));

  /* ---------- more builds: the picture follows the cursor ---------- */
  const hov = $('.hover-img'), hovImg = hov && $('img', hov);
  let hx = 0, hy = 0, thx = 0, thy = 0, hvx = 0;
  $$('.more-list li').forEach(li => {
    li.addEventListener('pointerenter', () => { if (!fine) return; hovImg.src = li.dataset.img; hov.classList.add('on'); });
    li.addEventListener('pointerleave', () => hov.classList.remove('on'));
  });

  /* ---------- cursor, magnet, tilt ---------- */
  const cur = $('.cursor'), curDot = cur && $('i', cur), curLab = cur && $('span', cur);
  let cx = innerWidth / 2, cy = innerHeight / 2, tcx = cx, tcy = cy;
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    addEventListener('pointermove', e => {
      tcx = e.clientX; tcy = e.clientY; thx = e.clientX; thy = e.clientY;
      const lab = e.target.closest && e.target.closest('[data-cursor]');
      const onMedia = lab && (lab.classList.contains('pc-front') ? !e.target.closest('a:not(.wp-media),button')
        : lab.classList.contains('wp') ? e.target.closest('.wp-media') : true);
      cur.classList.toggle('label', !!onMedia);
      if (onMedia) curLab.textContent = lab.dataset.cursor;
      cur.classList.toggle('link', !onMedia && !!(e.target.closest && e.target.closest('a,button,input,.gi')));
    }, { passive: true });
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); el.style.transform = `translate(${x * 0.28}px, ${y * 0.36}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1)'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 700); });
    });
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(8px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    const mail = $('[data-scramble]');
    mail && mail.closest('a').addEventListener('pointerenter', () => scramble(mail, 600));
  }
  const cursorLoop = () => {
    cx += (tcx - cx) * 0.2; cy += (tcy - cy) * 0.2;
    if (cur) cur.style.transform = `translate(${cx}px, ${cy}px)`;
    if (hov && hov.classList.contains('on')) {
      const nx = hx + (thx - hx) * 0.12; hvx = nx - hx; hx = nx; hy += (thy - hy) * 0.12;
      hov.style.transform = `translate(${hx}px, ${hy}px) rotate(${clamp(hvx * 0.6, -12, 12)}deg)`;
    } else { hx = thx; hy = thy; }
    requestAnimationFrame(cursorLoop);
  };

  /* ---------- counters ---------- */
  const countObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, t = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    countObs.unobserve(el);
    if (reduce) return;
    const t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / 1800); el.textContent = ((1 - Math.pow(1 - p, 4)) * t).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  /* ---------- footer name fits the width ---------- */
  const fitFoot = () => {
    const el = $('.foot-name'); if (!el) return;
    el.style.setProperty('--foot-size', '100px');
    const avail = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) * 2;
    el.style.setProperty('--foot-size', `${(100 * avail / el.scrollWidth * 0.99).toFixed(2)}px`);
  };

  /* ---------- clock ---------- */
  const clock = $('[data-clock]');
  const setClock = () => { if (clock) clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Tunis' }).format(new Date()); };
  setClock(); setInterval(setClock, 30000);
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- scroll-linked: built with GSAP where it exists ---------- */
  const build = () => {
    if (!motion) return;
    const mm = G.matchMedia();
    mm.add('(min-width: 761px)', () => {
      // hero name lifts apart as you leave
      $$('.hn-line').forEach((l, i) => G.to(l, { xPercent: i ? 14 : -14, yPercent: -40, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } }));
      G.to('.hero-top', { y: -120, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: 0.6 } });
      // manifesto words light up
      ST.create({ trigger: '.manifesto', start: 'top top', end: 'bottom bottom', onUpdate: s => {
        const n = Math.round(s.progress * 1.15 * mfWords.length);
        mfWords.forEach((w, i) => w.classList.toggle('on', i < n));
      } });
      // the work deck: scrolling turns the front card over and away, the next one steps forward
      if (deckPin && pcs.length > 1) {
        setPc(0);
        deckST = ST.create({ trigger: deckPin, pin: true, start: 'top top', end: () => '+=' + Math.round(innerHeight * 0.85 * (pcs.length - 1)),
          invalidateOnRefresh: true, anticipatePin: 1, onUpdate: st => setPc(Math.min(pcs.length - 1, Math.floor(st.progress * (pcs.length - 1) + 0.5))) });
      }
      // experience runs sideways, a chapter per screen, the year rolling underneath
      const dist = () => track.scrollWidth - innerWidth;
      G.to(track, { x: () => -dist(), ease: 'none', onUpdate: () => { tiltPanels(); playIfNear(); xpUpdate(); }, scrollTrigger: { trigger: xpPin, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: st => { xBar && xBar.style.setProperty('--p', st.progress.toFixed(3)); } } });
      // gallery ring turns with the scroll
      ST.create({ trigger: '.gallery', start: 'top bottom', end: 'bottom top', onUpdate: s => { ringScroll = s.progress; drawRing(); } });
      G.fromTo('.ring-wrap', { scale: 0.7 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'top top', scrub: 0.6 } });
      // the stack turns as you read it
      ST.create({ trigger: '.stackx', start: 'top center', end: 'bottom center', onUpdate: s => { iso.style.transform = `rotateX(${58 - s.progress * 8}deg) rotateZ(${-40 + s.progress * 26}deg)`; } });
      // the credentials deal themselves out of one stack
      $$('.deck .card').forEach((c, i, all) => {
        const d = i - (all.length - 1) / 2;
        G.fromTo(c, { xPercent: -d * 104, yPercent: 14 + Math.abs(d) * 6, rotation: d * -6, rotationX: 24, z: -Math.abs(d) * 80 - 40 },
          { xPercent: 0, yPercent: 0, rotation: 0, rotationX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.deck', start: 'top 92%', end: 'center 58%', scrub: 0.8 } });
      });
      // the portrait settles as you read
      G.fromTo('.ap-frame img', { scale: 1.22, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.about-grid', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      // contact title rises out of the ring
      G.fromTo('.contact-title', { scale: 0.86 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: 0.6 } });
      return () => { track.style.transform = ''; resetDeck(); pcVid(); };
    });
  };

  /* ---------- one frame loop for the cheap things ---------- */
  let ticking = false;
  const tick = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (!nav.contains(document.activeElement)) {
      if (y > lastY + 6 && y > vh * 0.8) nav.classList.add('hide'); else if (y < lastY - 6) nav.classList.remove('hide');
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    let active = null;
    navLinks.forEach(l => { const s = $(l.getAttribute('href')); if (!s) return; const r = s.getBoundingClientRect(); if (r.top < vh * 0.5 && r.bottom > vh * 0.5) active = l; });
    navLinks.forEach(l => l.setAttribute('aria-current', l === active));
    let h = hudSecs.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= vh * 0.5 && r.bottom > vh * 0.5; });
    if (h !== hudCur) { hudCur = h; if (h >= 0) { hudN.textContent = String(h + 1).padStart(2, '0'); hudL.textContent = hudSecs[h].dataset.hud; } hud.classList.toggle('on', h > 0); }
    let best = -1, bd = Infinity;
    caps.forEach((c, k) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = k; } });
    if (best >= 0) setCap(best);
    if (!desk.matches || !motion) playIfNear();
    mtUpdate(vh);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', onScroll, { passive: true });
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { doSplits(); layoutRing(); drawRing(); fitFoot(); motion && ST.refresh(); onScroll(); }, 150); });

  const start = () => {
    doSplits(); layoutRing(); drawRing(); fitFoot(); build(); tick();
    if (fine && !reduce) cursorLoop();
    if (motion) inertia();
    runLoader();
    motion && ST.refresh();
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
})();
