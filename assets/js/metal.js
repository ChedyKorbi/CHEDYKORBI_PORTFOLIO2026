/* The liquid metal: one material that takes the shape of each field.
   Every <canvas data-metal="shape"> on the page is a window onto it. A single hidden WebGL canvas draws
   whichever windows are on screen and copies each picture into place, so ten objects cost one context.
   The shapes are baked by promo/mesh.py. Any of them can melt into a drop and set again as another.
   Without WebGL2, or if a shape fails to load, the page keeps its plain text: see .metal-on in site.css. */
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const phone = matchMedia('(max-width: 760px)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * k * (k * (6 * k - 15) + 10);
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const base = new URL('../metal/', import.meta.url);
const MAXL = 16, FREE = 10; // ten letters, then the loose drops that float behind them

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 P;layout(location=1) in vec4 N;
uniform float scale,time,camz,fov,aspect,size,ripple;uniform vec2 shift;uniform vec3 hit;uniform mat3 R;
uniform vec4 cen[${MAXL}];uniform vec4 mv[${MAXL}];uniform float melt[${MAXL}];uniform int ball;
out vec3 vN,vP,vQ;out float vO,vF;
float wob(vec3 p,float t){return sin(p.x*2.7+t*1.7+sin(p.y*2.1-t))*sin(p.y*3.1-t*1.3+p.z*1.4)*sin(p.z*2.6+t*1.1+p.x);}
vec3 blob(vec3 d,float r,float s){float q=min(1.,r*1.5);return d*r*(1.+q*(.135*wob(d*.99+s,time*.9)+.05*wob(d*1.98+2.+s,time*1.4)));} // small drops stay rounder
void main(){
  int l=ball>=0?ball:int(N.w*127.+.5);vec4 c=cen[l];float k=melt[l],s=float(l)*1.7;vec3 p=P.xyz*(ball>=0?1.:scale),n=normalize(N.xyz);
  vQ=p;vF=ball>=0?0.:N.z;vec3 q=p-c.xyz;if(ball>=0){q=normalize(P.xyz);}
  vec3 d=normalize(q+vec3(1e-5)),a=normalize(abs(d.y)<.9?cross(d,vec3(0,1,0)):cross(d,vec3(1,0,0))),b=cross(d,a);
  vec3 o=blob(d,c.w,s),oa=blob(normalize(d+a*.03),c.w,s),ob=blob(normalize(d+b*.03),c.w,s),nb=normalize(cross(oa-o,ob-o));nb*=sign(dot(nb,d));
  if(ball>=0){float g=smoothstep(.45,1.,k);p=c.xyz+o*g;n=nb;vO=1.;}
  else{float w=.5+.5*sin(q.x*3.1+q.y*2.3+s+time);float kk=smoothstep(0.,1.,clamp(k*1.5-.5*w,0.,1.)),m=4.*kk*(1.-kk);
    p=c.xyz+mix(q,o*.95,kk);p+=d*wob(q*2.2/max(c.w,.3)+s,time*2.4)*.10*m*c.w;n=normalize(mix(n,nb,smoothstep(.1,.9,kk)));vO=mix(P.w,1.,kk);}
  float h=length(p.xy-hit.xy),e=exp(-h*h*9.)*ripple;p.z+=e*.16;n=normalize(n+vec3((p.xy-hit.xy)*e*2.6,0.));
  vec3 cc=c.xyz;float ca=cos(mv[l].w),sa=sin(mv[l].w);vec3 u=p-cc;u.xz=mat2(ca,-sa,sa,ca)*u.xz;n.xz=mat2(ca,-sa,sa,ca)*n.xz;p=u+cc+mv[l].xyz;
  p=R*p*size;n=R*n;vN=n;vP=p;
  float z=camz-p.z;gl_Position=vec4(p.x/(fov*aspect)+shift.x*z,p.y/fov+shift.y*z,(z-camz*.92)*.9,z);}`;

const FS = `#version 300 es
precision highp float;in vec3 vN,vP,vQ;in float vO,vF;out vec4 O;uniform sampler2D vid;uniform float scr;uniform vec4 crop;uniform vec2 half_;uniform vec3 acc,metal;uniform float time,camz,fade,sweep;uniform vec2 light;
vec2 rt(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
float bx(vec2 p,vec2 h,float s){vec2 a=smoothstep(h+s,h-s,abs(p));return a.x*a.y;}
vec3 env(vec3 r){vec3 c=mix(vec3(.010,.011,.013),vec3(.050,.054,.062),smoothstep(-.4,1.,r.y));
  if(r.y>.02){vec2 q=r.xz/r.y;c+=vec3(1.,.985,.96)*2.7*bx(q-vec2(.1,.35),vec2(1.15,.34),.10);c+=vec3(1.,.985,.96)*bx(q-vec2(-.2,-1.5),vec2(1.5,.16),.12);}
  if(r.x>.02){vec2 q=r.yz/r.x;c+=vec3(.93,.97,1.)*2.2*bx(q-vec2(.25,.55),vec2(1.0,.12),.05)+vec3(.93,.97,1.)*.7*bx(q-vec2(.25,1.05),vec2(1.0,.05),.04);}
  if(r.x<-.02){vec2 q=r.yz/-r.x;c+=acc*3.0*bx(q-vec2(.1,.35),vec2(1.1,.22),.10)+acc*1.6*bx(q-vec2(.2,-.8),vec2(1.,.30),.2);}
  c+=mix(vec3(.5),acc,.6)*.20*exp(-abs(r.y+.02)*14.);
  if(r.z>.05){vec2 q=r.xy/r.z;c+=vec3(.96,.98,1.)*(.10+.42*smoothstep(-.7,.9,q.y))*bx(q-vec2(0,.25),vec2(1.7,1.1),.6);
    float s=mod(sweep,4.8)-2.4;c+=vec3(1.5)*bx(rt(q,.45)-vec2(s,0),vec2(.13,3.),.10);
    c+=mix(vec3(1.),acc,.35)*.42*exp(-dot(q-light,q-light)*2.2);}
  return c;}
void main(){vec3 n=normalize(vN),rd=normalize(vP-vec3(0,0,camz));if(dot(n,rd)>0.)n=normalize(n-rd*dot(n,rd)*1.02);
  float f=pow(1.-max(dot(n,-rd),0.),5.);vec3 r=reflect(rd,n);r.yz=rt(r.yz,.11);
  vec3 c=env(r)*mix(metal,vec3(1.),f)*vO+metal*.018*(n.y*.5+.5);
  if(scr>0.){vec2 u=vQ.xy/half_*.5+.5;u.y=1.-u.y;float on=smoothstep(.80,.97,vF)*scr;vec3 s=pow(texture(vid,crop.xy+clamp(u,0.,1.)*crop.zw).rgb,vec3(2.2));c=mix(c,s*1.04+env(r)*(.014+.25*f),on);}
  vec3 h=max(c-.72,0.);c=min(c,.72)+h/(1.+h*2.6);c=pow(max(c,0.),vec3(1./2.2));O=vec4(c*fade,fade);}`;

/* ---------- the shared renderer ---------- */
const view = document.createElement('canvas');
const slots = [...document.querySelectorAll('canvas[data-metal]')];
let gl = null, U = {}, ballMesh = null;
const meshes = new Map();

const start = () => {
  gl = slots.length && 'DecompressionStream' in window && view.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('metal', gl.getProgramInfoLog(p)); return false; }
  gl.useProgram(p); gl.enable(gl.DEPTH_TEST);
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; U[nm.replace('[0]', '')] = gl.getUniformLocation(p, nm); }
  ballMesh = sphere(phone ? 30 : 44);
  return true;
};
const upload = (pos, nor, idx, o) => {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [pos, nor].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, i ? gl.BYTE : gl.SHORT, true, 0, 0); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
  return { vao, n: idx.length, ...o };
};
function sphere(m) { // a cube blown up into a ball, evenly divided
  const P = [], I = [];
  for (let f = 0; f < 6; f++) for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) {
    const u = Math.tan((i / m * 2 - 1) * Math.PI / 4), v = Math.tan((j / m * 2 - 1) * Math.PI / 4), s = f & 1 ? 1 : -1;
    const d = f < 2 ? [s, u, v] : f < 4 ? [u, s, v] : [u, v, s], l = Math.hypot(...d);
    P.push(...d.map(x => Math.round(x / l * 32767)), 32767);
    if (i < m && j < m) { const a = f * (m + 1) ** 2 + i * (m + 1) + j; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); }
  }
  const pos = new Int16Array(P); return upload(pos, new Int8Array(P.map(x => x >> 8)), new Uint16Array(I), { scale: 1 });
}
const SW = 1.5, SH = SW * 9 / 16;
function slab() { // a rounded screen: a face in rings, then a half-round edge
  const P = [], Nn = [], I = [], M = 128, r = .034, R = .085, prof = [];
  for (let i = 0; i <= 10; i++) prof.push([i / 10, 0]); for (let i = 1; i < 12; i++) prof.push([1, i / 12 * Math.PI]); for (let i = 10; i >= 0; i--) prof.push([i / 10, Math.PI]);
  const rim = []; for (let j = 0; j < M; j++) { const q = Math.floor(j / 32), a = (q + (j % 32) / 31) * Math.PI / 2, sx = [1, -1, -1, 1][q], sy = [1, 1, -1, -1][q]; rim.push([sx * (SW - R), sy * (SH - R), Math.cos(a), Math.sin(a)]); }
  prof.forEach(([s, a]) => rim.forEach(([cx, cy, nx, ny]) => { const e = R - r + r * Math.sin(a), k = s; P.push((cx + nx * e) * k, (cy + ny * e) * k, r * Math.cos(a), 1); Nn.push(nx * Math.sin(a), ny * Math.sin(a), Math.cos(a), 0); }));
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, a + M, b, b, a + M, b + M); }
  const sc = SW * 1.01;
  return upload(new Int16Array(P.map((v, i) => Math.round((i % 4 === 3 ? v : v / sc) * 32767))), new Int8Array(Nn.map(v => Math.round(v * 127))), new Uint16Array(I), { scale: sc, L: 1, cen: new Float32Array([0, 0, 0, .86]) });
}
const load = name => {
  if (name === 'screen') { if (!meshes.has(name)) meshes.set(name, Promise.resolve(slab())); return meshes.get(name); }
  if (name === 'drop') return Promise.resolve({ n: 0, scale: 1, L: 1, cen: new Float32Array([0, 0, 0, .86]) });
  if (!meshes.has(name)) meshes.set(name, fetch(new URL(name + '.bin', base)).then(async r => {
    if (!r.ok) throw new Error(name + ' ' + r.status);
    const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), h = new DataView(b);
    const nv = h.getUint32(0, true), nt = h.getUint32(4, true), scale = h.getFloat32(8, true), L = h.getFloat32(12, true);
    let o = 16; const cen = new Float32Array(b, o, L * 4); o += L * 16;
    const pos = new Int16Array(b, o, nv * 4); o += nv * 8; const nor = new Int8Array(b, o, nv * 4); o += nv * 4;
    return upload(pos, nor, new Uint16Array(b, o, nt * 3), { scale, L, cen });
  }));
  return meshes.get(name);
};

/* ---------- a window onto the metal ---------- */
const LOOK = { screen: [-.16, .07, .02, 1, 0], // resting angle, sway, tilt, size, how much of the field's colour the metal takes
  name: [-.10, .10, .03, 1, 0], drop: [0, 0, 0, .95, 0], flask: [0, .7, .12, 1.02, .1], burger: [0, .7, .10, .98, .5], coins: [.45, .45, .12, .98, .6],
  lungs: [-.25, .5, .06, 1.02, .35], hoop: [-.3, .6, .20, 1.0, .5], car: [.35, .6, .26, .92, .5], pages: [-.35, .45, .08, 1, .2], volute: [-.35, .55, .12, 1.0, .3], drone: [.4, .7, .30, .92, .2], report: [-.35, .45, .06, 1, .2]
};
const make = cv => {
  const d = cv.dataset, L = MAXL;
  const s = {
    cv, cx: cv.getContext('2d'), name: d.metal, mesh: null, next: null, acc: lin(d.acc || '#7db9ff'), accT: null, on: false, w: 0, h: 0,
    k: new Float32Array(L).fill(1), goal: 1, t0: 0, from: 1, dur: 1.1, stag: 0, vis: 0,
    yaw: 0, vy: 0, pitch: 0, px: 0, py: 0, tx: 0, ty: 0, rip: 0, drag: null, spin: 0, spread: 0, seed: slots.indexOf(cv) * 1.9,
    fit: +(d.fit || 1), hero: d.metal === 'name', look: LOOK[d.metal].slice()
  };
  const turn = (e, down) => {
    const r = cv.getBoundingClientRect(); s.tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1.4, 1.4); s.ty = clamp(1 - (e.clientY - r.top) / r.height * 2, -1.4, 1.4);
    if (s.drag !== null && !down) { s.vy += (e.clientX - s.drag) * .0016; s.drag = e.clientX; }
  };
  const zone = d.zone ? cv.closest(d.zone) : cv;
  if (!reduce) {
    if (fine) { zone.addEventListener('pointermove', turn, { passive: true }); zone.addEventListener('pointerenter', () => { s.over = 1; }); zone.addEventListener('pointerleave', () => { s.over = 0; s.tx = s.ty = 0; }); }
    if (!s.hero) {
      cv.addEventListener('pointerdown', e => { s.drag = e.clientX; s.moved = e.clientX; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', e => turn(e), { passive: true });
      const end = e => { if (s.drag !== null) { if (Math.abs(e.clientX - s.moved) >= 5) s.moved = null; else if (e.type === 'pointerup' && !cv.closest('.reel-pin')) s.pulse(); } s.drag = null; };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      cv.addEventListener('click', e => { if (s.moved === null) { e.stopPropagation(); e.preventDefault(); } });
    }
  }
  s.to = (goal, dur = 1.1, stag = 0) => { s.from = s.k.slice(); s.goal = goal; s.t0 = performance.now(); s.dur = dur; s.stag = stag; };
  s.pulse = () => { if (s.goal === 0 && s.mesh && s.mesh.n) { s.to(1, .55, s.stag * .4); s.back = true; } };
  s.become = (name, acc, media) => { s.want = name; if (acc) s.accT = lin(acc); load(name).then(m => { if (s.want === name && !(s.name === name && s.media === media && !s.next)) { s.next = { m, name, media }; if (s.goal !== 1) s.to(1, .46); } }).catch(() => {}); };
  s.size = () => { const r = cv.getBoundingClientRect(), dp = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2); let q = Math.min(1, Math.sqrt((phone ? 1.2e6 : 3.2e6) / Math.max(1, r.width * r.height * dp * dp))); q *= qual; s.w = Math.round(r.width * dp * q); s.h = Math.round(r.height * dp * q); if (s.w && (cv.width !== s.w || cv.height !== s.h)) { cv.width = s.w; cv.height = s.h; }
    if (d.box) { const b = zone.querySelector(d.box).getBoundingClientRect(); s.frame = { u: 3.24 / b.width, x: ((b.left + b.width / 2 - r.left) / r.width) * 2 - 1, y: 1 - ((b.top + b.height / 2 - r.top) / r.height) * 2, h: r.height }; } };
  return s;
};

/* the product itself, playing on the face of the slab */
let tex = null;
const screen = s => {
  const el = s.media, on = s.name === 'screen' && el; let ok = false;
  if (on) {
    const vid = el.tagName === 'VIDEO', w = vid ? el.videoWidth : el.naturalWidth, h = vid ? el.videoHeight : el.naturalHeight, src = vid && el.readyState < 2 ? el.still : el;
    if (vid && el.paused && !reduce) { el.preload = 'auto'; el.play().catch(() => {}); }
    if (src && (src === el ? w : src.complete && src.naturalWidth)) {
      if (!tex) { tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); }
      if (s.tex !== src || src.tagName === 'VIDEO') { try { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); s.tex = src; } catch (e) { return gl.uniform1f(U.scr, 0); } }
      const W = src === el ? w : src.naturalWidth, H = src === el ? h : src.naturalHeight, a = W / H, A = 16 / 9, px = parseFloat(getComputedStyle(el).objectPosition) / 100 || .5;
      if (el.crop) gl.uniform4fv(U.crop, el.crop); else a > A ? gl.uniform4f(U.crop, (1 - A / a) * px, 0, A / a, 1) : gl.uniform4f(U.crop, 0, (1 - a / A) / 2, 1, a / A); ok = true;
    }
  }
  s.scr = ok ? Math.min(1, (s.scr || 0) + .06) : 0; gl.uniform2f(U.half_, SW, SH); gl.uniform1f(U.scr, s.scr * clamp(1.25 - 1.5 * s.k[0]));
};

const glow = document.createElement('canvas'); glow.width = 160; glow.height = 100; const gx = glow.getContext('2d');
const mv = new Float32Array(MAXL * 4), kk = new Float32Array(MAXL), R = new Float32Array(9);
const draw = (s, now, dt) => {
  if (!s.mesh || !s.w) return;
  const t = now / 1000 + s.seed, m = s.mesh, k = clamp((now - s.t0) / 1000 / s.dur), L = m.L; let top = 0;
  for (let i = 0; i < MAXL; i++) { const a = s.stag * i, q = ease(clamp(((now - s.t0) / 1000 - a) / s.dur)); s.k[i] = s.from.length ? s.from[i] + (s.goal - s.from[i]) * q : 1 + (s.goal - 1) * q; if (i < L) top = Math.max(top, Math.abs(s.k[i] - s.goal)); }
  if (top < .001) {
    if (s.goal === 1 && s.next) { s.mesh = s.next.m; s.name = s.next.name; s.media = s.next.media; s.tex = 0; s.look = LOOK[s.name].slice(); s.next = null; s.k.fill(1); if (s.mesh.n) s.to(0, .9); }
    else if (s.goal === 1 && s.back) { s.back = false; s.to(0, .9, s.stag * 1.4); }
  }
  if (s.accT) { const e = 1 - Math.exp(-dt * 4); s.acc = s.acc.map((v, i) => v + (s.accT[i] - v) * e); }
  const e = 1 - Math.exp(-dt * 5); s.px += (s.tx - s.px) * e; s.py += (s.ty - s.py) * e; s.rip += (((s.hero && s.over) ? 1 : 0) - s.rip) * e;
  s.vy *= Math.exp(-dt * 2.2); s.spin += s.vy * dt * 60; if (s.drag === null) s.spin *= Math.exp(-dt * .35);
  s.vis += (1 - s.vis) * (1 - Math.exp(-dt * 6));
  const [r0, sway, tilt, sz, tint] = s.look, sc = reduce ? 0 : 1;
  const yaw = r0 + sway * Math.sin(t * .55) * sc + s.px * (s.hero ? .28 : .55) + s.spin, pit = tilt + .03 * Math.sin(t * .8) * sc - s.py * (s.hero ? .16 : .22);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
  R.set([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
  const asp = s.w / s.h, box = s.hero ? [1.62, .80] : [1.5, 1.16], cam = 6, F = s.frame, fov = F ? F.h / 2 * F.u / cam : Math.max(box[1], box[0] / asp) / cam / s.fit, ox0 = F ? F.x : 0, oy0 = F ? F.y : 0;
  for (let i = 0; i < MAXL; i++) {
    const c = i * 4, f = s.spread, ox = m.cen[c] || 0, oy = m.cen[c + 1] || 0, h = Math.sin(i * 7.7 + 1), g = Math.cos(i * 4.1);
    const air = s.hero ? s.k[i] : 0; // letters arrive as droplets and drift apart as the page leaves
    mv[c] = ox * f * .55 + h * f * .25 + h * .22 * air; mv[c + 1] = oy * f * .5 + f * .55 * (.4 + Math.abs(g)) + (.018 * Math.sin(t * 1.1 + i * .8) * sc) * (s.hero ? 1 : 0) - g * .34 * air; mv[c + 2] = f * (1.2 * g) + .5 * air * h; mv[c + 3] = f * h * 2.2;
    kk[i] = clamp(s.k[i] + (s.hero ? clamp(f * 1.6 - .25 - .05 * i) : 0));
  }
  if (view.width < s.w || view.height < s.h) { view.width = Math.max(view.width, s.w); view.height = Math.max(view.height, s.h); }
  gl.viewport(0, view.height - s.h, s.w, s.h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, view.height - s.h, s.w, s.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const f1 = (n, v) => gl.uniform1f(U[n], v);
  f1('time', reduce ? 3 : t); f1('sweep', reduce ? 1.4 : t * .55); f1('camz', cam); f1('fov', fov); f1('aspect', asp); f1('size', sz * (s.hero ? 1 : .94 + .06 * s.vis)); f1('fade', s.vis); f1('scale', m.scale); f1('ripple', s.rip * sc);
  gl.uniform2f(U.shift, ox0, oy0); gl.uniform2f(U.light, s.px * 1.1, .2 + s.py * .9); gl.uniform3f(U.hit, (s.px - ox0) * fov * cam * asp, (s.py - oy0) * fov * cam, 0); gl.uniformMatrix3fv(U.R, false, R);
  gl.uniform3fv(U.acc, s.acc); const big = Math.max(...s.acc); gl.uniform3fv(U.metal, [.93, .94, .96].map((v, i) => v + (.35 + .65 * s.acc[i] / big - v) * tint));
  const cen = m.cen.length < MAXL * 4 ? (m.full || (m.full = (() => { const c = new Float32Array(MAXL * 4); c.set(m.cen); return c; })())) : m.cen;
  if (s.hero) for (let i = FREE; i < MAXL; i++) { // loose drops, placed across the whole canvas and nearer or further than the name
    const c = i * 4, j = i - FREE, [x, y, z, rad] = [[-.80, .52, -1.5, .15], [.84, .60, -.8, .11], [-.66, -.62, .5, .085], [.70, -.46, -2.2, .20], [-.93, -.12, -2.6, .13], [.38, .84, -1.8, .07]][j];
    const g = 1 - z / cam; cen[c + 3] = rad * clamp(s.vis * 1.4 - j * .08) * (phone ? .7 : 1); kk[i] = 1;
    mv[c] = (x - ox0 + s.px * .05 * (1 + z)) * fov * cam * asp * g + .05 * Math.sin(t * .4 + j * 2); mv[c + 1] = (y - oy0 + s.spread * (.7 + .3 * j)) * fov * cam * g + .09 * Math.sin(t * .5 + j * 1.3); mv[c + 2] = z; mv[c + 3] = t * .15;
  }
  gl.uniform4fv(U.cen, cen); gl.uniform4fv(U.mv, mv); screen(s); gl.uniform1fv(U.melt, kk);
  if (m.n) { gl.uniform1i(U.ball, -1); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
  gl.bindVertexArray(ballMesh.vao);
  for (let i = 0; i < (s.hero ? MAXL : L); i++) if (i < L || i >= FREE) if (kk[i] > .46) { gl.uniform1i(U.ball, i); gl.drawElements(gl.TRIANGLES, ballMesh.n, gl.UNSIGNED_SHORT, 0); }
  const x = s.cx; x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(view, 0, 0, s.w, s.h, 0, 0, s.w, s.h);
  gx.globalCompositeOperation = 'copy'; gx.drawImage(s.cv, 0, 0, 160, 100); // a soft bloom, from a thumbnail of itself
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = .10; x.imageSmoothingQuality = 'high'; x.drawImage(glow, 0, 0, s.w, s.h); x.globalCompositeOperation = 'source-over';
};

/* ---------- run ---------- */
let raf = 0, last = 0, slow = 0, qual = 1; // a machine that cannot keep up gets fewer pixels, not fewer frames
 const live = [];
const frame = now => {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; raf = 0; let any = false;
  live.forEach(s => { if (s.on) { any = true; draw(s, now, dt); } });
  slow = any && dt > .027 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 50 && qual > .45) { qual *= .75; slow = 0; live.forEach(s => s.on && s.size()); }
  if (any && !reduce && !document.hidden) raf = requestAnimationFrame(frame);
};
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
const still = s => { s.k.fill(s.mesh.n ? 0 : 1); s.from = s.k.slice(); s.goal = s.k[0]; s.vis = 1; s.size(); draw(s, performance.now(), 1); }; // reduced motion: one finished picture

/* the stage is laid out before the page's own scroll scenes measure anything */
let stage = null;
const layStage = () => {
  const grid = document.querySelector('.wk-grid'); if (!grid || reduce) return;
  const cards = [...grid.querySelectorAll('.wk')], el = (t, c) => Object.assign(document.createElement(t), { className: c });
  const track = el('div', 'reel'), pin = el('div', 'reel-pin'), canvas = el('canvas', 'metal reel-metal'), spot = el('div', 'reel-spot'), rail = el('nav', 'reel-rail');
  Object.assign(canvas.dataset, { metal: 'drop', zone: '.reel-pin', box: '.reel-spot', cursor: 'Open' }); canvas.setAttribute('aria-hidden', 'true'); rail.setAttribute('aria-label', 'Projects');
  const bars = cards.map(c => { const b = el('button', ''); b.type = 'button'; b.setAttribute('aria-label', c.querySelector('h3').textContent.trim()); rail.append(b); return b; });
  track.style.setProperty('--n', cards.length); grid.replaceWith(track); track.append(pin); pin.append(canvas, spot, grid, rail); slots.push(canvas);
  root.classList.add('reel-on'); stage = { track, pin, canvas, cards, bars };
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
};
const go = () => {
  if (!start()) { root.classList.add('metal-off'); return; }
  root.classList.add('gl');
  layStage();
  const wake = s => {
    if (s.asked) return; s.asked = true;
    load(s.name).then(m => {
      s.mesh = m; s.size(); s.cv.classList.add('set'); if (s.hero) root.classList.add('metal-on');
      if (reduce) return still(s);
      s.k.fill(1); s.from = s.k.slice(); s.ready = true; if (s.seen) s.open();
    }).catch(() => { if (s.hero) root.classList.add('metal-off'); s.cv.remove(); });
  };
  const near = new IntersectionObserver(es => es.forEach(e => { const s = live.find(x => x.cv === e.target); s.on = e.isIntersecting; if (s.on) { wake(s); s.size(); if (s.ready) kick(); else if (reduce && s.mesh) still(s); } }), { rootMargin: '25% 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const s = live.find(x => x.cv === e.target); s.seen = true; if (s.ready) s.open(); seen.unobserve(e.target); }), { threshold: .3 });
  slots.forEach(cv => {
    const s = make(cv); live.push(s); cv.metal = s;
    s.open = () => { if (s.opened) return; if (s.hero && !root.classList.contains('intro')) return setTimeout(s.open, 60); s.opened = true; if (s.mesh.n) setTimeout(() => s.to(0, s.hero ? 1.5 : 1.25, s.hero ? .085 : 0), s.hero ? 350 : 120); s.stag = s.hero ? .085 : 0; kick(); };
    near.observe(cv); seen.observe(cv);
  });
  addEventListener('resize', () => live.forEach(s => { if (s.on) { s.size(); reduce ? s.mesh && still(s) : kick(); } }));
  document.addEventListener('visibilitychange', () => { last = performance.now(); if (!document.hidden) kick(); });

  /* the hero: the letters come apart into droplets as the page moves on; a click melts and resets them */
  const hero = live.find(s => s.hero), sec = hero && hero.cv.closest('section');
  if (hero && !reduce) {
    const leave = () => { hero.spread = Math.pow(clamp((scrollY - innerHeight * .06) / (sec.offsetHeight * .85)), 1.3); };
    addEventListener('scroll', leave, { passive: true }); leave();
    sec.addEventListener('click', e => { if (!e.target.closest('a,button')) hero.pulse(); });
  }

  /* the projects, as in the film: the metal takes the shape of the field, then opens into a screen
     with the product playing on it while the facts arrive. One stage, two beats per project. */
  if (stage) {
    const { track, cards, bars } = stage, ms = stage.canvas.metal, BEAT = [.42, .58]; let cur = -1, media = cards.map(c => { const v = c.querySelector('.wp-media video,.wp-media img'); if (c.dataset.crop) v.crop = c.dataset.crop.split(' ').map(Number); if (c.dataset.screen) { const i = new Image(); i.src = c.dataset.screen; return i; } if (v.poster) { v.still = new Image(); v.still.src = v.poster; } else v.loading = 'eager'; return v; });
    const count = el => el.querySelectorAll('dd').forEach(dd => {
      const full = dd.dataset.full || (dd.dataset.full = dd.textContent), g = /^(\d[\d,]*)(\.\d+)?(%| ft)?$/.exec(full); if (!g || dd.busy) return;
      const v = parseFloat(full.replace(/,/g, '')), n = g[2] ? g[2].length - 1 : 0, t0 = performance.now() + 380; dd.busy = true;
      const step = t => { const k = clamp((t - t0) / 900), e = 1 - Math.pow(1 - k, 4); dd.textContent = k < 1 ? (v * e).toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n }) + (g[3] || '') : full; if (k < 1) requestAnimationFrame(step); else dd.busy = false; }; requestAnimationFrame(step);
    });
    const set = id => {
      if (id === cur) return; const i = id >> 1, open = id & 1, c = cards[i], was = cur >> 1; cur = id;
      cards.forEach((x, j) => { x.classList.toggle('is', j === i); x.classList.toggle('was', j < i); x.classList.toggle('open', j === i && !!open); });
      stage.pin.style.setProperty('--acc', c.dataset.tone); bars.forEach((b, j) => b.toggleAttribute('aria-current', j === i));
      if (was !== i && was >= 0 && media[was].pause) media[was].pause();
      if (open) { ms.become('screen', c.dataset.tone, media[i]); count(c); } else { ms.become(c.dataset.shape, c.dataset.tone); if (media[i].tagName === 'VIDEO') media[i].preload = 'auto'; }
      [cards[i], cards[i + 1]].forEach(x => x && load(x.dataset.shape).catch(() => {}));
    };
    const pos = () => { const r = track.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, .99999) * cards.length; };
    const read = () => { const p = pos(), i = Math.floor(p); set(i * 2 + (p - i > BEAT[0] ? 1 : 0)); bars.forEach((b, j) => b.style.setProperty('--p', clamp(p - j))); };
    const goTo = i => { const r = track.getBoundingClientRect(), y = r.top + scrollY + (r.height - innerHeight) * (i + BEAT[0] + .2) / cards.length; scrollTo({ top: y, behavior: 'smooth' }); };
    bars.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
    cards.forEach((c, i) => c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && !c.classList.contains('open')) goTo(i); }));
    stage.canvas.addEventListener('click', () => { if (ms.moved !== null) location.href = cards[cur >> 1].querySelector('h3 a').href; });
    addEventListener('scroll', read, { passive: true }); read();
  }

  /* the chapter: one object, a new field at every step of the scroll */
  const ch = document.querySelector('.fluid'), cs = ch && ch.querySelector('canvas').metal;
  if (cs) {
    const steps = [...ch.querySelectorAll('[data-shape]')]; let cur = -1;
    const set = i => { if (i === cur) return; cur = i; steps.forEach((el, j) => { el.classList.toggle('is', j === i); el.classList.toggle('was', j < i); }); const d = steps[i].dataset; ch.style.setProperty('--acc', d.tone || '#7db9ff'); if (!reduce) cs.become(d.shape, d.tone || '#7db9ff'); };
    const read = () => { const r = ch.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight)); set(Math.min(steps.length - 1, Math.floor(p * steps.length))); ch.style.setProperty('--p', p); };
    if (!reduce) { addEventListener('scroll', read, { passive: true }); read(); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { steps.forEach(x => load(x.dataset.shape).catch(() => {})); o.disconnect(); } }, { rootMargin: '60% 0px' }).observe(ch); }
  }
};
go();
