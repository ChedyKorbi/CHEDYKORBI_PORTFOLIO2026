/* The latent field: one GPU point cloud behind the whole page.
   Every section names a shape (data-field) and the cloud morphs between them with the scroll:
   cloud     — an embedding space, one cluster per project
   landscape — a loss surface, with gradient descent finding its minimum
   layers    — a neural network, nodes and the weights between them
   stars     — deep space, drifting past while the work is on screen
   ring      — the portal at the end, where the conversation starts
   sphere    — the method, step one: a wire globe, every field there is to learn
   funnel    — step two: an hourglass, the work flowing through its real bottleneck
   bars      — step four: results rising past the baseline they had to beat
   (layers, the neural network, is step three: the build)
   Positions are baked once; the vertex shader blends two of them, staggered per particle. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const canvas = document.getElementById('field');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 760px)').matches;
const N = phone ? 7000 : 15000;
const SHAPES = ['cloud', 'landscape', 'layers', 'stars', 'ring', 'sphere', 'funnel', 'bars'];

let seed = 1234567;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const shift = phone ? 0 : 3.6;

/* ---------- shapes ---------- */
const cloud = new Float32Array(N * 3);
{ // fifteen clusters on a loose galactic disk, the six main projects heavier
  const K = 15, centres = [], weights = [];
  for (let k = 0; k < K; k++) {
    const a = k * 2.399 + 0.4, r = 1.4 + Math.sqrt(k / K) * 5.2;
    centres.push([Math.cos(a) * r, (rnd() - .5) * 3.2, Math.sin(a) * r * 0.75]);
    weights.push(k < 6 ? 2.2 : 1);
  }
  const tot = weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < N; i++) {
    let x, y, z;
    if (rnd() < 0.16) { // a faint halo
      const r = 2 + rnd() * 8.5, t = rnd() * Math.PI * 2, p = Math.acos(2 * rnd() - 1);
      x = r * Math.sin(p) * Math.cos(t); y = r * Math.cos(p) * 0.55; z = r * Math.sin(p) * Math.sin(t);
    } else {
      let pick = rnd() * tot, k = 0; while ((pick -= weights[k]) > 0) k++;
      const s = k < 6 ? 0.62 : 0.4;
      [x, y, z] = centres[k].map(c => c + gauss() * s);
    }
    cloud.set([x + shift, y, z], i * 3);
  }
}

const loss = (x, z) => -2.6 * Math.exp(-((x - 2.4) ** 2 + (z + 1.2) ** 2) / 5) - 1.5 * Math.exp(-((x + 3.2) ** 2 + (z - 2.6) ** 2) / 3.5)
  + 0.55 * Math.sin(x * 0.75) * Math.cos(z * 0.62) + 0.018 * (x * x + z * z);
const tilt = (x, y, z) => { const c = Math.cos(0.62), s = Math.sin(0.62); return [x, y * c - z * s - 1.2, y * s + z * c]; };
const landscape = new Float32Array(N * 3);
{
  const side = Math.floor(Math.sqrt(N));
  for (let i = 0; i < N; i++) {
    const gx = (i % side) / side, gz = Math.floor(i / side) / side;
    const x = (gx - .5) * 20 + (rnd() - .5) * 0.06, z = (gz - .5) * 16 + (rnd() - .5) * 0.06;
    const p = tilt(x, loss(x, z) * 1.25, z);
    landscape.set([p[0] + shift * 0.4, p[1], p[2]], i * 3);
  }
}
// the descent: plain gradient steps from a high, unlucky start
const path = [];
{
  let x = -7.4, z = -5.6;
  for (let s = 0; s < 420; s++) {
    const e = 1e-3, gx = (loss(x + e, z) - loss(x - e, z)) / (2 * e), gz = (loss(x, z + e) - loss(x, z - e)) / (2 * e);
    const p = tilt(x, loss(x, z) * 1.25 + 0.12, z); path.push(p[0] + shift * 0.4, p[1], p[2]);
    x -= gx * 0.09; z -= gz * 0.09;
  }
}

const layers = new Float32Array(N * 3);
{
  const sizes = [5, 8, 11, 11, 8, 4], nodes = [];
  sizes.forEach((n, l) => { for (let j = 0; j < n; j++) nodes.push([(l - 2.5) * 3.1, (j - (n - 1) / 2) * 1.05, (rnd() - .5) * 1.4, l]); });
  const edges = [];
  nodes.forEach(a => nodes.forEach(b => { if (b[3] === a[3] + 1 && rnd() < 0.34) edges.push([a, b]); }));
  const nodeShare = Math.floor(N * 0.4);
  for (let i = 0; i < N; i++) {
    let p;
    if (i < nodeShare) { const n = nodes[i % nodes.length]; p = [n[0] + gauss() * .07, n[1] + gauss() * .07, n[2] + gauss() * .07]; }
    else { const [a, b] = edges[Math.floor(rnd() * edges.length)]; const t = rnd(); p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(v => v + gauss() * 0.015); }
    layers.set([p[0] * (phone ? 0.5 : 0.7) + shift * 1.32, p[1] * 0.82, p[2] * 0.6], i * 3);
  }
}

const stars = new Float32Array(N * 3);
for (let i = 0; i < N; i++) stars.set([(rnd() - .5) * 64, (rnd() - .5) * 38, rnd() * -60 + 14], i * 3);

const ring = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
  const a = rnd() * Math.PI * 2;
  let r, z;
  if (rnd() < 0.68) { r = 5.6 + gauss() * 0.32; z = gauss() * 0.32; }
  else { const t = rnd(); r = 0.4 + t * 5; z = gauss() * 0.08; } // the inward spiral
  const sp = rnd() < 0.68 ? 0 : (5.4 - r) * 0.9;
  ring.set([Math.cos(a + sp) * r, Math.sin(a + sp) * r * 1, z], i * 3);
}

/* the method's own shapes, all on the right of the text */
const mx0 = shift * 1.12;
const sphere = new Float32Array(N * 3);
{ // a wire globe: latitudes and meridians, a few points loose around it
  const R = phone ? 3.4 : 4.2;
  for (let i = 0; i < N; i++) {
    const u = rnd(); let t, ph, r = R;
    if (u < 0.46) { ph = (1 + Math.floor(rnd() * 11)) / 12 * Math.PI; t = rnd() * Math.PI * 2; }
    else if (u < 0.9) { t = Math.floor(rnd() * 18) / 18 * Math.PI * 2; ph = rnd() * Math.PI; }
    else { t = rnd() * Math.PI * 2; ph = Math.acos(2 * rnd() - 1); r = R * (1.08 + rnd() * 0.6); }
    sphere.set([mx0 + r * Math.sin(ph) * Math.cos(t) + gauss() * 0.012, r * Math.cos(ph) + gauss() * 0.012, r * Math.sin(ph) * Math.sin(t) + gauss() * 0.012], i * 3);
  }
}
const FN = phone ? 0.16 : 0.2; // funnel flare
const funnel = new Float32Array(N * 3);
{ // an hourglass: wide at both ends, one narrow neck in the middle
  for (let i = 0; i < N; i++) {
    const y = (rnd() - 0.5) * 9, r = 0.3 + FN * y * y;
    const a = rnd() < 0.72 ? Math.floor(rnd() * 40) / 40 * Math.PI * 2 + y * 0.32 : rnd() * Math.PI * 2;
    funnel.set([mx0 + Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
}
const bars = new Float32Array(N * 3);
{ // six results climbing past a dashed baseline
  const H = [1.3, 2.0, 2.7, 3.5, 4.4, 5.5], w = 0.6, base = -2.9, gap = phone ? 0.95 : 1.12;
  const xs = H.map((_, j) => (j - 2.5) * gap);
  const lineY = base + 2.7;
  const rot = (x, z) => { const c = Math.cos(0.55), s = Math.sin(0.55); return [x * c - z * s, x * s + z * c]; };
  for (let i = 0; i < N; i++) {
    const u = rnd(); let x, y, z;
    if (u < 0.78) { // the edges of each bar
      const j = Math.floor(rnd() * H.length), h = H[j], e = Math.floor(rnd() * 12), t = rnd();
      const sx = e % 2 ? 1 : -1, sz = (e >> 1) % 2 ? 1 : -1;
      if (e < 4) { x = sx * w / 2; z = sz * w / 2; y = base + t * h; }                 // verticals
      else if (e < 8) { x = (t - .5) * w; z = sz * w / 2; y = base + (e < 6 ? 0 : h); } // along x
      else { x = sx * w / 2; z = (t - .5) * w; y = base + (e < 10 ? 0 : h); }          // along z
      x += xs[j];
    } else { // the baseline, dashed, running across every bar
      x = (rnd() - .5) * (gap * 6 + 1.2); if ((x * 2.2 - Math.floor(x * 2.2)) > 0.62) x += 0.2;
      y = lineY; z = (rnd() - .5) * 0.04;
    }
    const [rx, rz] = rot(x, z);
    bars.set([mx0 + rx + gauss() * 0.01, y + gauss() * 0.01, rz + gauss() * 0.01], i * 3);
  }
}

const seeds = new Float32Array(N);
for (let i = 0; i < N; i++) seeds[i] = rnd();

/* ---------- GL ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }); }
catch { canvas.remove(); throw new Error('no webgl'); }
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(0, 0, 18);

const geo = new THREE.BufferGeometry();
const SRC = { cloud, landscape, layers, stars, ring, sphere, funnel, bars };
SHAPES.forEach(k => geo.setAttribute('p_' + k, new THREE.BufferAttribute(SRC[k], 3)));
geo.setAttribute('position', new THREE.BufferAttribute(cloud, 3));
geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

const uniforms = {
  uTime: { value: 0 }, uFrom: { value: 0 }, uTo: { value: 0 }, uProg: { value: 0 },
  uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uPixel: { value: 1 },
  uAlpha: { value: 1 }, uSize: { value: phone ? 1.25 : 1 },
  uIce: { value: new THREE.Color('#ffffff') }, uViolet: { value: new THREE.Color('#5c5b58') }
};
const pick = SHAPES.map((k, i) => `if(s==${i}) return p_${k};`).join('');
const mat = new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    ${SHAPES.map(k => `attribute vec3 p_${k};`).join('')}
    attribute float aSeed;
    uniform float uTime, uProg, uAspect, uPixel, uSize, uFrom, uTo;
    uniform vec2 uMouse;
    uniform vec3 uIce, uViolet;
    varying vec3 vColor; varying float vA;
    vec3 shape(int s){ ${pick} return p_cloud; }
    float dens(int s){ return s==3 ? step(0.62, aSeed) : 1.0; }
    vec3 motion(int s, vec3 p){
      if(s==3){ p.z = mod(p.z + uTime*2.2 + 46.0, 60.0) - 46.0; }
      if(s==4){ float a = uTime*0.12 + (6.0 - length(p.xy))*0.05*sin(uTime*.3); float c=cos(a), si=sin(a); p.xy = mat2(c,-si,si,c)*p.xy; }
      if(s==0 || s==5){ float a = uTime*(s==0?0.05:0.07); float c=cos(a), si=sin(a); float ox = s==0? ${shift.toFixed(2)} : ${mx0.toFixed(2)}; p.x-=ox; p.xz = mat2(c,-si,si,c)*p.xz; p.x+=ox; }
      if(s==6){ // the hourglass: everything flows down through the neck
        float ox = ${mx0.toFixed(2)}; vec2 q = vec2(p.x-ox, p.z);
        float a = atan(q.y, q.x) + uTime*0.12;
        float y = mod(p.y - uTime*0.5 + 4.5, 9.0) - 4.5;
        float r = 0.3 + ${FN.toFixed(2)}*y*y;
        p = vec3(ox + cos(a)*r, y, sin(a)*r);
      }
      if(s==7 || s==2){ float a = s==7 ? sin(uTime*0.22)*0.35 : -0.38 + sin(uTime*0.2)*0.22; float c=cos(a), si=sin(a); float ox = s==7 ? ${mx0.toFixed(2)} : ${(shift * 1.32).toFixed(2)}; p.x-=ox; p.xz = mat2(c,-si,si,c)*p.xz; p.x+=ox; }
      if(s==2 || s>=5) p.y += ${phone ? "-2.7" : "0.0"}; // on a phone the method shapes sit below the text
      return p;
    }
    void main(){
      int f = int(uFrom), t = int(uTo);
      float k = clamp((uProg - aSeed*0.35)/0.65, 0.0, 1.0);
      k = k*k*(3.0-2.0*k);
      vec3 a = motion(f, shape(f)), b = motion(t, shape(t));
      vec3 p = mix(a, b, k);
      // in flight, particles lift off their path a little
      float fly = k*(1.0-k);
      p += sin(vec3(aSeed*40.0, aSeed*57.0, aSeed*23.0) + uTime*0.6) * (0.06 + 2.2*fly);
      p += normalize(p + 1e-4) * fly * (2.0 + aSeed*7.0);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vec4 clip = projectionMatrix * mv;
      vec2 ndc = clip.xy/clip.w;
      vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
      float l = length(d);
      float push = smoothstep(0.32, 0.0, l) * 0.12;
      ndc += normalize(d + 1e-5) * push / vec2(uAspect, 1.0);
      clip.xy = ndc*clip.w;
      gl_Position = clip;
      float spark = step(0.985, aSeed);
      gl_PointSize = uSize * uPixel * (2.2 + aSeed*2.6 + spark*3.0) * (16.0 / -mv.z);
      float h = smoothstep(-5.0, 5.0, p.y + aSeed*3.0 - 1.5);
      vColor = mix(uViolet, uIce, h);
      // a few sparks run blue, and more of them catch it in flight
      vec3 blue = vec3(0.49, 0.74, 1.0); // the accent, a light blue
      vColor = mix(vColor, blue, spark*0.9 + fly*step(0.82, aSeed)*1.8);
      vColor = mix(vColor, vec3(1.0), push*4.0);
      vA = (0.3 + aSeed*0.45) * clamp(1.0 - (-mv.z - 22.0)/40.0, 0.12, 1.0) * mix(dens(f), dens(t), k) * (1.0 + fly*1.5);
    }`,
  fragmentShader: `
    uniform float uAlpha;
    varying vec3 vColor; varying float vA;
    void main(){
      float r = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, r);
      gl_FragColor = vec4(vColor, a*a*vA*uAlpha);
    }`
});
const points = new THREE.Points(geo, mat);
points.frustumCulled = false;
scene.add(points);

/* the descent path, drawn on the loss surface */
const pg = new THREE.BufferGeometry();
pg.setAttribute('position', new THREE.Float32BufferAttribute(path, 3));
const idx = new Float32Array(path.length / 3).map((_, i) => i / (path.length / 3));
pg.setAttribute('aI', new THREE.BufferAttribute(idx, 1));
const pathU = { uHead: { value: 0 }, uAlpha: { value: 0 }, uPixel: uniforms.uPixel };
const pathMat = new THREE.ShaderMaterial({
  uniforms: pathU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aI; uniform float uHead, uPixel; varying float vA;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
      float behind = uHead - aI; vA = step(0.0, behind) * (0.25 + 0.75*exp(-behind*10.0));
      float head = smoothstep(0.012, 0.0, abs(behind));
      gl_PointSize = uPixel*(3.0 + head*16.0)*(16.0 / -mv.z); }`,
  fragmentShader: `uniform float uAlpha; varying float vA;
    void main(){ float r = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,r);
      gl_FragColor = vec4(vec3(1.0), a*vA*uAlpha); }`
});
const pathPts = new THREE.Points(pg, pathMat);
pathPts.frustumCulled = false;
scene.add(pathPts);

/* ---------- size ---------- */
const size = () => {
  const w = innerWidth, h = innerHeight, dpr = Math.min(phone ? 1.5 : 1.75, devicePixelRatio || 1);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  uniforms.uAspect.value = w / h; uniforms.uPixel.value = dpr * Math.min(1.25, h / 900);
};
size(); addEventListener('resize', size);

/* ---------- scroll → shape ---------- */
const secs = [...document.querySelectorAll('[data-field]')].map(el => ({ el, f: el.dataset.field }));
const idOf = f => Math.max(0, SHAPES.indexOf(f === 'off' ? 'stars' : f));
// dense shapes only where nothing has to be read over them; quiet space everywhere else
const alphaOf = f => ({ off: 0, stars: 0.55, landscape: 0.42, layers: 0.62, cloud: 0.85, ring: 0.8, sphere: 0.72, funnel: 0.7, bars: 0.75 })[f] * (phone && ['layers', 'sphere', 'funnel', 'bars'].includes(f) ? 0.5 : 1) || (f === 'off' ? 0 : 0.5);
let state = { from: 0, to: 0, prog: 0, alpha: 1, land: 0 };
const readScroll = () => {
  const vh = innerHeight, c = vh * 0.5;
  const rects = secs.map(s => s.el.getBoundingClientRect());
  let i = rects.findIndex(r => r.top <= c && r.bottom > c);
  if (i < 0) { i = 0; rects.forEach((r, k) => { if (r.top <= c && r.height > 0) i = k; }); }
  const cur = secs[i], next = secs[i + 1];
  let from = cur.f, to = cur.f, prog = 0;
  if (next) { // morph across the last 0.7 screen of a section
    const r = rects[i];
    const p = Math.min(1, Math.max(0, (c - (r.bottom - vh * 0.7)) / (vh * 0.7)));
    if (p > 0) { to = next.f; prog = p; }
  }
  const al = alphaOf(from) + (alphaOf(to) - alphaOf(from)) * prog;
  const land = (from === 'landscape' ? 1 - prog : 0) + (to === 'landscape' ? prog : 0);
  return { from: idOf(from), to: idOf(to), prog, alpha: al, land };
};

let mx = 9, my = 9, tmx = 9, tmy = 9;
addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });
document.addEventListener('pointerleave', () => { tmx = 9; tmy = 9; });

/* ---------- loop ---------- */
let t0 = performance.now(), visible = true, raf = 0, last = 0;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
const frame = now => {
  raf = 0;
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  const target = readScroll();
  // follow the scroll, eased; snap when the pair changes so nothing jumps
  if (target.from !== state.from || target.to !== state.to) {
    const shown = state.prog < 0.5 ? state.from : state.to;
    state.prog = shown === target.to ? 1 : 0;
    state.from = target.from; state.to = target.to;
  }
  const e = reduce ? 1 : 1 - Math.pow(0.001, dt);
  state.prog += (target.prog - state.prog) * e;
  state.alpha += (target.alpha - state.alpha) * e;
  state.land += (target.land - state.land) * e;
  uniforms.uFrom.value = state.from; uniforms.uTo.value = state.to; uniforms.uProg.value = state.prog;
  uniforms.uAlpha.value = state.alpha;
  const time = reduce ? 0 : (now - t0) / 1000;
  uniforms.uTime.value = time;
  mx += ((tmx > 5 ? 9 : tmx) - mx) * 0.08; my += ((tmy > 5 ? 9 : tmy) - my) * 0.08;
  uniforms.uMouse.value.set(mx, my);
  pathU.uAlpha.value = state.land * state.alpha; pathU.uHead.value = reduce ? 1 : ((time * 0.11) % 1.25);
  pathPts.visible = state.land > 0.01;
  const px = Math.abs(mx) < 2 ? mx : 0, py = Math.abs(my) < 2 ? my : 0;
  camera.position.x += (px * 0.9 - camera.position.x) * 0.04;
  camera.position.y += (py * 0.6 - camera.position.y) * 0.04;
  camera.lookAt(0, 0, 0);
  points.visible = state.alpha > 0.01;
  if (points.visible || pathPts.visible) renderer.render(scene, camera);
  else renderer.clear();
  if (visible && !reduce) raf = requestAnimationFrame(frame);
};
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
if (reduce) { addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); }
kick();
document.documentElement.classList.add('field-on');
