// Receptionist: answers from the site's own data, no API needed.
// If /api/chat is configured (DeepSeek or NVIDIA key), unknown questions go there.
import { BRANCHES, FLAVORS, SPECIALS, SERIES, TOPPINGS, SIZES, INSTAGRAM } from './data.js';
import { lang } from './i18n.js';
import { waLink, isOpenNow } from './order.js';

export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9& ]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (q, ...words) => words.some((w) => new RegExp(`(^| )${w}`).test(q));

const catalogue = () => [
  ...FLAVORS.map((f) => ({ names: [f.es.name, f.en.name], label: f[lang].name, price: f.from ? [SIZES.M, SIZES.L] : f.price })),
  ...SPECIALS.map((f) => ({ names: [f.es.name, f.en.name], label: f[lang].name, price: f.price })),
  ...SERIES.flatMap((s) => s.items.map((i) => ({ names: [i.name], label: i.name, price: i.price ?? [SIZES.M, SIZES.L], desc: i.desc }))),
];

function findDrink(q) {
  const words = ` ${q} `;
  let best = null, score = 0;
  for (const item of catalogue()) {
    for (const n of item.names) {
      const key = norm(n);
      let s = words.includes(` ${key} `) ? key.length + 10 : 0;
      if (!s) { // first distinctive word, e.g. "taro", "sandia", "mochi"
        const first = key.split(' ').find((w) => w.length > 3 && !['bubble', 'sagu', 'sago', 'with', 'leche', 'latte', 'green', 'clasico'].includes(w));
        if (first && words.includes(` ${first} `)) s = first.length;
      }
      if (s > score) { best = item; score = s; }
    }
  }
  return best;
}

export function answer(text) {
  const q = norm(text), es = lang === 'es';
  const say = (a, b) => (es ? a : b);
  const priceOf = (p) => (p == null ? say('se consulta por WhatsApp', 'is quoted on WhatsApp') : Array.isArray(p) ? say(`Bs ${p[0]} mediano, Bs ${p[1]} grande`, `Bs ${p[0]} medium, Bs ${p[1]} large`) : `Bs ${p}`);
  const wa = { label: say('Abrir WhatsApp', 'Open WhatsApp'), href: waLink(say('¡Hola! Tengo una consulta.', 'Hi! I have a question.')) };
  const go = (label, href) => ({ label, href });

  if (has(q, 'reserv', 'book', 'mesa', 'table', 'cumple', 'birthday', 'evento', 'event'))
    return { text: say('Podés reservar mesa o consultar por un evento en el formulario. Se abre WhatsApp con todo listo y te confirmamos por ahí.', 'Book a table or ask about an event with the form. WhatsApp opens with everything filled in and we confirm there.'), link: go(say('Ir a reservas', 'Go to booking'), '#reservar') };
  if (has(q, 'delivery', 'envio', 'domicilio', 'pedidosya', 'llevar', 'deliver'))
    return { text: say('Sí. Agregá tus bebidas al pedido, elegí "Delivery" y se envía por WhatsApp. También estamos en PedidosYa.', 'Yes. Add drinks to your order, choose "Delivery" and it goes out on WhatsApp. We are also on PedidosYa.'), link: go(say('Ver el menú', 'See the menu'), '#menu') };
  if (has(q, 'hora', 'hour', 'abren', 'abierto', 'open', 'cierran', 'close', 'lunes', 'monday', 'domingo', 'sunday', 'horario'))
    return { text: say(`Atendemos de martes a domingo, de 9:00 a 21:00. Lunes cerrado. Ahora está ${isOpenNow() ? 'abierto' : 'cerrado'}.`, `We open Tuesday to Sunday, 9:00 am to 9:00 pm. Closed Mondays. Right now we are ${isOpenNow() ? 'open' : 'closed'}.`) };
  if (has(q, 'donde', 'direccion', 'ubica', 'sucursal', 'where', 'address', 'location', 'branch', 'ventura', 'isuto', 'llegar'))
    return { text: say(`Tenemos 2 sucursales en Santa Cruz: ${BRANCHES.map((b) => b.name).join(' y ')}.`, `We have 2 branches in Santa Cruz: ${BRANCHES.map((b) => b.name).join(' and ')}.`), link: go(say('Ver sucursales', 'See branches'), '#sucursales') };

  const drink = findDrink(q);
  if (drink) return { text: `${drink.label}: ${priceOf(drink.price)}.${drink.desc ? ` ${drink.desc[es ? 0 : 1]}.` : ''}`, link: go(say('Ver el menú', 'See the menu'), '#menu') };

  if (has(q, 'topping', 'extra', 'boba', 'popping', 'flan', 'perla', 'pearl'))
    return { text: `${say('Extras', 'Extras')}: ${TOPPINGS.map((x) => `${x[lang]} +Bs ${x.price}`).join(', ')}.`, link: go(say('Armar el mío', 'Build mine'), '#arma') };
  if (has(q, 'precio', 'cuesta', 'vale', 'cuanto', 'price', 'cost', 'how much'))
    return { text: say(`Los bubble tea de carta cuestan Bs ${SIZES.M} (mediano) y Bs ${SIZES.L} (grande). Taro Bs 19 / 23. Sandía & Coco y Açaí Bs 39 (700 ml). Mochi Bites Bs 30. Preguntame por cualquier sabor.`, `Menu bubble teas are Bs ${SIZES.M} (medium) and Bs ${SIZES.L} (large). Taro Bs 19 / 23. Watermelon & Coconut and Açaí Bs 39 (700 ml). Mochi Bites Bs 30. Ask me about any flavour.`) };
  if (has(q, 'pedir', 'pido', 'pedido', 'ordenar', 'order', 'comprar', 'buy', 'como'))
    return { text: say('Fácil: elegí tus bebidas, abrí "Mi pedido", poné tu nombre y sucursal, y enviá por WhatsApp.', 'Easy: pick your drinks, open "My order", add your name and branch, and send it on WhatsApp.'), link: go(say('Ver el menú', 'See the menu'), '#menu') };
  if (has(q, 'menu', 'sabor', 'carta', 'flavo', 'recomien', 'recommend', 'bebida', 'drink'))
    return { text: say(`Hay series ${SERIES.map((s) => s.es).join(', ')}, además de temporada y postres. Si te gusta lo fresco, probá Sandía & Coco; si preferís cremoso, Taro.`, `We have ${SERIES.map((s) => s.en).join(', ')} series, plus seasonal drinks and desserts. For something fresh try Watermelon & Coconut; for creamy, Taro.`), link: go(say('Ver el menú', 'See the menu'), '#menu') };
  if (has(q, 'leche', 'milk', 'vegan', 'almendra', 'almond', 'coco', 'lactos'))
    return { text: say('Podés pedir varias bebidas con leche de almendras o de coco. Para alergias, confirmalo con el equipo por WhatsApp.', 'Several drinks can be made with almond or coconut milk. For allergies, please confirm with the team on WhatsApp.'), link: wa };
  if (has(q, 'instagram', 'foto', 'redes', 'social'))
    return { text: '@bubbleteahouse.bo', link: go('Instagram', INSTAGRAM) };
  if (has(q, 'hola', 'buenas', 'hello', 'hi', 'hey'))
    return { text: say('¡Hola! Soy Boba. Preguntame por precios, sabores, horarios, sucursales o cómo pedir.', 'Hi! I am Boba. Ask me about prices, flavours, hours, branches or how to order.') };
  if (has(q, 'gracias', 'thank'))
    return { text: say('¡A vos! Te esperamos.', 'Thank you! See you soon.') };
  return { unknown: true, text: say('Esa no la sé. El equipo te responde por WhatsApp.', 'I do not know that one. The team can answer on WhatsApp.'), link: wa };
}

export function initBot(lenis) {
  const $ = (s) => document.querySelector(s);
  const panel = $('#chat'), log = $('#chat-log'), input = $('#chat-input'), fab = $('#chat-fab'), chips = $('#chat-chips');
  const history = [];
  const msg = (who, text, link) => {
    const el = document.createElement('div'); el.className = `msg ${who}`; el.textContent = text;
    if (link) {
      const a = document.createElement('a'); a.href = link.href; a.textContent = link.label;
      if (link.href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } else a.addEventListener('click', (e) => { e.preventDefault(); toggle(false); lenis ? lenis.scrollTo(link.href, { offset: -70 }) : $(link.href).scrollIntoView(); });
      el.append(a);
    }
    log.append(el); log.scrollTop = log.scrollHeight; return el;
  };
  const send = async (text) => {
    msg('me', text); history.push({ role: 'user', content: text });
    let reply = answer(text);
    if (reply.unknown) {
      try {
        const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang, messages: history.slice(-6) }) });
        if (res.ok) { const data = await res.json(); if (data.reply) reply = { text: String(data.reply) }; }
      } catch {}
    }
    history.push({ role: 'assistant', content: reply.text });
    setTimeout(() => msg('bot', reply.text, reply.link), 280);
  };
  const paintChips = () => {
    chips.textContent = '';
    (lang === 'es' ? ['Precios', '¿Dónde están?', 'Horarios', '¿Cómo pido?', 'Reservar'] : ['Prices', 'Where are you?', 'Opening hours', 'How do I order?', 'Book a table'])
      .forEach((c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => send(c); chips.append(b); });
  };
  function toggle(open) {
    panel.hidden = !open; fab.setAttribute('aria-expanded', String(open));
    if (open) { paintChips(); if (!log.children.length) msg('bot', answer('hola').text); input.focus(); }
  }
  fab.onclick = () => toggle(panel.hidden);
  $('#chat-close').onclick = () => { toggle(false); fab.focus(); };
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggle(false); fab.focus(); } });
  $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ''; send(v); } });
  return { relang: () => { log.textContent = ''; history.length = 0; if (!panel.hidden) toggle(true); } };
}
