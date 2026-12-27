import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { F, cupSrc, $, chrome, loop } from './src/common.js';
import { flavourUI } from './src/ui.js';

const canvas = $('#c'), cup = $('#cup'), word = $('#word');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1000, 1000);
const light = new THREE.DirectionalLight('#fff', 2); light.position.set(-0.4, 0.8, 1); scene.add(light);
const mat = new THREE.MeshPhysicalMaterial({ color: F[0].pearl, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.45 });
let W, H, R, mesh, balls = [], open = false, index = 0, busy = false;
const dummy = new THREE.Object3D();
function build() {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); Object.assign(camera, { right: W, top: H }); camera.updateProjectionMatrix();
  const small = W < 700; R = small ? 15 : 24;
  const n = Math.min(small ? 260 : 520, Math.floor((W * H * 0.36) / (Math.PI * R * R)));
  if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
  mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 16), mat, n); mesh.frustumCulled = false; scene.add(mesh);
  balls = Array.from({ length: n }, rain);
}
function rain() { const r = R * (0.75 + Math.random() * 0.45); const x = Math.random() * W, y = H + Math.random() * H * 1.4; return { x, y, px: x + (Math.random() - 0.5) * 3, py: y, r }; }
addEventListener('resize', build); build();
const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
const move = (e) => { const x = e.clientX, y = H - e.clientY; mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; mouse.x = x; mouse.y = y; };
addEventListener('pointermove', move); addEventListener('pointerdown', (e) => { move(e); if (!e.target.closest('a,button,.lab-bar')) for (const b of balls) { const d = Math.hypot(b.x - mouse.x, b.y - mouse.y); if (d < 220) { b.py -= (b.y - mouse.y) / d * 16; b.px -= (b.x - mouse.x) / d * 16; } } });
const ui = flavourUI((i) => pick(i), 'Revolvé las bobas y tocá para hacerlas saltar');
chrome(7);
function set(i) {
  index = i; const f = F[i]; mat.color.set(f.pearl === '#d96a00' ? '#ff9d1c' : f.pearl);
  document.body.style.background = `radial-gradient(circle at 50% 40%, ${f.bg}, ${f.deep})`; cup.src = cupSrc(f); word.textContent = f.word; word.style.color = f.accent;
  word.style.fontSize = `${Math.min(innerWidth * 1.45 / Math.max(f.word.length, 4), innerHeight * 0.36)}px`; ui.show(i);
}
function pick(i) {
  if (busy || i === index) return; busy = true; open = true; // trapdoor: everything falls out
  gsap.to([cup, word], { opacity: 0, y: 60, duration: 0.4 });
  gsap.delayedCall(0.8, () => {
    set(i); balls = balls.map(rain); open = false; busy = false;
    gsap.fromTo(cup, { opacity: 1, y: -innerHeight, rotation: -25 }, { y: 0, rotation: 0, duration: 1.3, ease: 'bounce.out' });
    gsap.fromTo(word, { opacity: 0, y: -80, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'elastic.out(1,.5)' });
  });
}
set(0);
loop(() => {
  const box = cup.getBoundingClientRect();
  const cx = box.left + box.width / 2, top = H - box.top - box.height * 0.1, bot = H - box.bottom + box.height * 0.1, cr = box.width * 0.34;
  for (let step = 0; step < 3; step++) {
    for (const b of balls) {
      const vx = (b.x - b.px) * 0.996, vy = (b.y - b.py) * 0.996; b.px = b.x; b.py = b.y;
      b.x += Math.max(-R * .6, Math.min(R * .6, vx)); b.y += Math.max(-R * .6, Math.min(R * .6, vy)) - 0.16;
      const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy), m = R * 3.2;
      if (d < m && d > 0.1) { const k = (m - d) / m; b.x += (dx / d) * k * 5 + mouse.vx * k * 0.08; b.y += (dy / d) * k * 5 + mouse.vy * k * 0.08; }
      if (cr > 10 && !busy) { // the cup is a solid capsule
        const qy = Math.max(bot + cr, Math.min(top - cr, b.y)), ex = b.x - cx, ey = b.y - qy, e = Math.hypot(ex, ey), min = cr + b.r;
        if (e < min && e > 0.1) { b.x += (ex / e) * (min - e); b.y += (ey / e) * (min - e); }
      }
      if (b.x < b.r) b.x = b.r; if (b.x > W - b.r) b.x = W - b.r;
      if (!open && b.y < b.r) { b.y = b.r; b.px += (b.x - b.px) * 0.1; }
    }
    // neighbours through a grid
    const cell = R * 2.5, grid = new Map();
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i], gx = Math.floor(a.x / cell), gy = Math.floor(a.y / cell);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) for (const c of grid.get((gx + ox) * 4096 + gy + oy) || []) {
        const dx = a.x - c.x, dy = a.y - c.y, min = a.r + c.r, d2 = dx * dx + dy * dy;
        if (d2 < min * min && d2 > 0.01) { const d = Math.sqrt(d2), k = (min - d) / d * 0.5; a.x += dx * k; a.y += dy * k; c.x -= dx * k; c.y -= dy * k; }
      }
      const key = gx * 4096 + gy; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(a);
    }
  }
  mouse.vx *= 0.8; mouse.vy *= 0.8;
  balls.forEach((b, i) => { dummy.position.set(b.x, b.y, (i % 9) * 3); dummy.scale.setScalar(b.r); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); });
  mesh.instanceMatrix.needsUpdate = true; renderer.render(scene, camera);
});
