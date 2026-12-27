import { F, cupSrc, el, $, orderLink, header } from './common.js';
// shared flavour info + picker
export function flavourUI(onPick, hintText) {
  const order = header();
  const info = el('div', 'info', '<h1></h1><p></p><div class="price"></div>');
  const picks = el('div', 'picks');
  F.forEach((f, i) => {
    const b = el('button', null, `<img src="${cupSrc(f)}" alt="">`); b.type = 'button'; b.style.background = f.bg; b.setAttribute('aria-label', f.name);
    b.onclick = () => onPick(i); picks.append(b);
  });
  const hint = hintText ? el('div', 'hint', hintText) : null;
  document.body.append(info, picks, ...(hint ? [hint] : []));
  return {
    hint,
    show(i) {
      const f = F[i];
      info.children[0].textContent = f.name; info.children[1].textContent = f.tag; info.children[2].textContent = f.price;
      order.href = orderLink(f);
      [...picks.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    },
  };
}
