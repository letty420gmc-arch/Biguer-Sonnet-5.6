// Business data. Edit prices, hours and branches here.
export const WHATSAPP = '59162297897';
export const HOURS = { open: 9, close: 21, closedDay: 1 }; // Tuesday to Sunday
export const INSTAGRAM = 'https://www.instagram.com/bubbleteahouse.bo/';

export const BRANCHES = [
  { id: 'ventura', name: 'Mall Ventura', map: 'https://www.google.com/maps/search/?api=1&query=Bubble+Tea+House+Mall+Ventura+Santa+Cruz+de+la+Sierra' },
  { id: 'isuto', name: 'Canal Isuto', map: 'https://www.google.com/maps/search/?api=1&query=Bubble+Tea+House+4to+anillo+Canal+Isuto+Santa+Cruz+de+la+Sierra' },
];

export const TOPPINGS = [
  { id: 'boba', es: 'Boba', en: 'Boba', price: 3, color: '#2a1608' },
  { id: 'popping', es: 'Popping boba', en: 'Popping boba', price: 4, color: '#ff9d1c' },
  { id: 'flan', es: 'Flan', en: 'Flan', price: 4, color: '#e8a63a' },
];

// Hero flavour worlds. price null = ask on WhatsApp (no published price).
export const FLAVORS = [
  { id: 'sandia', img: 'sandia', word: 'SANDÍA', price: 39, bg: '#e8336f', deep: '#8d0f3d', accent: '#7ee05a', fruit: 'melon', pearl: '#3a0d1c',
    es: { name: 'Sandía & Coco', tag: 'Verano en 700 ml: sandía fresca, coco cremoso y bobitas.' }, en: { name: 'Watermelon & Coconut', tag: 'Summer in 700 ml: fresh watermelon, creamy coconut and boba.' } },
  { id: 'achachairu', img: 'achachairu', word: 'ACHACHA', price: null, bg: '#f28a0f', deep: '#8f4300', accent: '#fff0b0', fruit: 'citrus', pearl: '#c95f00',
    es: { name: 'Achachairú', tag: 'El sabor cruceño del verano, con popping de maracuyá.' }, en: { name: 'Achachairú', tag: 'Santa Cruz summer fruit with passion fruit popping boba.' } },
  { id: 'acai', img: 'acai', word: 'AÇAÍ', price: 39, bg: '#6f2c91', deep: '#2f0d45', accent: '#ffb6e1', fruit: 'berry', pearl: '#1d0a2a',
    es: { name: 'Açaí & Leche Condensada', tag: 'Cremoso, amazónico y con popping de mora.' }, en: { name: 'Açaí & Condensed Milk', tag: 'Creamy Amazon açaí with blackberry popping boba.' } },
  { id: 'matcha', img: 'matcha', word: 'MATCHA', price: null, bg: '#3f8f3a', deep: '#153f1a', accent: '#f3ffc9', fruit: 'leaf', pearl: '#10240c',
    es: { name: 'Bubble Dango Matcha', tag: 'Un sorbo y un mordisco: matcha, espuma de queso y dango.' }, en: { name: 'Matcha Bubble Dango', tag: 'A sip and a bite: matcha, cheese foam and dango.' } },
  { id: 'chocomanjar', img: 'chocomanjar', word: 'CHOCO', price: null, bg: '#8a4520', deep: '#3a1806', accent: '#ffcf8a', fruit: 'cube', pearl: '#1c0b03',
    es: { name: 'Bubble Sagu Chocomanjar', tag: 'Budín de chocolate y dulce de leche, sagu y popping de café.' }, en: { name: 'Choco Manjar Sago', tag: 'Chocolate and dulce de leche pudding, sago and coffee popping boba.' } },
  { id: 'expreso', img: 'expreso', word: 'LATTE', price: 18, from: true, bg: '#c8741c', deep: '#4f2705', accent: '#fff1d6', fruit: 'ice', pearl: '#241004',
    es: { name: 'Expreso Latte', tag: 'Espresso, leche cremosa, un toque de vainilla y bobas.' }, en: { name: 'Espresso Latte', tag: 'Espresso, creamy milk, a touch of vanilla and boba.' } },
];

// Seasonal and food items shown with their own videos.
export const SPECIALS = [
  { id: 'mochi', video: 'mochi', price: 30, bg: '#ff7aa8', es: { name: 'Mochi Bites', desc: 'Chocolate con Oreo, leche Nido, taro o matcha, con crema para dipear.' }, en: { name: 'Mochi Bites', desc: 'Oreo chocolate, Nido milk, taro or matcha, with dipping cream.' } },
  { id: 'dango', video: 'dango', price: null, bg: '#3f8f3a', es: { name: 'Bubble Dango', desc: 'Matcha, café espresso, chocolate o frutilla, con espuma de queso.' }, en: { name: 'Bubble Dango', desc: 'Matcha, espresso, chocolate or strawberry, with cheese foam.' } },
  { id: 'sagu-frutos', video: 'sagu', price: null, bg: '#c5184c', es: { name: 'Bubble Sagu Frutos Rojos', desc: 'Budín de frutilla, gelatina de frambuesa y popping de mora.' }, en: { name: 'Berry Sago', desc: 'Strawberry pudding, raspberry jelly and blackberry popping boba.' } },
  { id: 'sagu-tropical', video: 'tropical', price: null, bg: '#f2a20f', es: { name: 'Bubble Sagu Tropical', desc: 'Mango, gelatina de piña, leche de coco y popping de maracuyá.' }, en: { name: 'Tropical Sago', desc: 'Mango, pineapple jelly, coconut milk and passion fruit popping.' } },
];

// Printed menu (Bs 18 medium / Bs 22 large unless noted).
const d = (name, desc, color, price) => ({ name, desc, color, price });
export const SERIES = [
  { id: 'green', es: 'Green', en: 'Green', note: { es: 'Té verde jazmín fresco', en: 'Fresh jasmine green tea' }, items: [
    d('BTH Clásico Verde', ['Crema, fructosa y boba', 'Cream, fructose and boba'], '#d9d98a'), d('Chai Verde', ['Especiado tipo hindú, crema y boba', 'Indian-style spices, cream and boba'], '#d8b56a'),
    d('Aloe Verde', ['Aloe vera, jengibre y frutas', 'Aloe vera, ginger and fruit'], '#cfe79a'), d('Verde Expresso', ['Café espresso, leche y boba', 'Espresso, milk and boba'], '#a8541d'),
    d('Piña Colada', ['Coco, piña, leche y boba', 'Coconut, pineapple, milk and boba'], '#f5de6e'), d('Mango Colada', ['Coco, mango, leche y boba', 'Coconut, mango, milk and boba'], '#f7b52c') ] },
  { id: 'fruit', es: 'Frutal', en: 'Fruity', note: { es: 'Con popping y fruta', en: 'With popping boba and fruit' }, items: [
    d('BTH Fruit', ['Naranja fresca e infusión de frutas', 'Fresh orange and fruit infusion'], '#f6a21e'), d('Green', ['Limón, jengibre y fruta', 'Lemon, ginger and fruit'], '#c9c93a'),
    d('Berry', ['Té negro, frutos rojos, espuma de leche', 'Black tea, berries, milk foam'], '#8e1035'), d('Marango', ['Maracuyá, mango y popping', 'Passion fruit, mango and popping'], '#f59a0d'),
    d('Green Kiwi', ['Kiwi, manzana verde y popping', 'Kiwi, green apple and popping'], '#63c22c'), d('Lychee', ['Lichi y fruta', 'Lychee and fruit'], '#f3c51f'),
    d('Citrus', ['Pomelo, naranja, limón y popping', 'Grapefruit, orange, lemon and popping'], '#f0503c'), d('Limonada Pink', ['Frutilla, limón, agua con gas', 'Strawberry, lemon, sparkling water'], '#ee4b6a'),
    d('Fusionka', ['Té negro y verde, frutilla y mango', 'Black and green tea, strawberry and mango'], '#e85a1e'), d('Ginger Ade', ['Jengibre, limón, hierbabuena y gas', 'Ginger, lemon, mint and sparkle'], '#e8b96a') ] },
  { id: 'special', es: 'Especial', en: 'Special', note: { es: 'Las cremosas de la casa', en: 'The creamy house drinks' }, items: [
    d('Taro', ['Taro, crema y boba', 'Taro, cream and boba'], '#a58cc4', [19, 23]), d('Morena Latte', ['Caramelo especial, leche y boba', 'Special caramel, milk and boba'], '#b56a23'),
    d('Flan al Caramelo', ['Flan de huevo, caramelo y boba', 'Egg flan, caramel and boba'], '#dca43a'), d('Choco Avellana', ['Cacao, avellana, leche y boba', 'Cocoa, hazelnut, milk and boba'], '#7a3f1d'),
    d('Mousse Frutilla', ['Frutilla, especias, leche y boba', 'Strawberry, spices, milk and boba'], '#ef8b9c'), d('Mousse Maracuyá', ['Maracuyá, especias, leche y boba', 'Passion fruit, spices, milk and boba'], '#f6c445'),
    d('Limonada Suiza', ['Limón, especias, leche y boba', 'Lemon, spices, milk and boba'], '#e9e3a8'), d('Expresso Latte', ['Café espresso, leche, caramelo y boba', 'Espresso, milk, caramel and boba'], '#c08445') ] },
  { id: 'black', es: 'Black', en: 'Black', note: { es: 'Té negro fresco', en: 'Fresh black tea' }, items: [
    d('BTH Clásico', ['Crema, fructosa y boba', 'Cream, fructose and boba'], '#c89a68'), d('Massala Chai', ['Especiado tipo hindú', 'Indian-style spices'], '#d9a13b'),
    d('Thai', ['Especiado tipo tailandés', 'Thai-style spices'], '#e27a1d'), d('Caramel Macchiato', ['Caramelo, leche y boba', 'Caramel, milk and boba'], '#b97b35'),
    d('Té Moka', ['Chocolate, leche y boba', 'Chocolate, milk and boba'], '#8a5433'), d('Té Expresso', ['Café espresso, leche y boba', 'Espresso, milk and boba'], '#6e3414'),
    d('Wax Melon', ['Wax melon, leche y boba', 'Wax melon, milk and boba'], '#dcb489'), d('BTH Especial', ['Flan, leche y boba', 'Flan, milk and boba'], '#c48a3c'),
    d('Té de Flores', ['Flor de jamaica e hibisco', 'Jamaica flower and hibiscus'], '#d2352f') ] },
  { id: 'butterfly', es: 'Butterfly Pea', en: 'Butterfly Pea', note: { es: 'Azul natural de flor mariposa', en: 'Natural blue from butterfly pea flower' }, items: [
    d('Azul Vanila', ['Vainilla, especias y leche', 'Vanilla, spices and milk'], '#59c6d6'), d('Coco & Azul', ['Especias, coco y leche', 'Spices, coconut and milk'], '#6a6fd0'),
    d('Almendra Azul', ['Especias, almendra y leche', 'Spices, almond and milk'], '#4bb8c8'), d('Terciopelo', ['Durazno, especias y leche', 'Peach, spices and milk'], '#5c7fe0'),
    d('Hibisco Pea', ['Flor de hibisco y leche', 'Hibiscus and milk'], '#8f8fe6'), d('Limonada Azul', ['Hibisco, popping y fruta', 'Hibiscus, popping and fruit'], '#2f8fe0') ] },
  { id: 'matcha', es: 'Matcha', en: 'Matcha', note: { es: 'Matcha cremoso', en: 'Creamy matcha' }, items: [
    d('Coco & Matcha', ['Crema de coco, leche y boba', 'Coconut cream, milk and boba'], '#a9c46a'), d('Almendra & Matcha', ['Crema de almendras y boba', 'Almond cream and boba'], '#9fba62'),
    d('Matcha Latte', ['Leche, fructosa y boba', 'Milk, fructose and boba'], '#8fb04c'), d('Matcha Expresso', ['Durazno, especias y leche', 'Peach, spices and milk'], '#7a5a24'),
    d('Berry Matcha', ['Hibisco, popping y fruta', 'Hibiscus, popping and fruit'], '#c2453f') ] },
];
export const SIZES = { M: 18, L: 22 };

export const GALLERY = [
  { p: 'berry', r: 1 }, { p: 'matcha', r: 1 }, { v: 'mochi' }, { p: 'especiales', r: .8 }, { p: 'chocolate', r: 1 },
  { v: 'sagu' }, { p: 'verano', r: .758 }, { p: 'sagu', r: .75 }, { v: 'dango' }, { p: 'espresso', r: .806 }, { p: 'navidad', r: .816 },
];
