import * as THREE from 'three';
import gsap from 'gsap';
import { F, cupSrc, $, el, chrome, loop, reduced } from './src/common.js';
import { flavourUI } from './src/ui.js';

const canvas = $('#c'), cup = $('#cup'), band = $('#band');
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5) * 0.8);
const scene = new THREE.Scene(), camera = new THREE.Camera();
const trail = Array.from({ length: 12 }, () => new THREE.Vector4(-9, -9, 0, 0));
const u = { t: { value: 0 }, asp: { value: 1 }, tea: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, milk: { value: new THREE.Color() }, stir: { value: 0 }, trail: { value: trail } };
scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u,
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `precision highp float; varying vec2 v; uniform float t,asp,stir; uniform vec3 tea,deep,milk; uniform vec4 trail[12];
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
  vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
  void main(){
    vec2 p=(v-.5)*vec2(asp,1.);
    float r=length(p); p=rot(p,(.9+stir*5.)*exp(-r*2.2)+t*.05);
    for(int i=0;i<12;i++){ vec2 c=(trail[i].xy-.5)*vec2(asp,1.); vec2 d=p-c; float f=exp(-dot(d,d)*55.)*trail[i].w; p=c+rot(d,f*3.2*trail[i].z); }
    vec2 q=vec2(fbm(p*2.2+t*.07),fbm(p*2.2-t*.06+5.));
    vec2 w=vec2(fbm(p*2.+q*2.6+t*.05),fbm(p*2.+q*2.6+9.));
    float m=fbm(p*1.7+w*2.8);
    vec3 col=mix(deep,tea,smoothstep(.25,.52,m));
    col=mix(col,milk,smoothstep(.54,.7,m));
    col+=.12*smoothstep(.015,0.,abs(m-.56));
    col*=1.-.35*smoothstep(.45,1.1,r);
    gl_FragColor=vec4(col,1.);
  }` })));
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); u.asp.value = innerWidth / innerHeight; };
addEventListener('resize', resize); resize();
let k = 0, last = null, index = 0;
addEventListener('pointermove', (e) => {
  const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
  if (last) { const s = Math.min(1, Math.hypot(x - last.x, y - last.y) * 22); if (s > 0.08) { trail[k].set(x, y, (x - last.x) * (y - 0.5) > 0 ? -1 : 1, s); k = (k + 1) % 12; } }
  last = { x, y };
  gsap.to(cup, { x: (x - 0.5) * 50, rotationY: (x - 0.5) * 26, rotationX: (y - 0.5) * 16, duration: 0.8, overwrite: 'auto' });
});
const ui = flavourUI((i) => pick(i), 'Deslizá para revolver');
chrome(8);
const paint = (f, dur) => { for (const [key, hex] of [['tea', f.bg], ['deep', f.deep], ['milk', f.milk]]) { const c = new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace); gsap.to(u[key].value, { r: c.r, g: c.g, b: c.b, duration: dur }); } };
function marquee(f) { band.firstElementChild.innerHTML = Array(8).fill(`<span>${f.name}</span><i></i>`).join(''); band.style.color = f.deep; band.style.background = f.accent; }
function set(i, dur = 1.1) { index = i; const f = F[i]; paint(f, dur); cup.src = cupSrc(f); marquee(f); ui.show(i); }
function pick(i) {
  if (i === index) return;
  gsap.fromTo(u.stir, { value: 0 }, { value: 1, duration: 0.7, yoyo: true, repeat: 1, ease: 'power2.inOut' });
  gsap.timeline().to(cup, { scale: 0, rotation: 200, duration: 0.5, ease: 'back.in(1.6)' }).add(() => set(i)).to(cup, { scale: 1, rotation: 360, duration: 0.9, ease: 'back.out(1.6)' }).set(cup, { rotation: 0 });
}
set(0, 0.01);
let auto = setInterval(() => pick((index + 1) % F.length), 6000);
addEventListener('pointerdown', () => { clearInterval(auto); });
loop((t, dt) => { u.t.value = reduced ? 3 : t; for (const v of trail) v.w *= 1 - dt * 0.9; cup.style.translate = `0 ${Math.sin(t * 1.6) * 12}px`; renderer.render(scene, camera); });
