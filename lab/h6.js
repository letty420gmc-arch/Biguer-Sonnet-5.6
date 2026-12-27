import gsap from 'gsap';
import { F, cupSrc, $, el, chrome, fit, loop, reduced } from './src/common.js';
import { flavourUI } from './src/ui.js';

const canvas = $('#c'), ctx = canvas.getContext('2d'), cup = $('#cup'), word = $('#word');
let index = 0, level = 0.62, shown = 0, sucking = false, busy = false, W = innerWidth, H = innerHeight;
const ui = flavourUI((i) => pour(i), 'Mantené apretado para sorber');
chrome(6);
let pearls = [];
function spawn() {
  const n = W < 700 ? 55 : 120, r = W < 700 ? 13 : 19;
  pearls = Array.from({ length: n }, () => ({ x: Math.random() * W, y: H * (0.7 + Math.random() * 0.3), vx: 0, vy: 0, r: r * (0.75 + Math.random() * 0.5), s: 0, up: -1 }));
}
fit(canvas, ctx, () => { W = innerWidth; H = innerHeight; spawn(); });
const home = () => W * (W < 760 ? 0.24 : 0.5);
const straw = { x: home(), tx: home() };
addEventListener('pointermove', (e) => { straw.tx = home() + (e.clientX - home()) * 0.6; });
const start = (e) => { if (e.target.closest('a,button,.lab-bar')) return; straw.tx = home() + (e.clientX - home()) * 0.6; sucking = true; };
addEventListener('pointerdown', start);
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); sucking = true; } });
['pointerup', 'pointercancel', 'keyup', 'blur'].forEach((n) => addEventListener(n, () => { sucking = false; }));
addEventListener('contextmenu', (e) => e.preventDefault());

function setFlavour(i) {
  index = i; const f = F[i];
  document.body.style.background = f.deep; cup.src = cupSrc(f); word.textContent = f.word; word.style.color = f.accent;
  word.style.fontSize = `${Math.min(W * 1.45 / Math.max(f.word.length, 4), H * 0.34)}px`;
  ui.show(i);
}
function pour(i) {
  if (busy || i === index) return;
  busy = true; sucking = false;
  gsap.timeline({ onComplete: () => { busy = false; } })
    .to(cup, { y: H, rotation: 40, duration: 0.45, ease: 'power2.in' })
    .add(() => { level = -0.05; shown = -0.05; setFlavour(i); spawn(); pearls.forEach((p) => { p.y = -Math.random() * H; }); })
    .add(() => { level = 0.62; })
    .fromTo(cup, { y: -H, rotation: -30 }, { y: 0, rotation: 0, duration: 1.2, ease: 'elastic.out(1,.6)' }, '+=0.15')
    .from(word, { scale: 0.3, opacity: 0, duration: 0.8, ease: 'back.out(2)' }, '<');
}
setFlavour(0);
const surface = (x, t, amp) => H * (1 - shown) + Math.sin(x * 0.012 + t * 2.4) * amp + Math.sin(x * 0.027 - t * 3.1) * amp * 0.5;

loop((t, dt) => {
  const f = F[index];
  shown += (level - shown) * Math.min(1, dt * 3.5);
  straw.x += (straw.tx - straw.x) * Math.min(1, dt * 8);
  if (sucking && !busy) { level -= dt * 0.2; if (level < 0.08) pour((index + 1) % F.length); }
  else if (!busy && level < 0.62) level = Math.min(0.62, level + dt * 0.02);
  ctx.clearRect(0, 0, W, H);
  const amp = reduced ? 3 : sucking ? 16 : 8;
  // liquid: two waves
  for (const [color, off, shift] of [[f.milk, -16, 1.7], [f.bg, 6, 0]]) {
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, surface(x, t + shift, amp) + off);
    ctx.lineTo(W, H); ctx.fillStyle = color; ctx.fill();
  }
  const tipY = H * 0.93;
  // pearls
  for (const p of pearls) {
    if (p.up >= 0) { // travelling inside the straw
      p.up += dt * 2.2;
      const u = Math.min(p.up, 1); p.x += (straw.x - p.x) * 0.5; p.y = tipY + (-60 - tipY) * u;
      if (p.up >= 1.05) Object.assign(p, { up: -1, x: Math.random() * W, y: -40 - Math.random() * 200, vx: 0, vy: 0 });
      continue;
    }
    const wet = p.y > surface(p.x, t, amp);
    p.vy += (wet ? 260 : 1100) * dt;
    if (sucking && !busy) {
      const dx = straw.x - p.x, dy = tipY - p.y, d = Math.hypot(dx, dy) || 1;
      p.vx += (dx / d) * 1500 * dt; p.vy += (dy / d) * 1500 * dt;
      if (d < 46) p.up = 0;
    }
    p.vx *= wet ? 0.96 : 0.995; p.vy *= wet ? 0.95 : 0.999;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y > H - p.r) { p.y = H - p.r; p.vy *= -0.3; }
    if (p.x < p.r || p.x > W - p.r) { p.vx *= -0.6; p.x = Math.max(p.r, Math.min(W - p.r, p.x)); }
  }
  for (let i = 0; i < pearls.length; i++) for (let j = i + 1; j < pearls.length; j++) {
    const a = pearls[i], b = pearls[j]; if (a.up >= 0 || b.up >= 0) continue;
    const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
    if (d2 < min * min && d2 > 0.01) { const d = Math.sqrt(d2), push = (min - d) / d * 0.5; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push; }
  }
  const draw = (p) => {
    ctx.fillStyle = f.pearl; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.32, p.y - p.r * 0.38, p.r * 0.3, p.r * 0.18, -0.6, 0, 7); ctx.fill();
  };
  pearls.filter((p) => p.up < 0).forEach(draw);
  // straw
  const sw = W < 700 ? 58 : 92, sx = straw.x - sw / 2, wob = sucking ? Math.sin(t * 40) * 2 : 0;
  pearls.filter((p) => p.up >= 0).forEach(draw);
  ctx.save(); ctx.translate(wob, 0);
  ctx.globalAlpha = 0.34; ctx.fillStyle = '#0b0f0c'; ctx.beginPath(); ctx.moveTo(sx, -10); ctx.lineTo(sx + sw, -10); ctx.lineTo(sx + sw, tipY - 30); ctx.lineTo(sx, tipY + 12); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(sx + sw * 0.14, 0, sw * 0.12, tipY - 30);
  ctx.globalAlpha = 1; ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  cup.style.translate = `0 ${Math.max(-H * 0.05, (0.62 - shown) * H * 0.55) + Math.sin(t * 2) * 8}px`;
  cup.style.rotate = `${Math.sin(t * 1.4) * 3 + (straw.x - W / 2) * 0.012}deg`;
});
