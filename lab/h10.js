import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { $, $ as q, el, chrome, header, orderLink, F, reduced } from './src/common.js';
gsap.registerPlugin(ScrollTrigger);
header().href = orderLink(F[1]);
chrome(10);
const lenis = new Lenis({ lerp: 0.09 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
const stack = $('#stack');
const cuts = [[0, 17], [17, 45], [45, 74], [74, 100]];
const slices = cuts.map(([a, b], i) => { const s = el('img', 'slice'); s.src = '/img/cups/achachairu.webp'; s.alt = i ? '' : 'Bubble tea de achachairú'; s.style.clipPath = `inset(${Math.max(0, a - 0.15)}% -20% ${Math.max(0, 100 - b - 0.15)}% -20%)`; s.style.zIndex = 5 - i; stack.append(s); return s; });
const labels = [...document.querySelectorAll('.tagl')];
const words = [...document.querySelectorAll('.scene')];
const H = () => stack.offsetHeight;
const tl = gsap.timeline({ scrollTrigger: { trigger: '#track', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
tl.to(stack, { rotation: 0, scale: () => (innerWidth < 700 ? 0.72 : 0.78), duration: 1 }, 0)
  .to(words[0], { opacity: 0, y: -80, duration: 0.6 }, 0);
const gap = [-0.2, -0.07, 0.07, 0.2];
slices.forEach((s, i) => tl.to(s, { y: () => gap[i] * H() * 1.25, x: () => (i % 2 ? 1 : -1) * H() * 0.035, rotation: i % 2 ? 4 : -4, duration: 1, ease: 'power2.out' }, 0.2));
labels.forEach((l, i) => {
  l.style.top = `${(cuts[i][0] + cuts[i][1]) / 2}%`;
  tl.fromTo(l, { opacity: 0, x: i % 2 ? 90 : -90 }, { opacity: 1, x: 0, duration: 0.5 }, 1.2 + i * 0.5);
  tl.to(l, { y: () => gap[i] * H() * 1.25, duration: 0.01 }, 1.1);
});
tl.to(labels, { opacity: 0, duration: 0.4 }, 3.7)
  .to(stack, { y: () => innerHeight * 0.05, duration: 0.5 }, 4.4)
  .to(slices, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: 'back.in(1.4)' }, 3.8)
  .to(stack, { scale: 0.9, duration: 0.2 }, 4.5).to(stack, { scale: 0.84, duration: 0.3 }, 4.7)
  .to(document.body, { backgroundColor: '#0d6b32', duration: 0.5 }, 4.4)
  .fromTo(words[1], { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 0.6 }, 4.6)
  .to({}, { duration: 0.6 });
if (!reduced) {
  gsap.from(stack, { y: -innerHeight, rotation: -40, duration: 1.4, ease: 'bounce.out' });
  const dots = $('#dots');
  for (let i = 0; i < 34; i++) { const d = el('i'); const s = gsap.utils.random(14, 46); Object.assign(d.style, { width: `${s}px`, height: `${s}px`, left: `${gsap.utils.random(0, 100)}%`, top: `${gsap.utils.random(0, 100)}%` }); dots.append(d); gsap.to(d, { y: -s * gsap.utils.random(6, 14), scrollTrigger: { trigger: '#track', scrub: true, start: 'top top', end: 'bottom bottom' } }); }
}
$('#order2').href = orderLink(F[1]);
