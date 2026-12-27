import gsap from 'gsap';
import { chrome, NAMES, reduced } from './src/common.js';
import { WHATSAPP } from '../src/data.js';
import './src/static.css';

const P='/',cup=(n,c='',s='')=>`<img class="cup ${c}" style="${s}" src="${P}img/cups/${n}.webp">`;
const nav=(col)=>`<nav style="color:${col}"><img src="${P}img/logo.png"><ul><li>Menú</li><li>Armá el tuyo</li><li>Sucursales</li><li>Reservar</li></ul><b>Mi pedido</b></nav>`;
const v={
A:`${nav('#fff')}<div class="big">SANDÍA</div>${cup('sandia','a')}<div class="a l"><h1>Sandía &amp; Coco</h1><p>Sandía fresca, coco cremoso y bobitas. 700 ml.</p></div><div class="a r"><div class="price">Bs 39</div><span class="btn">Agregar al pedido</span></div>`,
B:`${nav('#101411')}<div class="a block"></div><div class="a copy"><h1>Tu antojo, con bobas.</h1><p>Té natural fresco, crema o frutas, y boba en caramelo de la casa.</p><div class="row"><span class="btn">Pedir por WhatsApp</span><span class="btn o">Ver menú</span></div></div>${cup('acai','a')}<div class="a tag">Açaí<div class="price">Bs 39</div></div>`,
C:`${nav('#2a1200')}<h1>¿Cuál te llevás hoy?</h1><p>Elegí un sabor y pedilo por WhatsApp.</p><div class="a shelf">${[['thai','Thai',80],['achachairu','Achachairú',92],['sandia','Sandía',96],['matcha','Matcha',66],['acai','Açaí',94],['chocomanjar','Chocomanjar',84],['expreso','Expreso',86]].map(([f,n,h])=>`<figure>${cup(f,'',`--h:${h}%`)}<figcaption>${n}</figcaption></figure>`).join('')}</div><div class="a cta row"><span class="btn">Armar mi pedido</span><span class="btn o">Ver menú</span></div>`,
D:`<img class="a media" src="${P}video/tropical.jpg"><div class="a shade"></div>${nav('#fff')}<div class="a copy"><h1>Hecho al momento.<span>En Santa Cruz.</span></h1><p>Bubble tea, mochi y sagu. Martes a domingo, de 9 a 21.</p><div class="row"><span class="btn">Pedir ahora</span><span class="btn o">Reservar mesa</span></div></div>`,
E:`${nav('#fff')}<div class="t main" style="--c:#c8f53c"><h1>Elegí tu color.</h1>${cup('sandia')}<div class="row"><span class="btn">Pedir</span><span class="btn o">Ver menú</span></div></div>${[['achachairu','Achachairú','Consultar','#f28a0f'],['acai','Açaí','Bs 39','#6f2c91'],['chocomanjar','Choco Manjar','Consultar','#8a4520'],['expreso','Expreso Latte','desde Bs 18','#c8741c']].map(([f,n,p,c])=>`<div class="t" style="--c:${c}"><h2>${n}</h2>${cup(f)}<i>${p}</i></div>`).join('')}`};
const n=Math.min(5,Math.max(1,Number(new URLSearchParams(location.search).get('v'))||1)),k='ABCDE'[n-1];document.title=`${n}. ${NAMES[n-1]} · Bubble Tea House`;document.body.innerHTML=`<div class="h ${k}">${v[k]}</div>`;
if(k==='D'){const vid=document.createElement('video');Object.assign(vid,{className:'a media',src:'/video/tropical.mp4',muted:true,loop:true,autoplay:true,playsInline:true});document.querySelector('.media').replaceWith(vid);}
const msg='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent('¡Hola Bubble Tea House! Quiero hacer un pedido.');document.querySelectorAll('.btn,nav b').forEach(b=>{b.style.cursor='pointer';b.onclick=()=>window.open(msg,'_blank','noopener')});
if(!reduced){gsap.from('.h .cup',{yPercent:40,opacity:0,duration:1,stagger:.08,ease:'back.out(1.4)'});gsap.from('.h h1,.h .big,.h .copy > *,.h .t',{y:60,opacity:0,duration:.8,stagger:.07,ease:'power3.out'});}
chrome(n);
