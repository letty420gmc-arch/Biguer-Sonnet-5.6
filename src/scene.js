import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}
function envFor(renderer, scene) {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
}
const glossy = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.15, ...extra });

function visibleLoop(el, frame) {
  let visible = true, raf = 0, last = performance.now(), time = 0;
  const tick = (now) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05); last = now; time += dt;
    frame(time, dt);
    if (visible && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(el);
  document.addEventListener('visibilitychange', start);
  start();
}

function canvasTex(draw, color = true) {
  const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let cache = null;
function textures() {
  if (cache) return cache;
  const speckle = (ctx, base, dots, n, rMax) => { ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { ctx.fillStyle = dots[i % dots.length]; ctx.beginPath(); ctx.arc(Math.random() * 256, Math.random() * 256, Math.random() * rMax + 0.6, 0, 7); ctx.fill(); } };
  const leaf = canvasTex((x) => {
    const g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#a6e04a'); g.addColorStop(0.5, '#4fae2e'); g.addColorStop(1, '#1f7a24'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(232,255,180,.85)'; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 250); x.lineTo(128, 6); x.stroke(); x.lineWidth = 2.5;
    for (let y = 220; y > 30; y -= 30) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(128 + d * 45, y - 8, 128 + d * 105, y - 52); x.stroke(); }
  });
  leaf.repeat.set(0.6, 0.5); leaf.offset.set(0.5, 0.5);
  return (cache = {
    leaf,
    peel: canvasTex((x) => speckle(x, '#808080', ['#4a4a4a', '#b4b4b4'], 1400, 3.5), false),
    melon: Object.assign(new THREE.TextureLoader().load('/img/melon.webp'), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 }),
    frost: canvasTex((x) => speckle(x, '#808080', ['#404040', '#c0c0c0'], 260, 12), false),
  });
}

/* ---------- ingredient shapes, all built in code ---------- */
function leafGeo() {
  const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(0.8, -0.5, 0.7, 0.5, 0, 1); s.bezierCurveTo(-0.7, 0.5, -0.8, -0.5, 0, -1);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 });
  g.center();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + x * x * 0.55 + Math.sin(y * 2) * 0.1); }
  g.computeVertexNormals(); return g;
}
function roundedCube() {
  const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6); const p = g.attributes.position; const v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-0.34, 0.34); v.sub(c).normalize().multiplyScalar(0.16).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
function ingredient(kind, i) {
  const group = new THREE.Group();
  const add = (geo, mat, pos) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); group.add(m); return m; };
  if (kind === 'melon') { // a real wedge cut from the shop's own photo
    const mat = new THREE.MeshBasicMaterial({ map: textures().melon, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: false });
    add(new THREE.PlaneGeometry(1.5, 1.5 * 367 / 263), mat).scale.x = i % 2 ? -1 : 1;
  } else if (kind === 'citrus') {
    if (i % 2) { add(new THREE.SphereGeometry(0.62, 32, 24), glossy('#ff8a00', { roughness: 0.4, bumpMap: textures().peel, bumpScale: 3 })); add(leafGeo(), glossy('#ffffff', { map: textures().leaf }), [0.25, 0.68, 0]).scale.setScalar(0.35); }
    else { // peeled achachairu: white segments in an orange shell
      add(new THREE.SphereGeometry(0.62, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glossy('#ff8a00', { side: THREE.DoubleSide, bumpMap: textures().peel, bumpScale: 3 }));
      add(new THREE.SphereGeometry(0.45, 24, 18), glossy('#fff6df', { transmission: 0.25, thickness: 0.5 }), [0, 0.05, 0]).scale.y = 0.8;
    }
  } else if (kind === 'berry') {
    const mat = glossy(i % 2 ? '#3b1457' : '#5a2a86');
    if (i % 3 === 0) { // blackberry cluster
      for (let k = 0; k < 26; k++) { const a = k * 2.4, y = 1 - (k / 25) * 2, r = Math.sqrt(1 - y * y); add(new THREE.SphereGeometry(0.2, 12, 10), mat, [Math.cos(a) * r * 0.42, y * 0.5, Math.sin(a) * r * 0.42]); }
    } else { add(new THREE.SphereGeometry(0.55, 32, 24), mat); add(new THREE.TorusGeometry(0.14, 0.05, 8, 7), glossy('#1a0826'), [0, 0.55, 0]).rotation.x = Math.PI / 2; }
  } else if (kind === 'leaf') {
    add(leafGeo(), glossy(i % 2 ? '#ffffff' : '#c4e8b0', { map: textures().leaf, bumpMap: textures().leaf, bumpScale: 2, roughness: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.6 }));
  } else if (kind === 'cube') {
    add(roundedCube(), glossy(['#4a1f0a', '#c27a2c', '#6e3310'][i % 3], { roughness: 0.3 }));
  } else {
    add(roundedCube(), new THREE.MeshPhysicalMaterial({ color: '#fff6e6', roughness: 0.08, transparent: true, opacity: 0.55, bumpMap: textures().frost, bumpScale: 5, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }));
  }
  return group;
}

/* ---------- hero: ingredients and boba orbiting the real cup ---------- */
export function createHeroScene(canvas, flavors, reduced) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene(); envFor(renderer, scene);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.z = 14;
  scene.add(new THREE.DirectionalLight('#ffffff', 1.6).translateX(4).translateY(6).translateZ(8));
  const world = new THREE.Group(); scene.add(world);
  const small = window.innerWidth < 700 || window.innerHeight > window.innerWidth; // phones and portrait tablets
  let w = 1, h = 1, halfW = 5, halfH = 4;
  const slots = small
    ? [[-0.84, 0.58, 1], [0.86, 0.46, -1], [-0.9, 0.08, -2], [0.88, -0.04, 1], [0.6, 0.76, -3], [-0.66, 0.34, -4]]
    : [[-0.36, 0.62, 1], [0.34, 0.5, 2], [-0.3, -0.62, 2.5], [0.4, -0.38, -1], [0.14, 0.78, -3], [-0.5, 0.05, -4], [0.56, 0.12, -3], [0.2, -0.75, 1], [-0.12, 0.82, -5]];

  const sets = new Map();
  function setFor(f) {
    if (sets.has(f.id)) return sets.get(f.id);
    const g = new THREE.Group(); g.userData.fruit = f.fruit;
    slots.forEach((s, i) => { const o = ingredient(f.fruit, i); o.userData = { s, seed: i * 1.7 + 0.4, scale: (small ? 0.56 : 0.95) * (s[2] < -2 ? 0.7 : 1) }; g.add(o); });
    g.visible = false; world.add(g); sets.set(f.id, g); return g;
  }
  // boba pearls, shared across flavours
  const N = small ? 9 : 18;
  const pearlMat = glossy('#3a0d1c', { roughness: 0.08 });
  const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 16), pearlMat, N);
  world.add(pearls);
  const P = Array.from({ length: N }, (_, i) => {
    const r = (n) => (Math.sin((i + 1) * n) * 43758.5453) % 1;
    return { x: r(12.9), y: Math.abs(r(78.2)), z: r(37.7) * 5 - 1, s: 0.05 + Math.abs(r(5.3)) * 0.1, v: 0.03 + Math.abs(r(9.1)) * 0.05 };
  });
  const dummy = new THREE.Object3D();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; }, { passive: true });

  function resize() {
    w = canvas.clientWidth || 1; h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z; halfW = halfH * camera.aspect;
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let current = null, burst = 0, scroll = 0;
  const anim = new Map(); // id -> presence 0..1
  function setFlavor(f) {
    current = f.id; setFor(f); pearlMat.color.set(f.pearl); burst = 1;
  }
  visibleLoop(canvas, (time, dt) => {
    const t = reduced ? 0 : time;
    burst = Math.max(0, burst - dt * 1.3);
    pointer.sx += (pointer.x - pointer.sx) * 0.05; pointer.sy += (pointer.y - pointer.sy) * 0.05;
    world.rotation.y = pointer.sx * 0.22; world.rotation.x = pointer.sy * 0.14; world.position.y = scroll * 3;
    sets.forEach((g, id) => {
      let p = anim.get(id) ?? 0;
      p += ((id === current ? 1 : 0) - p) * Math.min(1, dt * (reduced ? 30 : 5)); anim.set(id, p);
      g.visible = p > 0.01;
      if (!g.visible) return;
      g.children.forEach((o) => {
        const { s, seed, scale } = o.userData; const f = g.userData;
        const out = 1 + (1 - p) * 1.4;
        o.position.set(s[0] * halfW * out + Math.sin(t * 0.5 + seed) * 0.22, s[1] * halfH * out + Math.cos(t * 0.7 + seed * 2) * 0.26, s[2] * 0.7);
        const flat = f.fruit === 'melon' || f.fruit === 'leaf'; // flat shapes keep facing the viewer
        o.rotation.set(Math.sin(t * 0.4 + seed) * 0.35 + (flat ? 0 : seed * 0.3), (flat ? Math.sin(t * 0.5 + seed) * 0.65 : t * 0.25 + seed) + (1 - p) * 3, Math.sin(t * 0.3 + seed * 3) * 0.3 + seed * 0.7);
        o.scale.setScalar(scale * p);
      });
    });
    P.forEach((b, i) => {
      const y = ((b.y + t * b.v) % 1) * 2.4 - 1.2;
      let x = b.x * 1.05;
      if (Math.abs(x) < 0.16) x += x < 0 ? -0.2 : 0.2; // keep the cup clear
      const overCopy = y < 0.05 && (small ? y < -0.25 : x < -0.4); // and the name, price and buttons
      dummy.position.set(x * halfW * (1 + burst * 0.35) + Math.sin(t + i) * 0.12, y * halfH, b.z - 1.5);
      dummy.scale.setScalar(overCopy ? 0 : b.s * (small ? 0.8 : 1) * (1 + burst * 0.5));
      dummy.updateMatrix(); pearls.setMatrixAt(i, dummy.matrix);
    });
    pearls.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  });
  return { setFlavor, setScroll: (v) => { scroll = v; } };
}

/* ---------- builder: a full 3D cup ---------- */
export function createCupScene(canvas, logoUrl, reduced) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene(); envFor(renderer, scene);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 2.1, 12.5); camera.lookAt(0, 0.25, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const sun = new THREE.DirectionalLight('#ffffff', 1.1); sun.position.set(3, 5, 6); scene.add(sun);
  const cup = new THREE.Group(); scene.add(cup);
  const H = 4.2, rBot = 0.98, rTop = 1.42;
  const rAt = (y) => rBot + (rTop - rBot) * ((y + H / 2) / H);

  const swirl = canvasTex((x) => {
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#f4f0ea'); g.addColorStop(0.75, '#cfc4ba'); g.addColorStop(1, '#a89a8e'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const px = Math.random() * 256, py = Math.random() * 110, r = 14 + Math.random() * 30; const b = x.createRadialGradient(px, py, 0, px, py, r); b.addColorStop(0, 'rgba(255,255,255,.75)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(px - r, py - r, r * 2, r * 2); }
  });
  const liquidMat = new THREE.MeshPhysicalMaterial({ color: '#d9a13b', map: swirl, roughness: 0.3, clearcoat: 0.7, envMapIntensity: 0.45, transparent: true, opacity: 0.9, depthWrite: false });
  const liqH = H * 0.84;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(rAt(-H / 2 + liqH) - 0.04, rBot - 0.04, liqH, 64), liquidMat);
  liquid.position.y = -H / 2 + liqH / 2 + 0.03; liquid.renderOrder = 1; cup.add(liquid);
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(rAt(-H / 2 + liqH + 0.3) - 0.04, rAt(-H / 2 + liqH) - 0.04, 0.3, 64), new THREE.MeshStandardMaterial({ color: '#fff3dc', roughness: 0.8, envMapIntensity: 0.5 }));
  foam.position.y = -H / 2 + liqH + 0.18; cup.add(foam);

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, H, 64, 1, true),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.11, clearcoat: 1, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false }));
  shell.renderOrder = 3; cup.add(shell);
  const plastic = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.08, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(rTop, 0.07, 12, 72), plastic.clone()); rim.material.opacity = 0.8; rim.rotation.x = Math.PI / 2; rim.position.y = H / 2; cup.add(rim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(rTop, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), plastic); dome.scale.y = 0.55; dome.position.y = H / 2; dome.renderOrder = 4; cup.add(dome);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.1, 24), glossy('#111512')); straw.position.set(0.3, 0.6, -0.15); straw.rotation.z = -0.14; cup.add(straw);
  // sticker wrapped on the cup
  const tex = new THREE.TextureLoader().load(logoUrl); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const arc = 1.45, sh = 1.85, sy = 0.15;
  const sticker = new THREE.Mesh(new THREE.CylinderGeometry(rAt(sy + sh / 2) + 0.015, rAt(sy - sh / 2) + 0.015, sh, 40, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, roughness: 0.5 }));
  sticker.position.y = sy; sticker.renderOrder = 2; cup.add(sticker);

  const iceMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1, envMapIntensity: 2, depthWrite: false });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(roundedCube(), iceMat); const a = i * 1.9, y = -H / 2 + liqH - 0.35 - (i % 3) * 0.28; c.position.set(Math.cos(a) * (rAt(y) - 0.34), y, Math.sin(a) * (rAt(y) - 0.34)); c.rotation.set(a, a * 0.7, 0.4); c.scale.setScalar(0.5); c.renderOrder = 2; cup.add(c); }
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.45, clearcoat: 1, envMapIntensity: 3, depthWrite: false }), 260);
  { const o = new THREE.Object3D(); for (let i = 0; i < 260; i++) { const y = -H / 2 + 0.15 + Math.random() * H * 0.8, a = Math.random() * Math.PI * 2, r = rAt(y) + 0.008, k = 0.012 + Math.pow(Math.random(), 3) * 0.045; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.lookAt(0, y, 0); o.scale.set(k, k * (1 + Math.random() * 0.7), k * 0.55); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); } }
  drops.renderOrder = 5; cup.add(drops);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex((x) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, 'rgba(2,30,10,.65)'); g.addColorStop(1, 'rgba(2,30,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.45; scene.add(shadow);
  const N = 170;
  const boba = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 18, 14), glossy('#2a1608', { roughness: 0.1 }), N);
  const flan = new THREE.InstancedMesh(roundedCube(), glossy('#e8a63a', { roughness: 0.3 }), 26);
  cup.add(boba, flan);
  const dummy = new THREE.Object3D();
  const rand = (i, n) => Math.abs((Math.sin((i + 1) * n) * 43758.5453) % 1);
  function fill(mesh, count, size, layer) {
    for (let i = 0; i < count; i++) {
      const y = -H / 2 + 0.2 + Math.pow(rand(i, 3.1), 1.6) * layer, a = rand(i, 7.7) * Math.PI * 2, r = Math.sqrt(rand(i, 11.3) * 0.3 + 0.7) * (rAt(y) - 0.17);
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r); dummy.rotation.set(rand(i, 2) * 3, rand(i, 4) * 3, 0); dummy.scale.setScalar(size); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.count = count; mesh.instanceMatrix.needsUpdate = true;
  }
  let drop = 1, size = 1, targetSize = 1;
  function set({ color, topping, big }) {
    liquidMat.color.set(color);
    boba.visible = topping === 'boba' || topping === 'popping';
    flan.visible = topping === 'flan';
    if (boba.visible) { boba.material.color.set(topping === 'boba' ? '#2a1608' : '#ff9d1c'); fill(boba, topping === 'boba' ? N : 110, 1, 1.15); }
    if (flan.visible) fill(flan, 26, 0.42, 1.1);
    targetSize = big ? 1 : 0.86; drop = 1;
  }
  let spin = 0, drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag !== null) { spin += (e.clientX - drag) * 0.01; drag = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drag = null; }));
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = camera.aspect < 0.8 ? 15 : 12.5; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  visibleLoop(canvas, (time, dt) => {
    drop = Math.max(0, drop - dt * 1.8); size += (targetSize - size) * Math.min(1, dt * 8);
    spin *= 0.96;
    cup.rotation.y = (reduced ? 0 : Math.sin(time * 0.6) * 0.35) + spin;
    cup.rotation.z = Math.sin(time * 9) * 0.04 * drop;
    cup.position.y = -0.25 + (reduced ? 0 : Math.sin(time * 1.1) * 0.08);
    cup.scale.setScalar(size);
    boba.position.y = flan.position.y = drop * drop * 2.4;
    renderer.render(scene, camera);
  });
  return { set };
}
