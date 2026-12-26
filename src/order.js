import { WHATSAPP, BRANCHES, HOURS } from './data.js';
import { t, lang, onLang } from './i18n.js';

const $ = (s) => document.querySelector(s);
export const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const openWa = (text) => window.open(waLink(text), '_blank', 'noopener');

// "Now" in Santa Cruz (UTC-4, no daylight saving), read with the UTC getters.
export const boliviaNow = () => new Date(Date.now() - 4 * 3600e3);
export const isOpenNow = () => { const n = boliviaNow(); return n.getUTCDay() !== HOURS.closedDay && n.getUTCHours() >= HOURS.open && n.getUTCHours() < HOURS.close; };

let cart = [];
try { const saved = JSON.parse(localStorage.getItem('bth-cart')); if (Array.isArray(saved)) cart = saved.filter((i) => i && typeof i.key === 'string' && typeof i.name === 'string' && i.qty > 0); } catch {}
const save = () => { try { localStorage.setItem('bth-cart', JSON.stringify(cart)); } catch {} };

let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 1600);
}

export function addToCart({ name, size = '', extra = '', price = null }) {
  const key = [name, size, extra].join('|');
  const found = cart.find((i) => i.key === key);
  if (found) found.qty += 1; else cart.push({ key, name, size, extra, price, qty: 1 });
  save(); render(); toast(`${t('added')}: ${name}`);
  const badge = $('#cart-count'); badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
}

const total = () => cart.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0);

function render() {
  $('#cart-count').textContent = cart.reduce((s, i) => s + i.qty, 0);
  const list = $('#cart-items'); list.textContent = '';
  if (!cart.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = t('cartEmpty'); list.append(p); }
  cart.forEach((item) => {
    const row = document.createElement('div'); row.className = 'cart-row';
    const info = document.createElement('div');
    const b = document.createElement('b'); b.textContent = item.name;
    const sub = document.createElement('span'); sub.textContent = [item.size, item.extra, item.price != null ? `Bs ${item.price}` : t('ask')].filter(Boolean).join(' · ');
    info.append(b, sub);
    const qty = document.createElement('div'); qty.className = 'qty';
    const btn = (label, aria, delta) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.setAttribute('aria-label', `${t(aria)}: ${item.name}`); x.onclick = () => { item.qty += delta; cart = cart.filter((i) => i.qty > 0); save(); render(); }; return x; };
    const n = document.createElement('span'); n.textContent = item.qty;
    qty.append(btn('−', 'less', -1), n, btn('+', 'more', 1));
    row.append(info, qty); list.append(row);
  });
  const pending = cart.some((i) => i.price == null);
  $('#cart-total').textContent = `Bs ${total()}${pending ? ` ${t('pending')}` : ''}`;
  $('#checkout').disabled = !cart.length;
}

export function initOrder(lenis) {
  const drawer = $('#drawer');
  const open = () => { drawer.showModal(); lenis?.stop(); };
  document.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', open));
  $('#drawer-close').onclick = () => drawer.close();
  drawer.addEventListener('close', () => lenis?.start());
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  document.querySelectorAll('select[data-branches]').forEach((s) => BRANCHES.forEach((b) => s.add(new Option(b.name, b.id))));
  const form = $('#order-form');
  const address = form.elements.address;
  form.elements.mode.forEach((r) => r.addEventListener('change', () => { $('#address-row').hidden = form.elements.mode.value !== 'delivery'; }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const f = form.elements, err = $('#order-error'); err.textContent = '';
    if (!f.name.value.trim()) { err.textContent = t('errName'); f.name.focus(); return; }
    const delivery = f.mode.value === 'delivery';
    if (delivery && !address.value.trim()) { err.textContent = t('errAddress'); address.focus(); return; }
    const es = lang === 'es';
    const lines = cart.map((i) => `• ${i.qty} x ${i.name}${i.size ? ` (${i.size})` : ''}${i.extra ? ` + ${i.extra}` : ''}${i.price != null ? `: Bs ${i.price * i.qty}` : ''}`);
    openWa([
      es ? '¡Hola Bubble Tea House! Quiero hacer un pedido:' : 'Hi Bubble Tea House! I would like to order:',
      ...lines,
      `${t('total')}: Bs ${total()}${cart.some((i) => i.price == null) ? ` ${t('pending')}` : ''}`,
      `${t('name')}: ${f.name.value.trim()}`,
      `${t('branch')}: ${f.branch.selectedOptions[0].textContent}`,
      `${t('mode')}: ${delivery ? `${t('delivery')}, ${address.value.trim()}` : t('pickup')}`,
    ].join('\n'));
  });
  onLang(render); render();
}

export function initBooking() {
  const form = $('#book-form'), f = form.elements;
  const iso = (d) => d.toISOString().slice(0, 10);
  f.date.min = iso(boliviaNow());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#book-error'); err.textContent = '';
    const fail = (key, el) => { err.textContent = t(key); el.focus(); };
    const now = boliviaNow();
    if (!f.name.value.trim()) return fail('errName', f.name);
    if (!f.date.value || f.date.value < iso(now)) return fail('errDate', f.date);
    if (new Date(`${f.date.value}T12:00:00Z`).getUTCDay() === HOURS.closedDay) return fail('errMonday', f.date);
    const [h, m] = f.time.value.split(':').map(Number);
    if (!f.time.value || h < HOURS.open || h > HOURS.close || (h === HOURS.close && m > 0)) return fail('errTime', f.time);
    if (f.date.value === iso(now) && f.time.value <= now.toISOString().slice(11, 16)) return fail('errPast', f.time);
    const people = Number(f.people.value);
    if (!Number.isInteger(people) || people < 1 || people > 200) return fail('errPeople', f.people);
    openWa([
      lang === 'es' ? '¡Hola Bubble Tea House! Quiero reservar:' : 'Hi Bubble Tea House! I would like to book:',
      `${t('type')}: ${f.type.selectedOptions[0].textContent}`,
      `${t('name')}: ${f.name.value.trim()}`,
      `${t('branch')}: ${f.branch.selectedOptions[0].textContent}`,
      `${t('date')}: ${f.date.value}  ${t('time')}: ${f.time.value}`,
      `${t('people')}: ${people}`,
      f.note.value.trim() ? `${t('note')}: ${f.note.value.trim()}` : '',
    ].filter(Boolean).join('\n'));
  });
}
