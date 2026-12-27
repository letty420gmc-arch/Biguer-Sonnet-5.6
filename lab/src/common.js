import '@fontsource-variable/grandstander';
import '@fontsource-variable/nunito';
import './lab.css';
import { WHATSAPP } from '../../src/data.js';

export const F = [
  { id: 'sandia', word: 'SANDÍA', name: 'Sandía & Coco', price: 'Bs 39', bg: '#e8336f', deep: '#8d0f3d', accent: '#7ee05a', milk: '#ffd9e4', pearl: '#3a0d1c', tag: 'Sandía fresca, coco cremoso y bobitas.' },
  { id: 'achachairu', word: 'ACHACHA', name: 'Achachairú', price: 'Consultar precio', bg: '#f28a0f', deep: '#8f4300', accent: '#fff0b0', milk: '#ffe2ad', pearl: '#d96a00', tag: 'El sabor cruceño, con popping de maracuyá.' },
  { id: 'acai', word: 'AÇAÍ', name: 'Açaí & Leche Condensada', price: 'Bs 39', bg: '#6f2c91', deep: '#2f0d45', accent: '#ffb6e1', milk: '#eaccf5', pearl: '#1d0a2a', tag: 'Cremoso, amazónico y con popping de mora.' },
  { id: 'matcha', word: 'MATCHA', name: 'Bubble Dango Matcha', price: 'Consultar precio', bg: '#3f8f3a', deep: '#153f1a', accent: '#f3ffc9', milk: '#e3f2c4', pearl: '#10240c', tag: 'Un sorbo y un mordisco.' },
  { id: 'chocomanjar', word: 'CHOCO', name: 'Sagu Chocomanjar', price: 'Consultar precio', bg: '#8a4520', deep: '#3a1806', accent: '#ffcf8a', milk: '#efd0ac', pearl: '#1c0b03', tag: 'Chocolate, dulce de leche y popping de café.' },
  { id: 'expreso', word: 'LATTE', name: 'Expreso Latte', price: 'desde Bs 18', bg: '#c8741c', deep: '#4f2705', accent: '#fff1d6', milk: '#fbe6c6', pearl: '#241004', tag: 'Espresso, leche, vainilla y bobas.' },
];
export const cupSrc = (f) => `/img/cups/${f.id}.webp`;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s) => document.querySelector(s);
export function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
export const orderLink = (f) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`¡Hola Bubble Tea House! Quiero un ${f.name}.`)}`;

export const NAMES = ['Poster', 'Dividido', 'En fila', 'Video', 'Mosaico', 'Sorbé', 'Lluvia de boba', 'Remolino', 'La ronda', 'Capa por capa'];
export const pageFor = (n) => (n <= 5 ? `/lab/static.html?v=${n}` : `/lab/h${n}.html`);
export function chrome(n) {
  const bar = el('div', 'lab-bar');
  const link = (href, text, label) => { const a = el('a', null, text); a.href = href; a.setAttribute('aria-label', label); return a; };
  bar.append(link('/lab/', 'Todos', 'Ver todos los diseños'), link(pageFor(n === 1 ? 10 : n - 1), '‹', 'Diseño anterior'), el('span', null, `${n}. ${NAMES[n - 1]}`), link(pageFor(n === 10 ? 1 : n + 1), '›', 'Diseño siguiente'));
  if (document.fullscreenEnabled) {
    const b = el('button', null, '⛶ Pantalla completa'); b.type = 'button';
    b.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
    bar.append(b);
  }
  document.body.append(bar);
}
export function header() {
  const h = el('header', 'top', '<img src="/img/logo.png" alt="Bubble Tea House"><a class="pill" target="_blank" rel="noopener">Pedir por WhatsApp</a>');
  document.body.append(h);
  return h.querySelector('a');
}
// canvas helper: full-window, capped pixel ratio
export function fit(canvas, ctx, onResize) {
  const size = () => { const d = Math.min(devicePixelRatio, 2); canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); onResize?.(); };
  addEventListener('resize', size); size();
}
export function loop(fn) {
  let last = performance.now(), t = 0;
  const tick = (now) => { const dt = Math.min((now - last) / 1000, 0.033); last = now; t += dt; fn(t, dt); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
