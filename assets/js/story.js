// The scroll story, in 3D. The night is full of dots. Five of them are people
// who are free tonight: as you scroll they find each other, fly together, and
// become five little friends (a dot for a head, like the Huddle logo) around a
// glowing cafe table. They say hi, then the camera rises and the whole city is
// full of small groups. The real app screens float beside them, flat, no phone.
const THREE = window.__THREE__ || await import('./three.module.min.js');

const story = document.getElementById('story');
const stage = story.querySelector('.stage');
const canvas = document.getElementById('gl');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch { document.documentElement.classList.add('no-gl'); throw new Error('no webgl'); }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x12081a, 14, 40);
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);

scene.add(new THREE.HemisphereLight(0xcdb6ff, 0x2c1535, 1.3));
const key = new THREE.DirectionalLight(0xfff0dc, 2.4); key.position.set(-4, 7, 6); scene.add(key);
const lamp = new THREE.PointLight(0xffb347, 0, 7, 1.4); lamp.position.set(0, 1.6, 0); scene.add(lamp);
const rim = new THREE.PointLight(0xe85a88, 18, 14); rim.position.set(4, 3, -4); scene.add(rim);

// --- helpers -------------------------------------------------------------
const cl = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// --- the night of dots ----------------------------------------------------
const COLS = [0xfff6e6, 0xfff6e6, 0xfff6e6, 0xffc24d, 0xe85a88, 0x5fd39a, 0xb68cff, 0xff8a5b];
function dotField(n, spread, ySpread, size) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    pos.set([(rnd() - 0.5) * spread, (rnd() - 0.3) * ySpread, (rnd() - 0.7) * spread], i * 3);
    c.setHex(COLS[Math.floor(rnd() * COLS.length)]); col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
}
const sky = dotField(1600, 60, 26, 0.12); scene.add(sky);

// the city at the end: many small groups of dots, each joined by a thin line
const groups = new THREE.Group(); scene.add(groups);
const groupMat = new THREE.PointsMaterial({ size: 0.22, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
const groupLineMat = new THREE.LineBasicMaterial({ color: 0xffc24d, transparent: true, opacity: 0 });
{
  const pos = [], col = [], lp = [], c = new THREE.Color();
  for (let g = 0; g < 70; g++) {
    const a = rnd() * Math.PI * 2, r = 3.5 + rnd() * 16, cx = Math.cos(a) * r, cz = Math.sin(a) * r - 4, n = 3 + Math.floor(rnd() * 3);
    const pts = [];
    for (let i = 0; i < n; i++) { const b = (i / n) * Math.PI * 2 + rnd(); const p = [cx + Math.cos(b) * 0.35, -0.6, cz + Math.sin(b) * 0.35]; pts.push(p); pos.push(...p); c.setHex(COLS[3 + ((g + i) % 5)]); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < n; i++) lp.push(...pts[i], ...pts[(i + 1) % n]);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  groups.add(new THREE.Points(pg, groupMat));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  groups.add(new THREE.LineSegments(lg, groupLineMat));
}

// --- the cafe table -------------------------------------------------------
const table = new THREE.Group(); scene.add(table);
const clay = (hex, extra = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.55, metalness: 0, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), clearcoat: 0.25, ...extra });
{
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 64), clay(0xc98a5a, { roughness: 0.4, clearcoat: 0.6 })); top.position.y = 0.78; table.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.76, 24), clay(0x2c1535)); leg.position.y = 0.38; table.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.04, 40), clay(0x2c1535)); foot.position.y = 0.02; table.add(foot);
  const cupMat = clay(0xfff6e6, { roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.11, 20), cupMat);
    cup.position.set(Math.cos(a) * 0.55, 0.875, Math.sin(a) * 0.55); table.add(cup);
  }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 16), clay(0xfff6e6)); candle.position.y = 0.89; table.add(candle);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xffc24d, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flame.position.y = 1.02; flame.scale.setScalar(0.22); table.add(flame); table.userData.flame = flame;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ map: dotTex, color: 0xffb347, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01; table.add(pool); table.userData.pool = pool;
}

// --- five friends: a glowing dot for a head, a soft body, little arms ------
const FRIENDS = [
  { col: 0xffc24d, body: 0xfff6e6 }, { col: 0xe85a88, body: 0x8e4fa0 }, { col: 0x5fd39a, body: 0x3d8bd9 },
  { col: 0xb68cff, body: 0xff8a5b }, { col: 0xff8a5b, body: 0x2ba58a },
];
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2c1535 });
const friends = FRIENDS.map((f, i) => {
  const g = new THREE.Group(); scene.add(g);
  const seat = (i / 5) * Math.PI * 2 + Math.PI / 2;
  const body = new THREE.Group(); g.add(body);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.42, 8, 24), clay(f.body)); torso.position.y = 0.55; body.add(torso);
  const armGeo = new THREE.CapsuleGeometry(0.07, 0.3, 6, 12);
  const armL = new THREE.Mesh(armGeo, clay(f.body)), armR = new THREE.Mesh(armGeo, clay(f.body));
  armL.position.set(-0.3, 0.68, 0); armR.position.set(0.3, 0.68, 0); armL.rotation.z = 0.35; armR.rotation.z = -0.35;
  const pivotR = new THREE.Group(); pivotR.position.set(0.24, 0.82, 0); armR.position.set(0.08, -0.16, 0); pivotR.add(armR); body.add(armL, pivotR);
  const head = new THREE.Group(); g.add(head);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.23, 40, 30), clay(f.col, { emissive: new THREE.Color(f.col), emissiveIntensity: 0.25, roughness: 0.35 })); head.add(ball);
  const face = new THREE.Group(); head.add(face);
  const eyeGeo = new THREE.SphereGeometry(0.028, 12, 10);
  const e1 = new THREE.Mesh(eyeGeo, eyeMat), e2 = new THREE.Mesh(eyeGeo, eyeMat); e1.position.set(-0.075, 0.03, 0.212); e2.position.set(0.075, 0.03, 0.212); face.add(e1, e2);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24, Math.PI), eyeMat); smile.rotation.z = Math.PI; smile.position.set(0, -0.04, 0.205); face.add(smile);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: f.col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 })); scene.add(halo);
  const from = V(0.9 + (i - 2) * 1.35 + (rnd() - 0.5) * 0.8, 0.6 + ((i * 7) % 5) * 0.55, -1.5 - rnd() * 2.5);
  return { g, body, head, pivotR, halo, seat, from, wob: rnd() * 6 };
});
const linkGeo = new THREE.BufferGeometry(); linkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(30), 3));
const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: 0xffc24d, transparent: true, opacity: 0 })); scene.add(links);

// speech bubbles in the chat beat
function bubble(text, bg, fg) {
  const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = '700 44px "TikTok Sans", system-ui, sans-serif';
  const w = Math.ceil(g.measureText(text).width) + 56; c.width = w; c.height = 96;
  g.font = '700 44px "TikTok Sans", system-ui, sans-serif'; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, 80, 40); g.fill();
  g.beginPath(); g.moveTo(36, 76); g.lineTo(56, 76); g.lineTo(30, 96); g.fill();
  g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(text, 28, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(w / 420, 96 / 420, 1); s.material.opacity = 0; scene.add(s); return s;
}
const bubbles = [[0, 'Hi everyone 👋'], [2, 'Corner Café works'], [3, 'See you at 7:30']];
let bubbleSprites = [];

// the real app screens, flat, floating
const screens = [];
function cornerMask(w, h, r) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, c.width, c.height, (r / w) * 256); g.fill();
  return new THREE.CanvasTexture(c);
}

let W = 1, H = 1, narrow = false;
function resize() { W = stage.clientWidth; H = stage.clientHeight; narrow = W < 760; renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = narrow ? 50 : 36; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

const layers = [...stage.querySelectorAll('[data-in]')].map((el) => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
const pips = [...stage.querySelectorAll('.pips i')];
function layerFrame(p) {
  for (const { el, a, b } of layers) {
    const fi = a <= 0 ? 1 : seg(p, a, a + 0.04), fo = b >= 1 ? 1 : 1 - seg(p, b - 0.04, b), o = Math.min(fi, fo);
    el.style.opacity = o; el.style.transform = `translateY(${(1 - fi) * 28 - (1 - fo) * 28}px)`; el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
  }
  const step = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.6 ? 2 : p < 0.82 ? 3 : 4;
  pips.forEach((el, i) => el.classList.toggle('on', i === step));
}

let target = 0, prog = 0, clock = 0, last = performance.now(), running = true;
function measure() { const r = story.getBoundingClientRect(); target = cl(-r.top / Math.max(1, r.height - innerHeight)); }
addEventListener('scroll', measure, { passive: true }); measure(); prog = target;

const look = V(0, 1, 0), camPos = V(0, 1, 9), tmp = V(0, 0, 0);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  prog += (target - prog) * (reduce ? 1 : Math.min(1, dt * 6));
  const p = prog;
  pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;

  // phase weights
  const fly = ease(seg(p, 0.18, 0.40));        // dots fly to the table
  const grow = back(seg(p, 0.38, 0.48));       // bodies pop up under the dots
  const chat = seg(p, 0.60, 0.80);             // they say hi
  const rise = ease(seg(p, 0.82, 0.98));       // the camera rises over the city

  // camera
  const orbit = lerp(0, 0.9, ease(seg(p, 0.4, 0.82))) + pointer.x * 0.25;
  const dist = lerp(10, 5.6, fly) + rise * 3 + (narrow ? 3.2 * fly : 0), height = lerp(2.2, 2.4, fly) + rise * 9;
  camPos.set(Math.sin(orbit) * dist, height - pointer.y * 0.6, Math.cos(orbit) * dist);
  camera.position.lerp(camPos, 0.12);
  const sideways = narrow ? 0 : lerp(-2.0, -0.7, fly) * (1 - rise);
  const right = V(Math.cos(orbit), 0, -Math.sin(orbit));
  look.copy(V(0, lerp(narrow ? 2.4 : 1.4, narrow ? 2.1 : 1.0, fly) - rise * 1.2, 0)).addScaledVector(right, sideways);
  camera.lookAt(look);

  // sky drifts
  sky.rotation.y = clock * 0.01 + pointer.x * 0.05;
  sky.material.opacity = 0.8 - rise * 0.3;

  // table and lamp come on as the group arrives
  const tableOn = ease(seg(p, 0.34, 0.46));
  table.scale.setScalar(Math.max(0.001, tableOn)); table.position.y = (1 - tableOn) * -0.5;
  lamp.intensity = tableOn * 9 + Math.sin(clock * 9) * 0.4 * tableOn;
  table.userData.pool.material.opacity = tableOn * 0.35;
  table.userData.flame.scale.setScalar(0.2 + Math.sin(clock * 12) * 0.02);

  // friends
  const pos = linkGeo.attributes.position.array;
  friends.forEach((f, i) => {
    const sx = Math.cos(f.seat) * 1.35, sz = Math.sin(f.seat) * 1.35;
    const wander = V(Math.sin(clock * 0.5 + f.wob) * 0.6, Math.cos(clock * 0.4 + f.wob) * 0.4, Math.sin(clock * 0.3 + f.wob) * 0.4);
    const free = f.from.clone().add(wander);
    const seatHead = V(sx, 1.28, sz);
    const hp = free.lerp(seatHead, fly);
    hp.y += Math.sin(clock * 2 + f.wob) * 0.03 * (1 - fly) + Math.abs(Math.sin(clock * 3 + i)) * 0.03 * chat;
    f.head.position.copy(hp);
    f.head.lookAt(tmp.set(0, 1.2, 0).lerp(camera.position, 0.35 + 0.65 * (1 - fly)));
    f.halo.position.copy(hp); f.halo.scale.setScalar(lerp(1.2, 0.8, fly) * (0.9 + 0.1 * Math.sin(clock * 3 + i)));
    f.halo.material.opacity = lerp(0.85, 0.35, grow) * (1 - rise * 0.5);
    const gs = Math.max(0.001, grow);
    f.body.position.set(sx, 0, sz); f.body.scale.set(gs, gs, gs);
    f.body.lookAt(tmp.set(0, 0, 0));
    // the one who says hi waves
    const wave = i === 0 || i === 3 ? Math.sin(clock * 9 + i) * 0.5 * Math.sin(Math.PI * cl(chat * 1.2 - (i === 3 ? 0.4 : 0))) : 0;
    f.pivotR.rotation.z = -0.35 - (i === 0 || i === 3 ? 2.2 * Math.sin(Math.PI * cl(chat * 1.2 - (i === 3 ? 0.4 : 0))) : 0) + wave;
    const j = (i + 1) % 5, a = friends[j].head.position;
    pos.set([hp.x, hp.y, hp.z, lerp(hp.x, a.x, 1), lerp(hp.y, a.y, 1), lerp(hp.z, a.z, 1)], i * 6);
  });
  linkGeo.attributes.position.needsUpdate = true;
  links.material.opacity = seg(p, 0.26, 0.36) * (1 - seg(p, 0.44, 0.52)) * 0.9;

  // bubbles
  bubbleSprites.forEach((b, k) => {
    const f = friends[bubbles[k][0]], o = seg(chat, k * 0.25, k * 0.25 + 0.12) * (1 - seg(p, 0.8, 0.84));
    b.position.copy(f.head.position).add(V(0, 0.42 + k * 0.08 + o * 0.08, 0)); b.material.opacity = o;
  });

  // screens: post, group, chat
  const sw = [seg(p, 0.16, 0.2) * (1 - seg(p, 0.36, 0.4)), seg(p, 0.38, 0.42) * (1 - seg(p, 0.58, 0.62)), seg(p, 0.6, 0.64) * (1 - seg(p, 0.8, 0.84))];
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion), cr = V(1, 0, 0).applyQuaternion(camera.quaternion), cu = V(0, 1, 0).applyQuaternion(camera.quaternion);
  screens.forEach((s, i) => {
    const o = sw[i];
    s.position.copy(camera.position).addScaledVector(fwd, 5.5).addScaledVector(cr, narrow ? 0.95 : 2.05).addScaledVector(cu, (narrow ? -1.95 : -0.05) + Math.sin(clock * 0.9 + i) * 0.04 - (1 - o) * 0.3);
    s.quaternion.copy(camera.quaternion); s.rotateY(narrow ? -0.15 : -0.32); s.rotateX(0.04);
    s.material.opacity = o; s.visible = o > 0.01;
    s.scale.setScalar(narrow ? 0.5 : 0.8);
  });

  // the city of groups
  groupMat.opacity = rise; groupLineMat.opacity = rise * 0.5;

  layerFrame(p);
  renderer.render(scene, camera);
  if (running && !reduce) requestAnimationFrame(frame);
}

(async () => {
  const imgs = [...story.querySelectorAll('.tex-screen')];
  await Promise.all(imgs.map((img) => (img.complete && img.naturalWidth ? 0 : new Promise((r) => { img.onload = img.onerror = r; }))));
  imgs.forEach((img) => {
    if (!img.naturalWidth) return;
    const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    const w = 1.15, h = w * img.naturalHeight / img.naturalWidth;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, alphaMap: cornerMask(w, h, 0.1), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, fog: false }));
    m.renderOrder = 5; scene.add(m); screens.push(m);
  });
  try { await document.fonts.load('700 44px "TikTok Sans"'); } catch { /* the bubbles fall back to the system font */ }
  bubbleSprites = bubbles.map(([, text]) => bubble(text, '#FFF6E6', '#2C1535'));
  document.documentElement.classList.add('gl-on');
  if (reduce) { frame(performance.now()); addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); return; }
  const io = new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting && !document.hidden; if (running && !was) { last = performance.now(); requestAnimationFrame(frame); } });
  io.observe(story); requestAnimationFrame(frame);
})();
