const dict = {
  es: {
    navMenu: 'Menú', navBuild: 'Armá el tuyo', navVisit: 'Sucursales', navBook: 'Reservar', order: 'Mi pedido',
    add: 'Agregar al pedido', ask: 'Consultar precio', from: 'desde', prev: 'Sabor anterior', next: 'Sabor siguiente',
    specialsTitle: 'Recién llegados', specialsSub: 'Temporada, postres y antojos para compartir.',
    menuTitle: 'Todo el menú', menuSub: 'Mediano 16 oz Bs 18 · Grande 21 oz Bs 22. Taro Bs 19 / 23.', toppings: 'Extras: boba +3 Bs, popping +4 Bs, flan +4 Bs.',
    buildTitle: 'Armá tu bubble', buildSub: 'Elegí la base, el extra y el tamaño. Mirá cómo queda.', base: 'Tu sabor', extra: 'Extra', size: 'Tamaño', none: 'Sin extra', medium: 'Mediano', large: 'Grande', addBuild: 'Agregar',
    galleryTitle: 'Desde nuestra barra', gallerySub: 'Fotos y videos de @bubbleteahouse.bo',
    visitTitle: 'Dos casas, el mismo antojo', hours: 'Martes a domingo, 9:00 a 21:00', closed: 'Lunes cerrado', map: 'Cómo llegar', openNow: 'Abierto ahora', closedNow: 'Cerrado ahora',
    bookTitle: 'Reservá tu mesa', bookSub: 'Completá los datos y se abre WhatsApp con tu solicitud lista para enviar. Te confirmamos por ahí.',
    type: 'Qué necesitás', table: 'Mesa', event: 'Evento o cumpleaños', bulk: 'Pedido grande', name: 'Tu nombre', branch: 'Sucursal', date: 'Fecha', time: 'Hora', people: 'Personas', note: 'Detalle (opcional)', send: 'Enviar por WhatsApp',
    errName: 'Escribí tu nombre.', errDate: 'Elegí una fecha de hoy en adelante.', errMonday: 'Los lunes está cerrado. Elegí otro día.', errTime: 'Elegí una hora entre las 9:00 y las 21:00.', errPast: 'Esa hora ya pasó. Elegí otra.', errAddress: 'Escribí la dirección de entrega.', errPeople: 'Indicá entre 1 y 200 personas.',
    cartTitle: 'Tu pedido', cartEmpty: 'Todavía no agregaste nada.', total: 'Total estimado', pending: '+ items por cotizar', mode: 'Entrega', pickup: 'Retiro en sucursal', delivery: 'Delivery', address: 'Dirección de entrega', checkout: 'Pedir por WhatsApp', remove: 'Quitar', less: 'Quitar uno', more: 'Agregar uno', close: 'Cerrar', added: 'Agregado al pedido',
    priceNote: 'Precios referenciales. Te confirmamos el total por WhatsApp.',
    chatTitle: 'Boba, tu recepcionista', chatPlaceholder: 'Escribí tu pregunta', chatSend: 'Enviar', chatOpen: 'Abrir chat',
    footerLine: 'Té natural fresco, crema o frutas, y boba en caramelo de la casa.',
  },
  en: {
    navMenu: 'Menu', navBuild: 'Build yours', navVisit: 'Branches', navBook: 'Book', order: 'My order',
    add: 'Add to order', ask: 'Ask for price', from: 'from', prev: 'Previous flavour', next: 'Next flavour',
    specialsTitle: 'Just landed', specialsSub: 'Seasonal drinks, desserts and treats to share.',
    menuTitle: 'The whole menu', menuSub: 'Medium 16 oz Bs 18 · Large 21 oz Bs 22. Taro Bs 19 / 23.', toppings: 'Extras: boba +3 Bs, popping +4 Bs, flan +4 Bs.',
    buildTitle: 'Build your bubble', buildSub: 'Pick the base, the extra and the size. Watch it come together.', base: 'Your flavour', extra: 'Extra', size: 'Size', none: 'No extra', medium: 'Medium', large: 'Large', addBuild: 'Add',
    galleryTitle: 'From our counter', gallerySub: 'Photos and videos from @bubbleteahouse.bo',
    visitTitle: 'Two houses, same craving', hours: 'Tuesday to Sunday, 9:00 am to 9:00 pm', closed: 'Closed Mondays', map: 'Get directions', openNow: 'Open now', closedNow: 'Closed now',
    bookTitle: 'Book your table', bookSub: 'Fill this in and WhatsApp opens with your request ready to send. We confirm there.',
    type: 'What do you need', table: 'Table', event: 'Event or birthday', bulk: 'Large order', name: 'Your name', branch: 'Branch', date: 'Date', time: 'Time', people: 'People', note: 'Details (optional)', send: 'Send on WhatsApp',
    errName: 'Please enter your name.', errDate: 'Pick today or a later date.', errMonday: 'We are closed on Mondays. Pick another day.', errTime: 'Pick a time between 9:00 and 21:00.', errPast: 'That time has passed. Pick another.', errAddress: 'Enter the delivery address.', errPeople: 'Enter between 1 and 200 people.',
    cartTitle: 'Your order', cartEmpty: 'Nothing here yet.', total: 'Estimated total', pending: '+ items to be quoted', mode: 'How', pickup: 'Pick up', delivery: 'Delivery', address: 'Delivery address', checkout: 'Order on WhatsApp', remove: 'Remove', less: 'Remove one', more: 'Add one', close: 'Close', added: 'Added to your order',
    priceNote: 'Prices are a guide. We confirm the total on WhatsApp.',
    chatTitle: 'Boba, your receptionist', chatPlaceholder: 'Type your question', chatSend: 'Send', chatOpen: 'Open chat',
    footerLine: 'Fresh natural tea, cream or fruit, and house caramel boba.',
  },
};

let stored = null;
try { stored = localStorage.getItem('bth-lang'); } catch {}
export let lang = stored === 'en' || stored === 'es' ? stored : 'es';
const listeners = [];
export const t = (k) => dict[lang][k] ?? k;
export const onLang = (fn) => { listeners.push(fn); };
export function applyStatic(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  root.querySelectorAll('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
}
export function setLang(l) {
  lang = l;
  try { localStorage.setItem('bth-lang', l); } catch {}
  applyStatic();
  listeners.forEach((fn) => fn(l));
}
