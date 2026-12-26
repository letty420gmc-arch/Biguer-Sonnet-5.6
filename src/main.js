import '@fontsource-variable/grandstander';
import '@fontsource-variable/nunito';
import 'lenis/dist/lenis.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FLAVORS, SPECIALS, SERIES, TOPPINGS, SIZES, BRANCHES, GALLERY } from './data.js';
import { t, lang, setLang, onLang, applyStatic } from './i18n.js';
import { createHeroScene, createCupScene } from './scene.js';
import { initOrder, initBooking, addToCart, isOpenNow } from './order.js';
import { initBot } from './bot.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, anchors: { offset: -70 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- hero flavour worlds ---------- */
const hero = $('.hero'), cupImg = $('#cup-img'), word = $('#hero-word'), wipe = $('#hero-wipe'), bg = $('#hero-bg');
let scene3d = null;
try { scene3d = createHeroScene($('#hero-canvas'), FLAVORS, reduced); } catch (e) { console.warn('3D unavailable', e); }
let index = 0, auto = null, switching = null;
const paintBg = (node, f) => { node.style.background = `radial-gradient(circle at 50% 46%, ${f.bg} 0%, ${f.bg} 24%, ${f.deep} 100%)`; };

function copyFor(f) {
  $('#f-name').textContent = f[lang].name;
  $('#f-tag').textContent = f[lang].tag;
  $('#f-price').classList.toggle('ask', f.price == null);
  $('#f-price').textContent = f.price == null ? t('ask') : f.from ? `${t('from')} Bs ${f.price}` : `Bs ${f.price}`;
  cupImg.alt = `Bubble Tea House, ${f[lang].name}`;
}
function fitWord() {
  word.style.fontSize = '100px';
  const w = word.firstChild?.getBoundingClientRect().width || 1;
  word.style.fontSize = `${Math.min((innerWidth * 0.94 / w) * 100, innerHeight * 0.36)}px`;
}
function setWord(f) { word.textContent = ''; word.append(el('span', null, f.word)); fitWord(); }

function show(i, dir = 1, animate = true) {
  index = (i + FLAVORS.length) % FLAVORS.length;
  const f = FLAVORS[index];
  switching?.progress(1);
  [...$('#dots').children].forEach((d, k) => d.setAttribute('aria-pressed', String(k === index)));
  hero.style.setProperty('--accent', f.accent);
  hero.style.setProperty('--deep', f.deep);
  document.querySelector('meta[name=theme-color]').content = f.bg;
  scene3d?.setFlavor(f);
  const swap = () => { cupImg.src = `/img/cups/${f.img}.webp`; cupImg.dataset.flavor = f.id; copyFor(f); setWord(f); };
  if (!animate || reduced) { paintBg(bg, f); swap(); return; }
  paintBg(wipe, f);
  switching = gsap.timeline()
    .set(wipe, { opacity: 1, clipPath: 'circle(0% at 50% 52%)' })
    .to(wipe, { clipPath: 'circle(125% at 50% 52%)', duration: 0.9, ease: 'power3.inOut' }, 0)
    .to(cupImg, { x: -dir * innerWidth * 0.5, rotation: -dir * 24, opacity: 0, duration: 0.36, ease: 'power2.in' }, 0)
    .to(['.hero-copy > *', word], { y: 24, opacity: 0, duration: 0.25, stagger: 0.02 }, 0)
    .add(swap, 0.38)
    .fromTo(cupImg, { x: dir * innerWidth * 0.5, rotation: dir * 24, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.85, ease: 'back.out(1.35)', immediateRender: false }, 0.4)
    .fromTo(word, { y: 90, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out', immediateRender: false }, 0.45)
    .fromTo('.hero-copy > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, immediateRender: false }, 0.5)
    .add(() => { paintBg(bg, f); gsap.set(wipe, { opacity: 0 }); });
}
function stopAuto() { clearInterval(auto); auto = null; }
function startAuto() { if (!reduced && !auto) auto = setInterval(() => { if (!document.hidden && scrollY < innerHeight * 0.4 && $('#chat').hidden && !$('#drawer').open) show(index + 1); }, 6000); }
const user = (i, dir) => { stopAuto(); show(i, dir); };

FLAVORS.forEach((f, i) => {
  const b = el('button', 'dot'); b.type = 'button';
  const img = el('img'); img.src = `/img/cups/${f.img}.webp`; img.alt = ''; b.append(img);
  b.style.background = f.bg; b.setAttribute('aria-label', f.es.name);
  b.onclick = () => user(i, i > index ? 1 : -1);
  $('#dots').append(b);
});
$('#prev').onclick = () => user(index - 1, -1);
$('#next').onclick = () => user(index + 1, 1);
$('#f-add').onclick = () => { const f = FLAVORS[index]; stopAuto(); addToCart({ name: f[lang].name, size: f.from ? 'M' : '', price: f.price }); };
let sx = null, sy = null;
hero.addEventListener('pointerdown', (e) => { if (!e.target.closest('button,a')) { sx = e.clientX; sy = e.clientY; } });
addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) user(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
addEventListener('keydown', (e) => { if (scrollY < innerHeight * 0.5 && !e.target.closest('input,textarea,select,dialog,#chat') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const d = e.key === 'ArrowRight' ? 1 : -1; user(index + d, d); } });
addEventListener('resize', fitWord);

if (!reduced) {
  const tiltX = gsap.quickTo('#hero-cup', 'x', { duration: 0.8 }), tiltR = gsap.quickTo('#hero-cup', 'rotation', { duration: 0.8 });
  hero.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const n = e.clientX / innerWidth - 0.5; tiltX(n * 30); tiltR(n * 6); });
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => scene3d?.setScroll(s.progress) } })
    .to('#hero-cup', { yPercent: 22, scale: 0.82, ease: 'none' }, 0)
    .to(word, { yPercent: -60, ease: 'none' }, 0);
}

/* ---------- specials ---------- */
function paintSpecials() {
  const grid = $('#special-grid'); grid.textContent = '';
  SPECIALS.forEach((s) => {
    const card = el('article', 'card'); card.style.setProperty('--c', s.bg);
    const v = el('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `/video/${s.video}.jpg`, src: `/video/${s.video}.mp4` });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    const body = el('div', 'body');
    const b = el('button', 'btn light', t('add')); b.type = 'button';
    b.onclick = () => addToCart({ name: s[lang].name, price: s.price });
    const row = el('div', 'buy'); row.append(el('span', null, s.price == null ? t('ask') : `Bs ${s.price}`), b);
    body.append(el('h3', null, s[lang].name), el('p', null, s[lang].desc), row);
    const shot = el('div', 'shot'); shot.append(v); card.append(shot, body); grid.append(card); watch(v);
  });
}
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.35 });
function watch(v) { if (reduced) v.controls = true; io.observe(v); }

/* ---------- menu ---------- */
let series = SERIES[0].id;
function paintMenu() {
  const tabs = $('#tabs'); tabs.textContent = '';
  SERIES.forEach((s) => {
    const b = el('button', null, s[lang]); b.type = 'button'; b.setAttribute('aria-pressed', String(s.id === series));
    b.onclick = () => { series = s.id; paintMenu(); if (!reduced) gsap.from('#menu-list li', { y: 30, opacity: 0, duration: 0.45, stagger: 0.035, ease: 'back.out(1.5)' }); ScrollTrigger.refresh(); };
    tabs.append(b);
  });
  const s = SERIES.find((x) => x.id === series);
  $('#series-note').textContent = s.note[lang];
  const list = $('#menu-list'); list.textContent = '';
  s.items.forEach((item) => {
    const li = el('li'); li.style.setProperty('--c', item.color);
    const info = el('div', 'info'); info.append(el('h3', null, item.name), el('p', null, item.desc[lang === 'es' ? 0 : 1]));
    const sizes = el('div', 'sizes');
    const [m, l] = item.price ?? [SIZES.M, SIZES.L];
    [['M', m], ['L', l]].forEach(([size, price]) => {
      const b = el('button'); b.type = 'button'; b.append(el('small', null, size), document.createTextNode(`Bs ${price}`));
      b.setAttribute('aria-label', `${t('add')}: ${item.name} ${size}, Bs ${price}`);
      b.onclick = () => addToCart({ name: item.name, size, price });
      sizes.append(b);
    });
    li.append(el('i', 'mini'), info, sizes); list.append(li);
  });
}

/* ---------- builder ---------- */
const bases = SERIES.flatMap((s) => s.items.map((i) => ({ ...i, series: s })));
const build = { base: bases.findIndex((b) => b.name === 'Taro'), topping: 'boba', size: 'L' };
let cup3d = null;
const priceFor = () => { const b = bases[build.base]; const [m, l] = b.price ?? [SIZES.M, SIZES.L]; return (build.size === 'M' ? m : l) + (TOPPINGS.find((x) => x.id === build.topping)?.price ?? 0); };
function paintBuilder() {
  const sel = $('#b-base'); sel.textContent = '';
  let i = 0;
  SERIES.forEach((s) => { const g = el('optgroup'); g.label = s[lang]; s.items.forEach((item) => g.append(new Option(item.name, i++))); sel.append(g); });
  sel.value = build.base;
  const chips = (node, options, key) => {
    node.textContent = '';
    options.forEach(([value, label]) => { const b = el('button', null, label); b.type = 'button'; b.setAttribute('aria-pressed', String(build[key] === value)); b.onclick = () => { build[key] = value; paintBuilder(); [...node.children].find((c) => c.textContent === label)?.focus(); }; node.append(b); });
  };
  chips($('#b-extra'), [['', t('none')], ...TOPPINGS.map((x) => [x.id, `${x[lang]} +${x.price}`])], 'topping');
  chips($('#b-size'), [['M', `${t('medium')} 16 oz`], ['L', `${t('large')} 21 oz`]], 'size');
  $('#b-price').textContent = `Bs ${priceFor()}`;
  cup3d?.set({ color: bases[build.base].color, topping: build.topping, big: build.size === 'L' });
}
$('#b-base').onchange = (e) => { build.base = Number(e.target.value); paintBuilder(); };
$('#b-add').onclick = () => addToCart({ name: bases[build.base].name, size: build.size, extra: TOPPINGS.find((x) => x.id === build.topping)?.[lang] ?? '', price: priceFor() });
// create the second WebGL scene only when it is close to the screen
new IntersectionObserver((es, obs) => { if (es[0].isIntersecting) { obs.disconnect(); try { cup3d = createCupScene($('#cup-canvas'), '/img/logo.png', reduced); paintBuilder(); } catch (e) { console.warn('3D unavailable', e); $('.builder .stage').hidden = true; } } }, { rootMargin: '600px' }).observe($('#arma'));

/* ---------- gallery ---------- */
GALLERY.forEach((g) => {
  const fig = el('figure');
  if (g.v) { const v = el('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `/video/${g.v}.jpg`, src: `/video/${g.v}.mp4` }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); fig.append(v); watch(v); }
  else { const img = el('img'); img.src = `/img/photos/${g.p}.webp`; img.loading = 'lazy'; img.alt = 'Bubble Tea House'; fig.style.aspectRatio = g.r; fig.append(img); }
  $('#g-track').append(fig);
});

/* ---------- branches ---------- */
function paintBranches() {
  const grid = $('#branch-grid'); grid.textContent = '';
  const open = isOpenNow();
  BRANCHES.forEach((b) => {
    const card = el('article', 'branch');
    const a = el('a', 'btn', t('map')); a.href = b.map; a.target = '_blank'; a.rel = 'noopener';
    const pic = el('img'); pic.src = `/img/cups/${b.id === 'ventura' ? 'sandia' : 'acai'}.webp`; pic.alt = ''; pic.loading = 'lazy';
    card.append(pic, el('span', `status ${open ? 'on' : ''}`, t(open ? 'openNow' : 'closedNow')), el('h3', null, b.name), el('p', null, 'Santa Cruz de la Sierra'), a);
    grid.append(card);
  });
}

/* ---------- boot ---------- */
applyStatic();
const bot = initBot(lenis);
initOrder(lenis);
initBooking();
document.querySelectorAll('[data-lang]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); b.onclick = () => setLang(b.dataset.lang); });
onLang((l) => {
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  copyFor(FLAVORS[index]); paintSpecials(); paintMenu(); paintBuilder(); paintBranches(); bot.relang(); ScrollTrigger.refresh();
});
paintSpecials(); paintMenu(); paintBuilder(); paintBranches();
show(0, 1, false);
startAuto();

const bar = $('#top-bar');
ScrollTrigger.create({ start: () => hero.offsetHeight - 90, end: 'max', onToggle: (s) => bar.classList.toggle('solid', s.isActive) });

if (!reduced) {
  gsap.utils.toArray('main h2').forEach((h) => gsap.from(h, { y: 70, opacity: 0, rotation: -2, duration: 0.9, ease: 'back.out(1.4)', scrollTrigger: { trigger: h, start: 'top 90%' } }));
  gsap.from('#special-grid .card', { y: 120, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '#special-grid', start: 'top 85%' } });
  gsap.from('.branch', { scale: 0.86, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#branch-grid', start: 'top 85%' } });
  gsap.from('.giant', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  // gallery: scroll drives a sideways ride
  const track = $('#g-track');
  gsap.matchMedia().add('(min-width: 900px) and (min-height: 560px)', () => {
    $('.gallery').classList.add('pinned');
    const dist = () => track.scrollWidth - innerWidth + 80;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    return () => { $('.gallery').classList.remove('pinned'); gsap.set(track, { clearProps: 'transform' }); };
  });
}

const done = () => {
  fitWord();
  const loader = $('#loader');
  if (!loader) return;
  if (reduced) return loader.remove();
  gsap.timeline()
    .to(loader, { clipPath: 'circle(0% at 50% 50%)', duration: 0.8, ease: 'power3.inOut', delay: 0.2 })
    .add(() => loader.remove())
    .from('#cup-img', { y: innerHeight * 0.6, rotation: 18, duration: 1.1, ease: 'back.out(1.2)' }, '-=0.45')
    .from(word, { y: 120, opacity: 0, duration: 1, ease: 'expo.out' }, '<0.1')
    .from('.hero-copy > *, .hero-nav, #top-bar', { y: 30, opacity: 0, duration: 0.6, stagger: 0.07, clearProps: 'all' }, '<0.2');
};
Promise.race([Promise.all([document.fonts.ready, cupImg.decode().catch(() => {})]), new Promise((r) => setTimeout(r, 2500))]).then(() => { done(); ScrollTrigger.refresh(); });
