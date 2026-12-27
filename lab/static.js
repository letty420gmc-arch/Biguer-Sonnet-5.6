import gsap from 'gsap';
import { F, chrome, NAMES, reduced, el, $, orderLink, cupSrc } from './src/common.js';
import { WHATSAPP } from '../src/data.js';
import './src/static.css';

const n = Math.min(5, Math.max(1, Number(new URLSearchParams(location.search).get('v')) || 1));
const k = 'ABCDE'[n - 1];
document.title = `${n}. ${NAMES[n - 1]} · Bubble Tea House`;
const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const hello = wa('¡Hola Bubble Tea House! Quiero hacer un pedido.');
const link = (cls, text, href = hello) => { const a = el('a', cls, text); a.href = href; if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
const root = el('div', `h ${k}`);
const nav = el('nav', null, '<a href="/"><img src="/img/logo.png" alt="Bubble Tea House"></a><ul><li><a href="/#menu">Menú</a></li><li><a href="/#arma">Armá el tuyo</a></li><li><a href="/#sucursales">Sucursales</a></li><li><a href="/#reservar">Reservar</a></li></ul>');
const order = link('order', 'Mi pedido'); nav.append(order);
nav.style.color = { A: '#fff', B: '#101411', C: '#2a1200', D: '#fff', E: '#fff' }[k];
document.body.append(root);
chrome(n);

const hint = el('div', 'tip'); document.body.append(hint);
const say = (text) => { hint.textContent = text; gsap.fromTo(hint, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, delay: 0.8 }); gsap.to(hint, { autoAlpha: 0, delay: 6 }); };
const cup = (id, cls = '') => { const i = el('img', `cup ${cls}`); i.src = `/img/cups/${id}.webp`; i.alt = id; i.draggable = false; return i; };
const float = (t, amp = 12) => { if (!reduced) gsap.to(t, { y: -amp, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.25, from: 'random' } }); };
function burst(x, y, color, count = 22) {
  if (reduced) return;
  for (let i = 0; i < count; i++) {
    const d = el('i', 'pearl'); const s = gsap.utils.random(12, 30);
    Object.assign(d.style, { width: `${s}px`, height: `${s}px`, left: `${x - s / 2}px`, top: `${y - s / 2}px`, backgroundColor: color });
    document.body.append(d);
    const a = Math.random() * Math.PI * 2, v = gsap.utils.random(60, 240);
    gsap.timeline({ onComplete: () => d.remove() })
      .to(d, { x: Math.cos(a) * v, y: Math.sin(a) * v - 60, duration: 0.45, ease: 'power2.out' })
      .to(d, { y: `+=${innerHeight * 0.7}`, x: `+=${Math.cos(a) * 60}`, opacity: 0, duration: 0.8, ease: 'power2.in' });
  }
}
// swipe without stealing clicks
function swipe(target, fn) {
  let x = null, y = 0;
  target.addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button')) { x = e.clientX; y = e.clientY; } });
  target.addEventListener('pointerup', (e) => { if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y)) fn(dx < 0 ? 1 : -1); x = null; });
}
function swatches(pick) {
  const box = el('div', 'sw');
  F.forEach((f, i) => { const b = el('button', null, `<img src="${cupSrc(f)}" alt="">`); b.type = 'button'; b.style.background = f.bg; b.setAttribute('aria-label', f.name); b.onclick = (e) => pick(i, e); box.append(b); });
  return { box, mark: (i) => [...box.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))) };
}

/* 1. POSTER: swipe between flavour worlds, circle wipe, tilting cup */
function poster() {
  const wipe = el('div', 'wipe'), big = el('div', 'big'), c = cup('sandia', 'a');
  const l = el('div', 'a l', '<h1></h1><p></p>'), r = el('div', 'a r', '<div class="price"></div>');
  const buy = link('btn', 'Agregar al pedido'); r.append(buy);
  let i = 0, busy = false;
  const sw = swatches((j, e) => go(j, e.clientX, e.clientY));
  root.append(wipe, nav, big, c, l, r, sw.box);
  const text = (f) => {
    big.textContent = ''; [...f.word].forEach((ch) => { const s = el('span', null, ch); s.onpointerenter = () => gsap.fromTo(s, { y: -34, rotation: gsap.utils.random(-14, 14) }, { y: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1,.35)' }); big.append(s); });
    big.style.color = f.accent; big.style.fontSize = `${Math.min(innerWidth * 1.5 / Math.max(f.word.length, 4), innerHeight * 0.4)}px`;
    l.children[0].textContent = f.name; l.children[1].textContent = f.tag; r.children[0].textContent = f.price; r.children[0].classList.toggle('ask', f.price.startsWith('Consultar'));
    c.src = cupSrc(f); buy.href = orderLink(f); sw.mark(i);
  };
  function go(j, x = innerWidth / 2, y = innerHeight / 2) {
    j = (j + F.length) % F.length; if (busy || j === i) return; busy = true; const dir = j > i || (i === F.length - 1 && j === 0) ? 1 : -1; i = j; const f = F[i];
    wipe.style.background = f.bg;
    gsap.timeline({ onComplete: () => { root.style.background = f.bg; gsap.set(wipe, { autoAlpha: 0 }); busy = false; } })
      .fromTo(wipe, { autoAlpha: 1, clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, duration: 0.8, ease: 'power3.inOut' })
      .to(c, { x: -dir * innerWidth * 0.6, rotation: -dir * 30, duration: 0.35, ease: 'power2.in' }, 0)
      .add(() => { text(f); gsap.from(big.children, { yPercent: -130, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'back.out(2)' }); }, 0.37)
      .fromTo(c, { x: dir * innerWidth * 0.6, rotation: dir * 30 }, { x: 0, rotation: 0, duration: 0.9, ease: 'back.out(1.3)', immediateRender: false }, 0.4);
  }
  text(F[0]); float(c);
  swipe(root, (d) => go(i + d));
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  const tilt = gsap.quickTo(c, 'rotation', { duration: 0.8 });
  root.addEventListener('pointermove', (e) => { if (!busy && e.pointerType === 'mouse') tilt((e.clientX / innerWidth - 0.5) * 14); });
  c.onclick = (e) => { burst(e.clientX, e.clientY, F[i].pearl); gsap.fromTo(c, { scale: 0.93 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,.35)' }); };
  say('Deslizá para cambiar de sabor y tocá el vaso');
}

/* 2. SPLIT: throw the cup around, shake it, change flavour */
function split() {
  const block = el('div', 'a block'), copy = el('div', 'a copy', '<h1></h1><p>Té natural fresco, crema o frutas, y boba en caramelo de la casa.</p>');
  const h1 = copy.firstChild; ['Tu', 'antojo,', 'con', 'bobas.'].forEach((w) => h1.append(el('span', 'w', w), ' '));
  const row = el('div', 'row'); const buy = link('btn', 'Pedir por WhatsApp'); row.append(buy, link('btn o', 'Ver menú', '/#menu'));
  const sw = swatches((j) => go(j)); copy.append(row, sw.box);
  const c = cup('acai', 'a'), tag = el('div', 'a tag', '<span></span><div class="price"></div>');
  root.append(block, nav, copy, c, tag);
  let i = 2;
  const paint = () => { const f = F[i]; c.src = cupSrc(f); block.style.background = f.bg; tag.children[0].textContent = f.name.split(' &')[0].replace('Bubble Dango ', ''); tag.children[1].textContent = f.price.replace('Consultar precio', 'Preguntá').replace('desde ', ''); buy.href = orderLink(f); sw.mark(i); };
  function go(j) {
    j = (j + F.length) % F.length; if (j === i) return; i = j; gsap.killTweensOf(c, 'rotation,scale,x');
    gsap.timeline().to(c, { scale: 0.2, rotation: -180, x: 0, duration: 0.3, ease: 'power2.in' }).add(paint).to(c, { scale: 1, rotation: 6, duration: 0.8, ease: 'back.out(1.7)' });
    gsap.fromTo(block, { scale: 0.92 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,.4)' });
    gsap.fromTo(tag, { rotation: -370, scale: 0 }, { rotation: -10, scale: 1, duration: 0.9, ease: 'back.out(1.5)' });
  }
  paint(); gsap.set(c, { rotation: 6 }); gsap.set(tag, { rotation: -10 }); float(c, 14);
  let start = null, moved = 0;
  c.addEventListener('pointerdown', (e) => { e.stopPropagation(); start = [e.clientX, e.clientY]; moved = 0; c.setPointerCapture(e.pointerId); gsap.killTweensOf(c, 'x,rotation'); });
  c.addEventListener('pointermove', (e) => { if (!start) return; const dx = e.clientX - start[0]; moved = Math.max(moved, Math.hypot(dx, e.clientY - start[1])); gsap.set(c, { x: dx, rotation: 6 + dx * 0.12 }); });
  const release = (e) => {
    if (!start) return; const dx = e.clientX - start[0]; start = null;
    if (moved < 8) { burst(e.clientX, e.clientY, F[i].pearl, 30); gsap.fromTo(c, { rotation: -14 }, { rotation: 6, duration: 1.1, ease: 'elastic.out(1.4,.2)' }); return; }
    if (Math.abs(dx) > 110) go(i + (dx < 0 ? 1 : -1)); else gsap.to(c, { x: 0, rotation: 6, duration: 1, ease: 'elastic.out(1,.35)' });
  };
  c.addEventListener('pointerup', release); c.addEventListener('pointercancel', release);
  if (!reduced) gsap.from(h1.children, { yPercent: 120, rotation: 12, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'back.out(2)' });
  say('Arrastrá el vaso, o tocalo para agitarlo');
}

/* 3. LINEUP: drag the shelf, pick a cup */
function lineup() {
  const list = [['thai', 'Té Tailandés', 80, '#d4560c', 'Consultar precio'], ...F.map((f, i) => [f.id, f.name, [92, 96, 94, 66, 84, 86][[1, 0, 2, 3, 4, 5].indexOf(i)], f.bg, f.price]), ['mango', 'Mango', 100, '#d99a00', 'Consultar precio']];
  const h1 = el('h1', null, '¿Cuál te llevás hoy?'), p = el('p', null, 'Elegí un sabor y pedilo por WhatsApp.'), shelf = el('div', 'a shelf'), track = el('div', 'track');
  const cta = el('div', 'a cta row'); const buy = link('btn', 'Armar mi pedido'); cta.append(buy, link('btn o', 'Ver menú', '/#menu'));
  shelf.append(track); root.append(nav, h1, p, shelf, cta);
  let x = 0, vel = 0, down = null, moved = 0, sel = -1;
  const figs = list.map(([id, name, h], i) => { const fig = el('figure'); const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', name); const img = cup(id); img.style.height = `${h}%`; b.append(img); fig.append(b, el('figcaption', null, name)); b.onclick = () => { if (moved < 8) pick(i); }; track.append(fig); return fig; });
  const limit = () => Math.max(0, (track.scrollWidth - innerWidth) / 2 + 24);
  const center = (i) => { const f = figs[i]; x = gsap.utils.clamp(-limit(), limit(), track.offsetWidth / 2 - (f.offsetLeft + f.offsetWidth / 2)); vel = 0; };
  function pick(i) {
    sel = i; const [, name, , color, price] = list[i];
    figs.forEach((f, j) => { f.classList.toggle('on', i === j); gsap.to(f.querySelector('button'), { scale: i === j ? 1.16 : 0.92, duration: 0.6, ease: 'back.out(2)' }); });
    gsap.fromTo(figs[i].querySelector('img'), { y: 0 }, { y: -60, duration: 0.28, yoyo: true, repeat: 1, ease: 'power2.out' });
    gsap.to(root, { '--top': color, duration: 0.6 });
    h1.textContent = name; p.textContent = price; buy.textContent = 'Pedir este'; buy.href = wa(`¡Hola Bubble Tea House! Quiero un ${name}.`);
    gsap.fromTo(h1, { y: 40, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' });
    const r = figs[i].getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, '#fff', 14); center(i);
  }
  shelf.addEventListener('pointerdown', (e) => { down = e.clientX; moved = 0; vel = 0; });
  addEventListener('pointermove', (e) => { if (down === null) return; const d = e.clientX - down; down = e.clientX; moved += Math.abs(d); x = gsap.utils.clamp(-limit(), limit(), x + d); vel = d; });
  addEventListener('pointerup', () => { down = null; }); addEventListener('pointercancel', () => { down = null; });
  addEventListener('wheel', (e) => { x = gsap.utils.clamp(-limit(), limit(), x - (e.deltaY + e.deltaX) * 0.8); }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') pick((sel + 1) % list.length); if (e.key === 'ArrowLeft') pick((sel + list.length - 1) % list.length); });
  let cur = 0;
  gsap.ticker.add(() => {
    if (down === null) { x = gsap.utils.clamp(-limit(), limit(), x + vel); vel *= 0.93; }
    const d = (x - cur) * 0.14; cur += d; track.style.transform = `translateX(${cur}px)`;
    figs.forEach((f) => { f.firstChild.style.rotate = `${gsap.utils.clamp(-14, 14, -d * 0.35)}deg`; }); // cups lean as the shelf moves
  });
  if (!reduced) gsap.from(figs, { y: -innerHeight, stagger: 0.09, duration: 1.1, ease: 'bounce.out' });
  say('Arrastrá la barra y tocá un vaso');
}

/* 4. VIDEO: five clips, hold for slow motion */
function video() {
  const clips = [
    ['tropical', 'Hecho al momento.', 'En Santa Cruz.', 'Bubble tea, mochi y sagu. Martes a domingo, de 9 a 21.'],
    ['popping', 'Bobas que', 'explotan.', 'Popping boba de frutas. Extra por Bs 4.'],
    ['sagu', 'Para tomar', 'con cuchara.', 'Bubble sagu: budín, gelatina, sagu y popping.'],
    ['mochi', 'Mochi para', 'compartir.', 'Oreo, leche Nido, taro o matcha. Bs 30.'],
    ['dango', 'Un sorbo,', 'un mordisco.', 'Bubble dango con espuma de queso.'],
  ];
  const stage = el('div', 'a stage'), shade = el('div', 'a shade'), copy = el('div', 'a copy', '<h1><b></b><span></span></h1><p></p>');
  const row = el('div', 'row'); row.append(link('btn', 'Pedir ahora'), link('btn o', 'Reservar mesa', '/#reservar')); copy.append(row);
  const chips = el('div', 'clips'), bar = el('div', 'bar', '<i></i>');
  root.append(stage, shade, nav, copy, chips, bar);
  const vids = clips.map(([id]) => { const v = el('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `/video/${id}.jpg`, src: `/video/${id}.mp4` }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); stage.append(v); return v; });
  let i = -1, t = 0;
  clips.forEach(([id], j) => { const b = el('button', null, `<img src="/video/${id}.jpg" alt="">`); b.type = 'button'; b.setAttribute('aria-label', clips[j][1] + ' ' + clips[j][2]); b.onclick = () => go(j); chips.append(b); });
  function go(j) {
    j = (j + clips.length) % clips.length; if (j === i) return; const old = vids[i]; i = j; t = 0; const v = vids[i]; const [, a, b, p] = clips[i];
    stage.append(v); v.currentTime = 0; v.play().catch(() => {});
    gsap.fromTo(v, { clipPath: 'inset(0 0 0 100%)', scale: 1.25, opacity: 1 }, { clipPath: 'inset(0 0 0 0%)', scale: 1.05, duration: 1, ease: 'power4.inOut', onComplete: () => old?.pause() });
    copy.querySelector('b').textContent = a; copy.querySelector('span').textContent = b; copy.querySelector('p').textContent = p;
    gsap.fromTo([copy.querySelector('b'), copy.querySelector('span'), copy.querySelector('p')], { x: -90, opacity: 0, skewX: 12 }, { x: 0, opacity: 1, skewX: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' });
    [...chips.children].forEach((c, k2) => c.setAttribute('aria-pressed', String(k2 === i)));
  }
  go(0);
  gsap.ticker.add((_, ms) => { if (reduced) return; t += (vids[i].playbackRate * ms) / 1000; bar.firstChild.style.width = `${Math.min(100, (t / 8) * 100)}%`; if (t > 8) go(i + 1); });
  const slow = (on) => { vids[i].playbackRate = on ? 0.3 : 1; root.classList.toggle('slow', on); };
  root.addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button')) slow(true); });
  addEventListener('pointerup', () => slow(false)); addEventListener('pointercancel', () => slow(false));
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  swipe(root, (d) => go(i + d));
  const px = gsap.quickTo(stage, 'x', { duration: 1 }), py = gsap.quickTo(stage, 'y', { duration: 1 });
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px((e.clientX / innerWidth - 0.5) * -26); py((e.clientY / innerHeight - 0.5) * -18); } });
  say('Mantené apretado para cámara lenta, deslizá para cambiar');
}

/* 5. TILES: tilt on hover, tap to open the flavour full screen */
function tiles() {
  const main = el('div', 't main', '<h1>Elegí tu color.</h1>'); main.style.setProperty('--c', '#c8f53c');
  const mc = cup('sandia'); const row = el('div', 'row'); row.append(link('btn', 'Pedir')); main.append(mc, row);
  root.append(nav, main);
  const data = [F[1], F[2], F[4], F[5]];
  let m = 0;
  main.addEventListener('click', (e) => { if (e.target.closest('a')) return; m = (m + 1) % F.length; const f = F[m]; gsap.to(main, { '--c': f.accent, duration: 0.5 }); gsap.timeline().to(mc, { xPercent: 130, rotation: 30, duration: 0.3, ease: 'power2.in' }).add(() => { mc.src = cupSrc(f); }).to(mc, { xPercent: 0, rotation: 5, duration: 0.7, ease: 'back.out(1.6)' }); burst(e.clientX, e.clientY, f.bg, 16); });
  data.forEach((f) => {
    const tile = el('button', 't', `<h2>${f.name.replace('Sagu ', '').replace(' & Leche Condensada', '')}</h2><i>${f.price.replace(' precio', '')}</i>`); tile.type = 'button'; tile.style.setProperty('--c', f.bg); const img = cup(f.id); tile.append(img); root.append(tile);
    tile.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = tile.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; gsap.to(tile, { rotationY: dx * 14, rotationX: -dy * 14, transformPerspective: 800, duration: 0.4 }); gsap.to(img, { x: dx * 40, y: dy * 24 - 14, scale: 1.1, rotation: dx * 16, duration: 0.4 }); });
    tile.addEventListener('pointerleave', () => { gsap.to(tile, { rotationX: 0, rotationY: 0, duration: 0.6 }); gsap.to(img, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.6 }); });
    tile.onclick = () => open(f, tile);
  });
  function open(f, tile) {
    const r = tile.getBoundingClientRect();
    const full = el('div', 'full', `<div class="word">${f.word}</div><div class="info2"><h2>${f.name}</h2><p>${f.tag}</p><div class="price">${f.price}</div></div>`); full.setAttribute('role', 'dialog'); full.setAttribute('aria-label', f.name);
    full.style.background = f.bg; full.querySelector('.word').style.color = f.accent;
    const c = cup(f.id, 'hero'), x = el('button', 'x2', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar'); full.querySelector('.info2').append(link('btn', 'Pedir este', orderLink(f))); full.append(c, x); document.body.append(full);
    const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 30px)`;
    gsap.fromTo(full, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.7, ease: 'power4.inOut' });
    gsap.from(c, { y: innerHeight * 0.6, rotation: 40, duration: 1, delay: 0.3, ease: 'back.out(1.3)' });
    gsap.from(full.querySelectorAll('.word, .info2 > *'), { y: 60, opacity: 0, stagger: 0.08, delay: 0.45, duration: 0.6 });
    c.onclick = (e) => { burst(e.clientX, e.clientY, f.pearl, 30); gsap.fromTo(c, { rotation: -10 }, { rotation: 0, duration: 1, ease: 'elastic.out(1.3,.25)' }); };
    const close = () => { removeEventListener('keydown', esc); gsap.to(full, { clipPath: from, duration: 0.55, ease: 'power3.inOut', onComplete: () => { full.remove(); tile.focus({ preventScroll: true }); } }); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', esc); x.onclick = close; x.focus({ preventScroll: true });
  }
  if (!reduced) gsap.from('.E .t', { scale: 0.6, opacity: 0, rotation: () => gsap.utils.random(-12, 12), stagger: 0.09, duration: 0.8, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
  say('Tocá un color para abrirlo');
}

({ A: poster, B: split, C: lineup, D: video, E: tiles })[k]();
