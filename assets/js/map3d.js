/* The map of the work.
   Every project is described by its real tags. The 3D positions are the first three principal
   components of the projects' TF-IDF tag vectors, so projects that share methods sit together.
   Tags hang at the mean of their projects. The search scores each project by cosine similarity
   to the query over the same vectors: the portfolio is searched the way GroundedDocs retrieves. */

const PROJECTS = [
  { name: 'GroundedDocs', href: 'project-groundeddocs-case-study.html', ev: '96.3% faithfulness', main: 1,
    tags: 'rag llm retrieval embeddings bm25 reranking citations evaluation nlp mcp security agents fastapi docker python' },
  { name: 'CourtVision', href: 'project-courtvision-case-study.html', ev: '0.695 ft median court error', main: 1,
    tags: 'vision detection tracking yolo homography vlm pytorch tensorrt sports realtime fastapi python' },
  { name: 'BurgerVision', href: 'project-burgervision-case-study.html', ev: '26/28 verdicts, zero false approvals', main: 1,
    tags: 'vision detection rf-detr yolo onnx opencv realtime edge fastapi python' },
  { name: 'AERIS', href: 'project-aeris-case-study.html', ev: '0.89 AUROC, heart-disease risk', main: 1,
    tags: 'clinical health audio transformer deep-learning multimodal rag nlp pytorch springboot python' },
  { name: 'FinSight AI', href: 'project-finsight-case-study.html', ev: '0.534 PR-AUC on fraud vs 0.104', main: 1,
    tags: 'fraud credit forecasting calibration tabular xgboost lightgbm explainability llm agents fastapi springboot python' },
  { name: 'RaceDeck', href: 'project-racedeck-case-study.html', ev: '8 of 11 models passed', main: 1,
    tags: 'f1 sports simulation forecasting tabular mlops mlflow fastapi docker python' },
  { name: 'Volute', href: 'project-volute-case-study.html', ev: 'wrong bench verdicts from 38 to 1', main: 1,
    tags: 'llm agents rag retrieval embeddings citations evaluation maintenance mcp safety tabular fastapi nextjs python' },
  { name: 'SENTINEL', href: 'project-sentinel-case-study.html', ev: 'safety rules at 20 Hz on the device', main: 0,
    tags: 'iot esp32 edge safety llm agents realtime fastapi cpp' },
  { name: 'Report Generator', href: 'project-intelligent-report-generator-case-study.html', ev: 'capstone 95.5%, 4th place', main: 0,
    tags: 'vision nlp multimodal deep-learning llm tensorflow clinical' },
  { name: 'Segmentation Lab', href: 'project-customer-segmentation-case-study.html', ev: 'RFM clusters with explanations', main: 0,
    tags: 'tabular clustering explainability mlops fastapi python' },
  { name: 'GetHired AI', href: 'project-gethired-case-study.html', ev: '18 AI modules, two languages', main: 0,
    tags: 'llm nlp ranking web springboot nextjs' },
  { name: 'PawTracker', href: 'project-pawtracker-case-study.html', ev: '50+ users, sub-second latency', main: 0,
    tags: 'iot esp32 mqtt health tabular realtime mobile android' },
  { name: 'SPIRAW', href: 'internship-spiraw-case-study.html', ev: 'R² 0.96 from biomass images', main: 0,
    tags: 'vision deep-learning pytorch regression explainability llm agents mobile flutter' },
  { name: 'SCIO', href: 'project-nutritionist-app-case-study.html', ev: 'explainable product score', main: 0,
    tags: 'mobile flutter tabular explainability health' },
  { name: 'ATASMIYA', href: 'project-atasmiya-case-study.html', ev: 'QR checks, GPS anti-fraud', main: 0,
    tags: 'mobile flutter web nextjs springboot security' },
  { name: 'CIM SALABYM', href: 'project-cim-salabym-case-study.html', ev: 'storefront, Stripe, CMS, CRM', main: 0,
    tags: 'web nextjs springboot ecommerce' }
];

const SYN = {
  'computer vision': 'vision detection tracking opencv yolo', cv: 'vision detection tracking opencv yolo', vision: 'vision detection', image: 'vision', images: 'vision', camera: 'vision',
  video: 'vision tracking', detection: 'detection', detect: 'detection', object: 'detection', tracking: 'tracking', track: 'tracking',
  yolo: 'yolo', opencv: 'opencv', onnx: 'onnx', tensorrt: 'tensorrt', homography: 'homography',
  rag: 'rag retrieval', retrieval: 'retrieval', search: 'retrieval', llm: 'llm', llms: 'llm', gpt: 'llm', genai: 'llm',
  chatbot: 'llm nlp', assistant: 'llm', agent: 'llm agents', nlp: 'nlp', text: 'nlp', language: 'nlp llm', embeddings: 'embeddings', vector: 'embeddings',
  citation: 'citations', citations: 'citations', evaluation: 'evaluation', eval: 'evaluation', reranking: 'reranking',
  fraud: 'fraud', credit: 'credit', risk: 'credit fraud', finance: 'fraud credit forecasting', fintech: 'fraud credit forecasting',
  forecast: 'forecasting', forecasting: 'forecasting', 'time series': 'forecasting', calibration: 'calibration', calibrated: 'calibration',
  tabular: 'tabular', xgboost: 'xgboost', lightgbm: 'lightgbm', regression: 'regression', clustering: 'clustering', segmentation: 'clustering',
  esp32: 'esp32', iot: 'iot', edge: 'edge', embedded: 'esp32 edge', mqtt: 'mqtt', sensor: 'iot esp32', sensors: 'iot esp32', hardware: 'esp32 iot',
  health: 'health clinical', medical: 'clinical health', clinical: 'clinical', audio: 'audio', sound: 'audio', speech: 'audio',
  sports: 'sports', nba: 'sports tracking', basketball: 'sports tracking', f1: 'f1 simulation', formula: 'f1', racing: 'f1',
  simulation: 'simulation', 'monte carlo': 'simulation', mlops: 'mlops', mlflow: 'mlflow', docker: 'docker', fastapi: 'fastapi',
  pytorch: 'pytorch', tensorflow: 'tensorflow', transformer: 'transformer', transformers: 'transformer', 'deep learning': 'deep-learning',
  dl: 'deep-learning', cnn: 'deep-learning vision', multimodal: 'multimodal', explainability: 'explainability', shap: 'explainability', xai: 'explainability',
  mobile: 'mobile', flutter: 'flutter', android: 'android', web: 'web', 'full stack': 'web', fullstack: 'web', ecommerce: 'ecommerce', stripe: 'ecommerce',
  ml: 'tabular forecasting calibration xgboost lightgbm clustering regression deep-learning', 'machine learning': 'tabular forecasting calibration xgboost lightgbm clustering regression deep-learning',
  ai: 'deep-learning llm vision tabular multimodal', 'artificial intelligence': 'deep-learning llm vision tabular multimodal', 'data science': 'tabular forecasting clustering explainability',
  data: 'tabular forecasting clustering', analytics: 'tabular clustering forecasting', model: 'deep-learning tabular', models: 'deep-learning tabular', prediction: 'forecasting tabular', predictive: 'forecasting tabular',
  agentic: 'llm agents', langchain: 'llm rag', openai: 'llm', 'generative ai': 'llm', chat: 'llm nlp', copilot: 'llm', 'x-ray': 'clinical vision', xray: 'clinical vision', radiology: 'clinical vision',
  app: 'mobile web', apps: 'mobile web', ios: 'mobile flutter', kotlin: 'android mobile', react: 'web nextjs', frontend: 'web nextjs', backend: 'fastapi springboot', api: 'fastapi', java: 'springboot android',
  'full-stack': 'web', website: 'web', saas: 'web', dashboard: 'web', freelance: 'mobile web ecommerce', client: 'mobile web ecommerce', drone: 'iot edge safety', robotics: 'iot edge',
  bank: 'fraud credit', banking: 'fraud credit', loan: 'credit', anomaly: 'fraud maintenance', maintenance: 'maintenance', industrial: 'maintenance safety', industry: 'maintenance safety', factory: 'maintenance safety', machine: 'maintenance', mcp: 'mcp agents', langgraph: 'agents llm',
  security: 'security', 'real-time': 'realtime', realtime: 'realtime', safety: 'safety', python: 'python', 'c++': 'cpp', spring: 'springboot', nextjs: 'nextjs'
};

/* ---------- vectors ---------- */
PROJECTS.forEach(p => { p.t = p.tags.split(' '); });
const TAGS = [...new Set(PROJECTS.flatMap(p => p.t))];
const N = PROJECTS.length, T = TAGS.length;
const df = TAGS.map(t => PROJECTS.filter(p => p.t.includes(t)).length);
const idf = df.map(d => Math.log(1 + N / d));
const X = PROJECTS.map(p => {
  const v = TAGS.map((t, j) => p.t.includes(t) ? idf[j] : 0);
  const n = Math.hypot(...v); return v.map(x => x / n);
});

/* ---------- search ---------- */
const queryTags = q => {
  let s = ` ${q.toLowerCase().replace(/[^a-z0-9+\-\s]/g, ' ')} `;
  const hit = new Set();
  Object.keys(SYN).sort((a, b) => b.length - a.length).forEach(k => {
    const re = new RegExp(`\\s${k.replace(/[+\-]/g, m => '\\' + m)}s?\\s`);
    if (re.test(s)) { SYN[k].split(' ').forEach(t => hit.add(t)); s = s.replace(re, ' '); }
  });
  s.split(/\s+/).forEach(w => {
    if (!w) return;
    if (TAGS.includes(w)) { hit.add(w); return; }
    if (w.length >= 3) {
      TAGS.forEach(t => { if (t.startsWith(w)) hit.add(t); });
      PROJECTS.forEach(p => { if (p.name.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w)) p.t.forEach(t => hit.add(t)); });
    }
  });
  return [...hit].filter(t => TAGS.includes(t));
};
const search = q => {
  const qt = queryTags(q);
  if (!qt.length) return { tags: [], res: [] };
  const qv = TAGS.map((t, j) => qt.includes(t) ? idf[j] : 0);
  const qn = Math.hypot(...qv);
  const res = X.map((x, i) => ({ i, s: x.reduce((a, v, j) => a + v * qv[j], 0) / qn }))
    .map(r => ({ ...r, s: Math.min(1, r.s * (PROJECTS[r.i].main ? 1.15 : 1)) })).filter(r => r.s > 0.05).sort((a, b) => b.s - a.s).slice(0, 3);
  return { tags: qt, res };
};

const win = document.querySelector('.search-map');
const form = document.querySelector('.ask');
const input = document.getElementById('ask-q');
const out = document.querySelector('.ask-out');
const chips = [...document.querySelectorAll('.ask-chips button')];
let onQuery = () => {};

const render = q => {
  const { tags, res } = search(q);
  out.innerHTML = '';
  chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.q.toLowerCase() === q.trim().toLowerCase()));
  if (q.trim() && !res.length) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = `Nothing matches “${q.trim()}” yet. Try ML, computer vision, RAG, mobile or ESP32.`;
    out.append(li);
  }
  res.forEach(r => {
    const p = PROJECTS[r.i];
    const li = document.createElement('li');
    li.innerHTML = `<a href="${p.href}"><b></b><span class="score"></span><small></small></a>`;
    li.querySelector('b').textContent = p.name;
    li.querySelector('.score').textContent = `${r.s.toFixed(2)} match`;
    li.querySelector('small').textContent = p.ev;
    out.append(li);
  });
  onQuery(tags, res);
};
let qTimer;
input.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => render(input.value), 120); });
form.addEventListener('submit', e => { e.preventDefault(); render(input.value); const a = out.querySelector('a'); if (a) a.focus(); });
chips.forEach(c => c.addEventListener('click', () => {
  const same = c.getAttribute('aria-pressed') === 'true';
  input.value = same ? '' : c.dataset.q; render(input.value);
}));

/* ---------- PCA: first three components of the centred vectors ---------- */
const mean = TAGS.map((_, j) => X.reduce((a, x) => a + x[j], 0) / N);
const Xc = X.map(x => x.map((v, j) => v - mean[j]));
const G = Xc.map(a => Xc.map(b => a.reduce((s, v, j) => s + v * b[j], 0)));
const comps = [];
const Gd = G.map(r => r.slice());
for (let k = 0; k < 3; k++) {
  let v = Array.from({ length: N }, (_, i) => Math.sin(i * 12.9898 + k * 78.233) + 1.5);
  let lam = 0;
  for (let it = 0; it < 200; it++) {
    const w = Gd.map(r => r.reduce((s, g, j) => s + g * v[j], 0));
    lam = Math.hypot(...w); v = w.map(x => x / lam);
  }
  comps.push(v.map(x => x * Math.sqrt(lam)));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) Gd[i][j] -= lam * v[i] * v[j];
}
/* each axis scaled to the same span, then a light relaxation so no two projects sit on each other */
const amax = [0, 1, 2].map(k => Math.max(...comps[k].map(Math.abs)) || 1);
let pos = PROJECTS.map((_, i) => [0, 1, 2].map(k => comps[k][i] / amax[k] * [6.5, 5, 4][k]));
for (let it = 0; it < 80; it++) {
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const d = [0, 1, 2].map(k => pos[b][k] - pos[a][k]);
    const l = Math.hypot(...d) || 0.01;
    if (l < 2.6) { const f = (2.6 - l) / l * 0.25; for (let k = 0; k < 3; k++) { pos[a][k] -= d[k] * f; pos[b][k] += d[k] * f; } }
  }
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tagPos = TAGS.map(t => {
  const ms = PROJECTS.map((p, i) => p.t.includes(t) ? pos[i] : null).filter(Boolean);
  const c = [0, 1, 2].map(k => ms.reduce((a, m) => a + m[k], 0) / ms.length);
  const spread = ms.length === 1 ? 2.2 : 1.1;
  return c.map(v => v + (rnd() - 0.5) * 2 * spread);
});
const R = Math.max(...pos.map(p => Math.hypot(...p))) + 0.8;

/* ---------- 3D ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('map');
const labelsEl = document.querySelector('.map-labels');
const panel = document.querySelector('.search-panel');

const start = async () => {
  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js');
  } catch { win.classList.add('map-fallback'); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { win.classList.add('map-fallback'); return; }
  const C = { white: 0xf2f1ee, pale: 0xa9a7a2, edge: 0x5c5b58, tag: 0x8a8884, accent: 0x5b95ff };
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const group = new THREE.Group();
  scene.add(group);

  /* project nodes */
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const nodes = PROJECTS.map((p, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: p.main ? C.white : C.pale }));
    const r = p.main ? 0.34 : 0.22;
    m.scale.setScalar(r); m.userData = { i, r, target: r };
    m.position.set(...pos[i]); group.add(m); return m;
  });

  /* tag points */
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tagPos.flat(), 3));
  const tagColors = new Float32Array(T * 3);
  const tcol = new THREE.Color(C.tag);
  for (let j = 0; j < T; j++) tcol.toArray(tagColors, j * 3);
  tg.setAttribute('color', new THREE.BufferAttribute(tagColors, 3));
  const tagPts = new THREE.Points(tg, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, sizeAttenuation: true }));
  group.add(tagPts);

  /* edges project → tag */
  const links = [];
  PROJECTS.forEach((p, i) => p.t.forEach(t => links.push([i, TAGS.indexOf(t)])));
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', new THREE.Float32BufferAttribute(links.flatMap(([i, j]) => [...pos[i], ...tagPos[j]]), 3));
  const edgeColors = new Float32Array(links.length * 6);
  eg.setAttribute('color', new THREE.BufferAttribute(edgeColors, 3));
  const edges = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7 }));
  group.add(edges);
  const base = new THREE.Color(C.edge).multiplyScalar(0.75), hot = new THREE.Color(C.accent);

  /* labels */
  const pl = PROJECTS.map(p => { const s = document.createElement('span'); s.textContent = p.name; labelsEl.append(s); return s; });
  const tl = TAGS.map(t => { const s = document.createElement('span'); s.className = 'tag'; s.textContent = t.replace('-', ' '); labelsEl.append(s); return s; });

  /* highlight state */
  let hitSet = new Map(), hitTags = new Set(), hover = -1;
  const paint = () => {
    const lit = new Set(hitSet.keys()); if (hover >= 0) lit.add(hover);
    links.forEach(([i], k) => (lit.has(i) ? hot : base).toArray(edgeColors, k * 6) && (lit.has(i) ? hot : base).toArray(edgeColors, k * 6 + 3));
    eg.attributes.color.needsUpdate = true;
    const showTags = new Set(hitTags);
    if (hover >= 0) PROJECTS[hover].t.forEach(t => showTags.add(t));
    for (let j = 0; j < T; j++) (showTags.has(TAGS[j]) ? hot : tcol).toArray(tagColors, j * 3);
    tg.attributes.color.needsUpdate = true;
    nodes.forEach((m, i) => {
      const s = hitSet.get(i);
      m.material.color.set(s !== undefined || i === hover ? C.accent : (PROJECTS[i].main ? C.white : C.pale));
      m.userData.target = m.userData.r * (s !== undefined ? 1.3 + s * 1.4 : i === hover ? 1.3 : 1);
      pl[i].classList.toggle('hit', s !== undefined || i === hover);
    });
    tl.forEach((s, j) => s.classList.toggle('show', showTags.has(TAGS[j])));
  };
  let focus = new THREE.Vector3(), focusTarget = new THREE.Vector3();
  onQuery = (tags, res) => {
    hitSet = new Map(res.map(r => [r.i, r.s])); hitTags = new Set(tags);
    focusTarget.set(0, 0, 0);
    if (res.length) {
      const w = res.reduce((a, r) => a + r.s, 0);
      res.forEach(r => focusTarget.add(new THREE.Vector3(...pos[r.i]).multiplyScalar(r.s / w)));
      focusTarget.multiplyScalar(0.6);
    }
    paint();
  };
  paint();

  /* size */
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);

  /* drag to turn, hover to read, click to open */
  let rotY = 0.6, rotX = 0.18, vY = reduce ? 0 : 0.0016, dragging = false, moved = 0, px = 0, py = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = e => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(nodes)[0];
    return h ? h.object.userData.i : -1;
  };
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; dragging = true; moved = 0; px = e.clientX; py = e.clientY; canvas.classList.add('drag'); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (dragging) {
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      rotY += dx * 0.005; rotX = Math.max(-0.9, Math.min(0.9, rotX + dy * 0.004)); vY = reduce ? 0 : dx * 0.0004;
      return;
    }
    const i = pick(e);
    if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : ''; paint(); }
  });
  const end = e => { dragging = false; canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', e => { const wasDrag = moved > 6; end(e); if (!wasDrag) { const i = pick(e); if (i >= 0) location.href = PROJECTS[i].href; } });
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { if (hover >= 0 && !dragging) { hover = -1; paint(); } });
  canvas.addEventListener('click', e => { if (e.pointerType === 'touch' || e.pointerType === '') { const i = pick(e); if (i >= 0) location.href = PROJECTS[i].href; } });

  /* loop, only while the hero is on screen */
  let running = false, raf = 0;
  const v3 = new THREE.Vector3();
  const frame = () => {
    raf = 0;
    if (!running) return;
    if (!dragging) { rotY += vY; if (!reduce) vY += (0.0016 - vY) * 0.02; }
    group.rotation.y = rotY; group.rotation.x = rotX;
    focus.lerp(focusTarget, 0.06);
    /* frame the map in the space beside the panel */
    const cw = canvas.clientWidth || 1, ch = canvas.clientHeight || 1;
    const side = cw > 1100 ? Math.min(panel.getBoundingClientRect().right - canvas.getBoundingClientRect().left, cw * 0.5) : 0;
    const vw = Math.max(80, cw - side), vh = ch * 0.86;
    const cx = side / 2, cy = 0;
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fitR = R * 0.92 - (hitSet.size ? 1 : 0);
    const dist = fitR / (tanV * Math.min(vw, vh) / ch);
    camera.position.set(focus.x * 0.4, focus.y * 0.4 + 1.2, dist);
    camera.lookAt(focus.x * 0.4, focus.y * 0.4, 0);
    camera.setViewOffset(cw, ch, -cx, -cy, cw, ch);
    nodes.forEach(m => { const s = m.scale.x + (m.userData.target - m.scale.x) * 0.15; m.scale.setScalar(s); });
    renderer.render(scene, camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    group.updateMatrixWorld();
    const place = (el, p) => {
      v3.set(...p).applyMatrix4(group.matrixWorld);
      const depth = v3.z;
      v3.project(camera);
      el.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v3.y) / 2 * h).toFixed(1)}px) translate(-50%, -160%)`;
      el.classList.toggle('far', depth < -2.5);
    };
    pl.forEach((el, i) => place(el, pos[i]));
    tl.forEach((el, j) => { if (el.classList.contains('show')) place(el, tagPos[j]); });
    if (!reduce || dragging) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; kick(); }).observe(document.querySelector('.search'));
  document.addEventListener('visibilitychange', () => { running = !document.hidden; kick(); });
  if (reduce) { addEventListener('scroll', kick, { passive: true }); canvas.addEventListener('pointermove', kick); const q = onQuery; onQuery = (a, b) => { q(a, b); kick(); }; }
  running = true; kick();
};
start();
