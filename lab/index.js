import { NAMES, pageFor, el, $ } from './src/common.js';
for (let n = 1; n <= 10; n++) { const a = el('a', null, `<img src="/lab-thumbs/${n}.jpg" alt=""><span>${n}. ${NAMES[n - 1]}</span>`); a.href = pageFor(n); $(n <= 5 ? '#a' : '#b').append(a); }
