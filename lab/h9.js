import gsap from 'gsap';
import { F, cupSrc, $, el, chrome, loop, reduced } from './src/common.js';
import { flavourUI } from './src/ui.js';

const ring = $('#ring'), word = $('#word'), bg = $('#bg'), floor = $('#floor');
const N = F.length, step = (Math.PI * 2) / N;
const items = F.map((f, i) => {
  const d = el('button', 'item', `<img class="m" src="${cupSrc(f)}" alt=""><img class="r" src="${cupSrc(f)}" alt="">`); d.type = 'button'; d.setAttribute('aria-label', f.name);
  d.onclick = () => { if (Math.abs(travel) < 6) go(i); }; ring.append(d); return d;
});
let angle = 0, target = 0, vel = 0, dragging = false, sx = 0, travel = 0, active = -1, idle = 0;
const ui = flavourUI((i) => go(i), 'Arrastrá para girar la ronda');
chrome(9);
function go(i) { const cur = -target / step; let d = ((i - cur) % N + N) % N; if (d > N / 2) d -= N; target = -(cur + d) * step; vel = 0; idle = -4; }
addEventListener('pointerdown', (e) => { if (e.target.closest('a,.picks,.lab-bar')) return; dragging = true; sx = e.clientX; travel = 0; vel = 0; idle = -5; });
addEventListener('pointermove', (e) => { if (!dragging) return; const d = e.clientX - sx; sx = e.clientX; travel += d; target += d * (innerWidth < 700 ? 0.009 : 0.004); vel = d * 0.004; });
const up = () => { if (!dragging) return; dragging = false; target = Math.round((target + vel * 14) / step) * step; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('wheel', (e) => { target -= Math.sign(e.deltaY) * step; target = Math.round(target / step) * step; idle = -5; }, { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((active + 1) % N); if (e.key === 'ArrowLeft') go((active + N - 1) % N); });
function activate(i) {
  active = i; const f = F[i]; ui.show(i);
  const layer = el('div', 'layer'); layer.style.background = `radial-gradient(circle at 50% 55%, ${f.bg} 0 22%, ${f.deep} 90%)`; bg.append(layer);
  gsap.fromTo(layer, { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(130% at 50% 62%)', duration: 0.9, ease: 'power3.inOut', onComplete: () => { while (bg.firstChild !== layer) bg.firstChild.remove(); } });
  word.textContent = ''; [...f.word].forEach((c) => word.append(el('span', null, c)));
  word.style.color = f.accent; word.style.fontSize = `${Math.min(innerWidth * 1.45 / Math.max(f.word.length, 4), innerHeight * 0.38)}px`;
  gsap.from(word.children, { yPercent: -140, rotation: () => gsap.utils.random(-30, 30), opacity: 0, duration: 0.8, stagger: 0.05, ease: 'back.out(2)' });
  floor.style.color = f.accent;
}
loop((t, dt) => {
  idle += dt;
  if (!dragging && idle > 3 && !reduced) { target -= step; target = Math.round(target / step) * step; idle = 0; }
  angle += (target - angle) * Math.min(1, dt * 6);
  const small = innerWidth < 700, rx = small ? innerWidth * 0.62 : Math.min(innerWidth * 0.36, 640);
  items.forEach((d, i) => {
    const a = i * step + angle, z = Math.cos(a), k = (z + 1) / 2;
    const s = 0.34 + Math.pow(k, 2.2) * 0.66;
    d.style.transform = `translate(-50%, 0) translate(${Math.sin(a) * rx}px, ${(z - 1) * innerHeight * 0.07}px) scale(${s})`;
    d.style.zIndex = Math.round(k * 100) + 2; d.style.filter = `brightness(${0.55 + k * 0.45}) blur(${(1 - k) * 3}px)`;
    d.firstChild.style.rotate = `${-Math.sin(a) * 7}deg`;
  });
  const i = ((Math.round(-angle / step) % N) + N) % N;
  if (i !== active) activate(i);
});
