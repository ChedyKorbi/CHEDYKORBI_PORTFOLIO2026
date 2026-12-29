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

  /* the name is drawn in metal over these letters; if the metal never arrives, the letters show themselves */
  setTimeout(() => { if (!root.classList.contains('metal-on')) root.classList.add('metal-off'); }, 4000);

  /* manifesto into words */
  const mfText = $('[data-words]');
  if (mfText) mfText.innerHTML = mfText.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const mfWords = $$('.mf-text .w');

  /* ---------- reveals ---------- */
  const revealSel = ['.hero-lede', '.hero-acts', '.about-nums', '.stackx .hero-stack', '.work-head p', '.wk-text > *', '.xp-sum', '.sx-head p', '.gal-head p', '.search-panel > p', '.ask', '.more-head p', '.more-list li', '.xp-head p', '.xp-gt', '.xrow', '.creds-head p', '.creds-next', '.ap-head p', '.ap-steps li', '.ap-traits li', '.ap-lit', '.about-lead', '.about-text > p:not(.about-lead)', '.facts', '.stack', '.contact .kicker', '.mail', '.contact-foot', '.foot-row'];
  const reveals = $$(revealSel.join(','));
  reveals.forEach(el => el.classList.add('reveal'));
  $$('.hp-frame').forEach(el => el.classList.add('clip'));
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
    root.classList.add('intro'); // the metal name waits for this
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

  /* ---------- work: a grid of cards; the whole card opens its case study, the loop plays while it is in view ---------- */
  const wks = $$('.wk');
  wks.forEach(c => {
    const href = $('h3 a', c)?.getAttribute('href');
    if (!href) return;
    c.addEventListener('click', e => {
      if (e.target.closest('a,button') || String(getSelection())) return;
      e.metaKey || e.ctrlKey ? window.open(href, '_blank') : (location.href = href);
    });
  });
  const wkObs = new IntersectionObserver(es => es.forEach(e => {
    const v = $('video', e.target); if (!v) return;
    if (e.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else if (!v.paused) v.pause();
  }), { threshold: 0.25 });
  wks.forEach(c => wkObs.observe(c));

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
  // load the previews before the first hover, so a picture never arrives late
  if (fine) addEventListener('load', () => setTimeout(() => $$('.more-list li').forEach(li => { new Image().src = li.dataset.img; }), 1500), { once: true });

  /* ---------- posters: a shelf of spines, one of them open. Only transform and clip-path move ---------- */
  const shelf = $('.shelf'), shs = $$('.sh'), SH_GAP = 6, SH_CAP = 54; // SH_CAP: room for the line under the open poster
  let shCur = 0, shDealt = reduce; // sorted by importance: the first one is open
  const drawShelf = () => {
    const W = shelf.clientWidth, n = shs.length, row = desk.matches;
    let pw = W, s = 52;
    if (row) {
      pw = Math.min(clamp(innerHeight * 0.68, 400, 900) * 0.8, W - (n - 1) * (40 + SH_GAP));
      s = (W - pw - (n - 1) * SH_GAP) / (n - 1);
    }
    const ph = pw * 1.25;
    shelf.style.setProperty('--pw', `${pw}px`);
    shelf.style.setProperty('--ph', `${ph}px`);
    shelf.style.setProperty('--s', `${s}px`);
    shelf.style.height = `${ph + SH_CAP + (row ? 0 : (n - 1) * (s + SH_GAP))}px`;
    let at = 0;
    shs.forEach((li, i) => {
      const open = shDealt && i === shCur, pos = shDealt ? at : i * 3; // before the deal they sit in one stack
      li.style.setProperty('--x', row ? `${pos}px` : '0px');
      li.style.setProperty('--y', row ? '0px' : `${pos}px`);
      li.style.setProperty('--cut', open ? '0px' : `${(row ? pw : ph) - s}px`);
      li.classList.toggle('open', open);
      const b = $('.sh-card', li);
      b.setAttribute('aria-expanded', open);
      if (open) b.dataset.cursor = 'View'; else delete b.dataset.cursor;
      at += (open ? (row ? pw : ph + SH_CAP) : s) + SH_GAP;
    });
  };
  const snapShelf = () => { shelf.classList.add('snap'); drawShelf(); void shelf.offsetWidth; shelf.classList.remove('snap'); };
  const openSh = i => { if (i !== shCur && shDealt) { shCur = i; drawShelf(); } };
  if (shelf) {
    shelf.classList.add('on'); snapShelf();
    shs.forEach((li, i) => {
      const b = $('.sh-card', li);
      let was = false;
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openSh(i); });
      b.addEventListener('pointerdown', () => { was = i === shCur; });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) openSh(i); });
      b.addEventListener('click', e => { // the first tap opens the spine, the next one shows the poster full size
        if (e.detail && !was) return openSh(i);
        openSh(i);
        openLb(b.dataset.full, `<b>${$('b', b).textContent}</b> ${$('.sh-cap span', li).textContent}`, false);
      });
    });
    if (!shDealt) {
      const deal = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        deal.disconnect(); shDealt = true;
        shs.forEach((li, i) => li.style.setProperty('--d', `${i * 0.035}s`));
        drawShelf();
        setTimeout(() => shs.forEach(li => li.style.removeProperty('--d')), 1500);
      }, { rootMargin: '0px 0px -28% 0px' });
      deal.observe(shelf);
    }
  }

  /* ---------- cursor, magnet, tilt ---------- */
  const cur = $('.cursor'), curDot = cur && $('i', cur), curLab = cur && $('span', cur);
  let cx = innerWidth / 2, cy = innerHeight / 2, tcx = cx, tcy = cy;
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    addEventListener('pointermove', e => {
      tcx = e.clientX; tcy = e.clientY; thx = e.clientX; thy = e.clientY;
      const lab = e.target.closest && e.target.closest('[data-cursor]');
      const onMedia = lab && (lab.classList.contains('pc-front') ? !e.target.closest('a:not(.wp-media),button')
        : (lab.classList.contains('wp') || lab.classList.contains('wk')) ? e.target.closest('.wp-media') : true);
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
      // leaving the hero: the copy drifts up and fades while the metal name comes apart (metal.js)
      G.to('.hero-copy', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: 0.6 } });
      G.fromTo('.hp-frame img', { scale: 1.06 }, { scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.about-side', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      // projects: each frame opens from a narrow window as it rises, the picture inside drifts slower than the page,
      // and the right-hand column floats a little against the left
      const cards = !root.classList.contains('reel-on'); // the film-style stage in metal.js moves the projects itself
      if (cards) $$('.wk').forEach(c => {
        const m = $('.wp-media', c), pic = $('.wp-media > video, .wp-media > img:first-child', c);
        G.fromTo(m, { clipPath: 'inset(16% 12% 16% 12% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none',
          scrollTrigger: { trigger: c, start: 'top 98%', end: 'top 40%', scrub: 0.9 } });
        pic && G.fromTo(pic, { yPercent: -7, scale: 1.28 }, { yPercent: 7, scale: 1.1, ease: 'none',
          scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: 0.9 } });
      });
      if (cards) $$('.wk-float').forEach(c => G.fromTo(c, { y: 90 }, { y: -90, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: 1 } }));
      // the spines rise at different speeds and level out into one shelf
      shs.forEach((li, i) => G.fromTo(li, { y: 50 + ((i * 7) % 11) * 16 }, { y: 0, ease: 'none',
        scrollTrigger: { trigger: '.shelf', start: 'top bottom', end: 'top 42%', scrub: 0.6 } }));
      // experience runs sideways, a chapter per screen, the year rolling underneath
      const dist = () => track.scrollWidth - innerWidth;
      G.to(track, { x: () => -dist(), ease: 'none', onUpdate: () => { tiltPanels(); playIfNear(); xpUpdate(); }, scrollTrigger: { trigger: xpPin, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: st => { xBar && xBar.style.setProperty('--p', st.progress.toFixed(3)); } } });
      // gallery ring turns with the scroll
      ST.create({ trigger: '.gallery', start: 'top bottom', end: 'bottom top', onUpdate: s => { ringScroll = s.progress; drawRing(); } });
      G.fromTo('.ring-wrap', { scale: 0.7 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'top top', scrub: 0.6 } });
      // the stack turns as you read it
      ST.create({ trigger: '.stackx', start: 'top center', end: 'bottom center', onUpdate: s => { iso.style.transform = `rotateX(${58 - s.progress * 8}deg) rotateZ(${-40 + s.progress * 26}deg)`; } });
      // the credentials deal themselves out of one stack
      const deckCols = () => getComputedStyle($('.deck')).gridTemplateColumns.split(' ').length;
      $$('.deck .card').forEach((c, i, all) => {
        const k = deckCols(), row = Math.floor(i / k), inRow = Math.min(k, all.length - row * k);
        const d = (i % k) - (inRow - 1) / 2;
        G.fromTo(c, { xPercent: -d * 104, yPercent: 14 + Math.abs(d) * 6, rotation: d * -6, rotationX: 24, z: -Math.abs(d) * 80 - 40 },
          { xPercent: 0, yPercent: 0, rotation: 0, rotationX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.deck', start: 'top 92%', end: 'center 58%', scrub: 0.8 } });
      });
      // contact title rises out of the ring
      G.fromTo('.contact-title', { scale: 0.86 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: 0.6 } });
      return () => { track.style.transform = ''; };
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
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', onScroll, { passive: true });
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { doSplits(); layoutRing(); drawRing(); shelf && snapShelf(); fitFoot(); motion && ST.refresh(); onScroll(); }, 150); });

  const start = () => {
    doSplits(); layoutRing(); drawRing(); fitFoot(); build(); tick();
    if (fine && !reduce) cursorLoop();
    if (motion) inertia();
    runLoader();
    motion && ST.refresh();
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
})();
