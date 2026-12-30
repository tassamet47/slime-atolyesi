import * as THREE from 'three'; import { Gorsel } from './gorsel.js?v=3';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeK = k => k * k * (3 - 2 * k);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIn = t => t * t * t;
const SITE_URL = 'https://tassamet47.github.io/slime-atolyesi/';
const TOUCH = matchMedia('(pointer: coarse)').matches;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* =========================================================
   VERİ
   ========================================================= */
const ACTIONS = [
  { id: 'poke',    nm: 'Parmak Sok',      ic: '👇', cur: ['👇', 22, 42] },
  { id: 'rapid',   nm: 'Dürt Dürt',       ic: '☝️', cur: ['👇', 22, 42] },
  { id: 'knead',   nm: 'Yoğur',           ic: '✊', cur: ['✊', 22, 26] },
  { id: 'squeeze', nm: 'Sık',             ic: '🤲', cur: ['🤲', 22, 22] },
  { id: 'pull',    nm: 'Çek & Bırak',     ic: '🤏', cur: ['🤏', 16, 30] },
  { id: 'slap',    nm: 'Tokat',           ic: '✋', cur: ['✋', 22, 22] },
  { id: 'bubble',  nm: 'Baloncuk Patlat', ic: 'bubbles', cur: ['👇', 22, 42] },
  { id: 'knife',   nm: 'Bıçakla Kes',     ic: '🔪', cur: ['🔪', 8, 38] }
];
const BASES = [
  { id: 'clear',  nm: 'Şeffaf Tutkal', ic: '#bfefff', k: 55, d: 2.4, pastel: 0,   vol: 1,   rate: 1.08 },
  { id: 'glossy', nm: 'Beyaz Tutkal',  ic: '#ffffff', k: 68, d: 4.2, pastel: .12, vol: 1,   rate: 1 },
  { id: 'fluffy', nm: 'Tıraş Köpüğü',  ic: '#fff1f8', k: 34, d: 5.6, pastel: .38, vol: 1.1, rate: .82 },
  { id: 'butter', nm: 'Yumuşak Kil',   ic: '#ffeebb', k: 92, d: 8.5, pastel: .22, vol: .97, rate: .9 }
];
const FIRM = [{ id: 'act', nm: 'Aktivatör', ic: '#9be7ff' }, { id: 'lotion', nm: 'El Kremi', ic: '#ffd6ea' }];
const DYES = [
  { nm: 'Şeker Pembe', c: '#FF4F9A' }, { nm: 'Kiraz', c: '#E8283A' }, { nm: 'Mandalina', c: '#FF8A1F' },
  { nm: 'Limon', c: '#FFD21F' }, { nm: 'Nane', c: '#2FCB6A' }, { nm: 'Turkuaz', c: '#12C2C9' },
  { nm: 'Okyanus', c: '#2F6BFF' }, { nm: 'Lavanta', c: '#9B5CFF' }, { nm: 'Mürekkep', c: '#1E1A2E' }, { nm: 'Süt Beyazı', c: '#FFFFFF' }
];
const ADDONS = [
  { id: 'gold',   nm: 'Altın Sim',    ic: '✨', geo: 'flake',   per: 22, spread: .2,  size: [.03, .05],  metal: 1, col: ['#FFD45A', '#F2B300', '#FFE9A0'], cap: 400, off: .004 },
  { id: 'holo',   nm: 'Holo Sim',     ic: '🌈', geo: 'flake',   per: 22, spread: .2,  size: [.03, .05],  metal: 1, col: ['#ff7ad9', '#7af0ff', '#c9ff7a', '#ffe27a', '#b18cff'], cap: 400, off: .004 },
  { id: 'silver', nm: 'Gümüş Sim',    ic: '💎', geo: 'flake',   per: 22, spread: .2,  size: [.03, .05],  metal: 1, col: ['#EEF3F8', '#BFC9D6', '#ffffff'], cap: 400, off: .004 },
  { id: 'beads',  nm: 'Köpük Boncuk', ic: '⚪', geo: 'bead',    per: 7,  spread: .13, size: [.05, .075], metal: 0, col: ['#ffffff', '#ffd1e6', '#c9f2ff', '#fff1a8', '#d9c9ff'], cap: 200, off: -.4 },
  { id: 'sprink', nm: 'Şeker Serpme', ic: '🍬', geo: 'capsule', per: 9,  spread: .15, size: [.045, .06], metal: 0, col: ['#FF4F9A', '#FFD21F', '#2FCB6A', '#2F6BFF', '#FF8A1F', '#ffffff'], cap: 200, off: -.25 },
  { id: 'stars',  nm: 'Yıldız',       ic: '⭐', geo: 'star',    per: 1,  spread: 0,   size: [.12, .14],  metal: 1, col: ['#FFD45A', '#ff9ad0', '#a8f0ff'], cap: 60, off: 0 },
  { id: 'hearts', nm: 'Kalp',         ic: '💗', geo: 'heart',   per: 1,  spread: 0,   size: [.13, .15],  metal: 0, col: ['#FF4F9A', '#ff86b6', '#ff2d55'], cap: 60, off: -.15 },
  { id: 'eyes',   nm: 'Göz',          ic: '👀', geo: 'eye' }
];
const EFFECTS = [
  { id: 'metal', nm: 'Metalik',    f: 'linear-gradient(135deg,#8d97a6,#f7f9fc 45%,#a3adbb 60%,#e6ebf1)' },
  { id: 'holo',  nm: 'Holografik', f: 'conic-gradient(from 40deg,#ffb3e6,#b3f0ff,#d6ffb3,#fff0b3,#e0b3ff,#ffb3e6)' },
  { id: 'pearl', nm: 'Sedef',      f: 'radial-gradient(circle at 35% 30%,#fff 0 20%,#ffe3f2 45%,#dcd3ff 80%)' },
  { id: 'glow',  nm: 'Işıl Işıl',  f: 'radial-gradient(circle,#f2ff9c 0 30%,#7dff9e 60%,#2fcb6a)' }
];
const SHAPES = [
  { id: 'round',  nm: 'Yuvarlak', sx: 1.12, sy: .95, sz: 1.12, svg: '<ellipse cx="20" cy="18" rx="17" ry="14"/>' },
  { id: 'tear',   nm: 'Damla',    sx: 1.0,  sy: .95, sz: 1.0, tear: 1, svg: '<path d="M20 2C26 12 36 18 36 25a16 10 0 0 1-32 0C4 18 14 12 20 2z"/>' },
  { id: 'pillow', nm: 'Yastık',   sx: 1.42, sy: .58, sz: 1.42, svg: '<ellipse cx="20" cy="18" rx="19" ry="9"/>' },
  { id: 'star',   nm: 'Yıldız',   sx: 1.05, sy: .72, sz: 1.05, lobeN: 5, lobeA: .5, svg: '<path d="M20 2l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>' },
  { id: 'cloud',  nm: 'Bulut',    sx: 1.2,  sy: .82, sz: 1.2, lobeN: 7, lobeA: .16, svg: '<path d="M7 32a8 8 0 0 1 1-15 10 10 0 0 1 17-7 9 9 0 0 1 14 7 8 8 0 0 1-2 15z"/>' },
  { id: 'bear',   nm: 'Ayıcık',   sx: 1.05, sy: .9,  sz: 1.0, lumps: [[-.62, .72, .12, .3, .045], [.62, .72, .12, .3, .045]], svg: '<circle cx="9" cy="8" r="6"/><circle cx="31" cy="8" r="6"/><ellipse cx="20" cy="22" rx="16" ry="13"/>' }
];
const NAMES_A = ['Şeker', 'Bulut', 'Pamuk', 'Galaksi', 'Limon', 'Nane', 'Mercan', 'Lavanta', 'Karpuz', 'Okyanus', 'Kiraz', 'Gökkuşağı', 'Vanilya', 'Yakut', 'Zümrüt', 'Lolipop', 'Unicorn', 'Yıldız', 'Nebula', 'Hologram'];
const NAMES_B = ['Bulutu', 'Pelteği', 'Topu', 'Jölesi', 'Rüyası', 'Damlası', 'Canavarı', 'Hamuru', 'Pofuduğu', 'Lokumu', 'Balonu', 'Patisi'];
const randomName = () => pick(NAMES_A) + ' ' + pick(NAMES_B);

/* =========================================================
   SES: gerçek kayıtlar (CC0, snd/ klasörü) + küçük sentez
   ========================================================= */
const SND = { squish: 6, slurp: 4, slap: 4, pop: 6, squelch: 5, crunch: 4, plop: 2 };
const Sfx = {
  ctx: null, master: null, buf: {}, on: localStorage.getItem('slime:sound') !== '0', loading: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.on ? 1 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 3;
    this.master.connect(comp); comp.connect(c.destination);
    this.load();
  },
  load() {
    if (this.loading) return this.loading;
    const jobs = [];
    for (const g in SND) {
      this.buf[g] = [];
      for (let i = 1; i <= SND[g]; i++) jobs.push(fetch(`snd/${g}${i}.mp3`).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => this.ctx.decodeAudioData(a, res, rej))).then(b => this.buf[g].push(b)).catch(() => { }));
    }
    return this.loading = Promise.all(jobs);
  },
  setOn(v) { this.on = v; localStorage.setItem('slime:sound', v ? '1' : '0'); if (this.master) this.master.gain.value = v ? 1 : 0; },
  play(g, o = {}) {
    if (!this.ctx || !this.on) return;
    const list = this.buf[g]; if (!list || !list.length) return;
    const c = this.ctx, s = c.createBufferSource(); s.buffer = pick(list);
    s.playbackRate.value = (o.rate || 1) * baseDef().rate * rand(.93, 1.07);
    const g2 = c.createGain(); g2.gain.value = (o.gain ?? .9) * (S.base === 'fluffy' ? .75 : 1);
    let node = s;
    if (S.base === 'fluffy' || S.base === 'butter') { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = S.base === 'fluffy' ? 2600 : 4200; s.connect(f); node = f; }
    node.connect(g2); g2.connect(this.master);
    s.start(c.currentTime + (o.delay || 0));
  },
  shimmer(n = 14) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime;
    for (let i = 0; i < n; i++) {
      const o = c.createOscillator(), g = c.createGain(), t0 = t + Math.random() * .45;
      o.frequency.value = rand(3000, 7500); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.035, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .07);
      o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + .08);
    }
  },
  ding() {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime;
    [1046, 1318, 1568].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t0 = t + i * .07; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + .45); });
  },
  crunchy(gain = .35, delay = 0) { if (S.placed.some(p => p.t === 'beads' || p.t === 'sprink')) this.play('crunch', { gain, delay }); }
};

/* =========================================================
   DURUM
   ========================================================= */
const S = {
  name: randomName(), base: 'glossy', act: 0, shape: 'round',
  color: new THREE.Color('#ffffff'), dyes: 0, patches: [],
  eff: { metal: false, holo: false, pearl: false, glow: false },
  placed: []      // { t: tür, d: [x,y,z] yön }
};
const baseDef = () => BASES.find(b => b.id === S.base);
const shapeDef = id => SHAPES.find(s => s.id === (id || S.shape));
let tool = { kind: 'act', id: 'poke' };

/* =========================================================
   SAHNE
   ========================================================= */
const canvas = $('stage');
let renderer;
const MOB = matchMedia('(pointer: coarse)').matches || innerWidth < 700, QS = matchMedia('(pointer: coarse)').matches || innerWidth < 700 ? [1.5, 1.6, 1.8, 2] : [0.85, 1, 1.4, 2];   // telefonda çözünürlük kademeleri
let ql = 3;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !MOB }); }
catch (e) { $('nogl').hidden = false; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, QS[ql]));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;

const scene = new THREE.Scene();
const LIN = MOB ? {} : { LINEER: 1 };
// ortak ışık hattı: ışıltı ve renk; telefonda doğrudan çizim
const gor = new Gorsel(renderer, MOB ? 0 : 1); Object.assign(gor.a, { bloom: .7, esik: .95, poz: 1, doy: 1.06, kon: .08, kar: .12 }); const gorBoy = new THREE.Vector2(); gor.ms = 4;
function cizim() { renderer.getDrawingBufferSize(gorBoy); const k = MOB ? 0 : 1; if (gorBoy.x !== gor.w || gorBoy.y !== gor.h || k !== gor.kal) { gor.kal = k; gor.boyut(gorBoy.x, gorBoy.y); } gor.ciz(scene, camera); }
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .8;
const camera = new THREE.PerspectiveCamera(35, 1, .1, 200);
scene.add(new THREE.HemisphereLight(0xd8d0ff, 0x2a1850, .7));
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 4, 5); scene.add(key);
const pinkL = new THREE.PointLight(0xff6fd8, 30, 14); pinkL.position.set(-3.5, 1.5, 1.5); scene.add(pinkL);
const cyanL = new THREE.PointLight(0x6fe8ff, 26, 14); cyanL.position.set(3.5, -1, 1.2); scene.add(cyanL);
const backL = new THREE.PointLight(0xb98cff, 20, 14); backL.position.set(0, 2.5, -3.5); scene.add(backL);

const NOISE_GLSL = `
vec3 sl289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 sl289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 slPerm(vec4 x){return sl289(((x*34.)+1.)*x);}
vec4 slTis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float slNoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=sl289(i);
  vec4 p=slPerm(slPerm(slPerm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 nr=slTis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=nr.x;p1*=nr.y;p2*=nr.z;p3*=nr.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

/* --- holografik boşluk (arka plan küresi) --- */
const bgU = { uT: { value: 0 } };
const bg = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: bgU, defines: LIN,
  vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float uT;varying vec3 vD;${NOISE_GLSL}
  vec3 pal(float t){return .55+.45*cos(6.2831*(t+vec3(0.,.33,.67)));}
  void main(){
    vec3 d=normalize(vD);
    float n=slNoise(d*1.4+vec3(0.,uT*.025,uT*.01));
    float n2=slNoise(d*3.2-vec3(uT*.02,0.,0.));
    vec3 base=mix(vec3(.035,.026,.11),vec3(.10,.07,.26),smoothstep(-.8,.9,d.y*.6+n*.35));
    float band=smoothstep(.25,.95,n*.65+n2*.35+.25);
    vec3 holo=mix(pal(d.x*.5+d.y*.35+n*.45+uT*.015),vec3(1.),.3);
    vec3 col=base+holo*band*.3;
    vec3 g=floor(d*150.);float h=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453);
    vec3 fp=fract(d*150.)-.5;col+=step(.9965,h)*smoothstep(.32,.05,length(fp))*(.45+.45*sin(uT*1.7+h*80.));
    gl_FragColor=vec4(col,1.);
#ifdef LINEER
gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(2.2));
#endif

  }`
}));
scene.add(bg);

/* --- altta dönen holo halka --- */
const ringU = { uT: { value: 0 } };
const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.6, 128, 1), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: ringU, defines: LIN,
  vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float uT;varying vec2 vP;
  vec3 pal(float t){return .55+.45*cos(6.2831*(t+vec3(0.,.33,.67)));}
  void main(){float r=length(vP);float a=atan(vP.y,vP.x);
    float line=smoothstep(.035,0.,abs(r-1.3))+.45*smoothstep(.02,0.,abs(r-1.5));
    float glow=smoothstep(1.6,1.15,r)*.25;
    float dash=.6+.4*step(.5,fract(a*12./6.2831+uT*.1));
    vec3 c=mix(pal(a/6.2831+uT*.05),vec3(1.),.35);
    gl_FragColor=vec4(c*(line*dash+glow*.4),1.);
#ifdef LINEER
gl_FragColor.rgb=pow(gl_FragColor.rgb,vec3(2.2));
#endif
}`
}));
ring.rotation.x = -Math.PI / 2; ring.position.y = -1.32; scene.add(ring);

/* =========================================================
   SLIME
   ========================================================= */
let geo = new THREE.IcosahedronGeometry(1, MOB ? 21 : 30);
geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
geo = mergeVertices(geo, 1e-4);
const NV = geo.attributes.position.count;
const posAttr = geo.attributes.position; posAttr.setUsage(THREE.DynamicDrawUsage);
const P = posAttr.array, U = new Float32Array(NV * 3);
for (let i = 0; i < NV; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], l = Math.hypot(x, y, z); U[i * 3] = x / l; U[i * 3 + 1] = y / l; U[i * 3 + 2] = z / l; }
geo.setAttribute('aU', new THREE.BufferAttribute(U, 3));
geo.computeVertexNormals();
const N = geo.attributes.normal.array;
geo.boundingSphere = new THREE.Sphere(V3(), 5);
const baseFrom = new Float32Array(NV * 3), baseTo = new Float32Array(NV * 3), BASE = new Float32Array(NV * 3);
let morph = 1;

function buildShape(def, out) {
  const lumps = (def.lumps || []).map(l => { const v = V3(l[0], l[1], l[2]).normalize(); return [v.x, v.y, v.z, l[3], l[4]]; });
  for (let i = 0; i < NV; i++) {
    const ux = U[i * 3], uy = U[i * 3 + 1], uz = U[i * 3 + 2], rg = Math.sqrt(Math.max(0, 1 - uy * uy));
    let r = 1;
    if (def.lobeA) { const phi = Math.atan2(uz, ux) + Math.PI / 2, w = .5 + .5 * Math.cos(def.lobeN * phi); r += def.lobeA * (Math.pow(w, def.id === 'star' ? 2.2 : 1) - .35) * Math.pow(rg, 1.5); }
    for (const l of lumps) { const d = ux * l[0] + uy * l[1] + uz * l[2]; r += l[3] * Math.exp((d - 1) / l[4]); }
    let x = ux * r * def.sx, y = uy * r * def.sy, z = uz * r * def.sz;
    if (def.tear) { const t = Math.max(0, uy), pin = 1 - .55 * t * t * t; x *= pin; z *= pin; y = y * (1 + .45 * t * t) - .12; }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
}
function setShape(id, instant) {
  S.shape = id; baseFrom.set(BASE); buildShape(shapeDef(id), baseTo);
  if (instant) { BASE.set(baseTo); morph = 1; } else morph = 0;
}

const MAXP = 8;
const uni = { uPCol: { value: Array.from({ length: MAXP }, () => new THREE.Color()) }, uPHit: { value: Array.from({ length: MAXP }, () => V3(0, 1, 0)) }, uPPar: { value: Array.from({ length: MAXP }, () => new THREE.Vector4()) } };
const slimeMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff });
slimeMat.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, uni);
  sh.vertexShader = 'attribute vec3 aU;\nvarying vec3 vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU;');
  sh.fragmentShader = 'varying vec3 vU;\nuniform vec3 uPCol[8];uniform vec3 uPHit[8];uniform vec4 uPPar[8];\n' + NOISE_GLSL + '\n' +
    sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    for (int i = 0; i < 8; i++) {
      vec4 pp = uPPar[i];
      if (pp.w < .5) continue;
      float fi = float(i), k = pp.y, fq = 1.4 + k * 3.6;
      vec3 q = vU * fq + vec3(pp.z, pp.z * 1.7, pp.z * .6);
      float n = slNoise(q) + .5 * slNoise(q * 2.1 + 3.7);
      float st = sin(dot(vU, vec3(.7 + .13 * fi, 1.3 - .17 * fi, .4 + .21 * fi)) * fq * 1.7 + n * 3.4 + pp.z);
      float stripes = smoothstep(.48, .74, st);
      float blob = 1. - smoothstep(pp.x - .45, pp.x, distance(vU, uPHit[i]) + n * .18);
      diffuseColor.rgb = mix(diffuseColor.rgb, uPCol[i], blob * mix(1., stripes, clamp(k * 2.5, 0., 1.)));
    }`);
};
const holder = new THREE.Group(); scene.add(holder);
const slime = new THREE.Mesh(geo, slimeMat); holder.add(slime);

/* --- fizik --- */
const dents = [], pulls = [];
let sq = 0, sqV = 0, sqT = 0; const sqAxis = V3(0, 1, 0);
const firm = () => clamp(1 + .2 * S.act, .45, 2.2);
function addDent(o) { if (dents.length > 34) dents.shift(); const d = Object.assign({ a: 0, v: 0, w: .08, held: false, target: 0 }, o); d.c = d.c.clone().normalize(); dents.push(d); return d; }

/* =========================================================
   SÜSLER
   ========================================================= */
function starShape(R, r, n) { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } return s; }
function heartShape() { const s = new THREE.Shape(); s.moveTo(0, -.9); s.bezierCurveTo(-.3, -.55, -1, -.25, -1, .25); s.bezierCurveTo(-1, .75, -.4, .95, 0, .55); s.bezierCurveTo(.4, .95, 1, .75, 1, .25); s.bezierCurveTo(1, -.25, .3, -.55, 0, -.9); return s; }
function addonGeo(kind) {
  let g;
  if (kind === 'flake') { g = new THREE.CircleGeometry(1, 6); g.rotateX(-Math.PI / 2); }
  else if (kind === 'bead') g = new THREE.SphereGeometry(1, 14, 10);
  else if (kind === 'capsule') { g = new THREE.CapsuleGeometry(.32, 1.7, 4, 8); g.rotateZ(Math.PI / 2); }
  else if (kind === 'star') { g = new THREE.ExtrudeGeometry(starShape(1, .45, 5), { depth: .28, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); g.center(); g.rotateX(-Math.PI / 2); }
  else if (kind === 'heart') { g = new THREE.ExtrudeGeometry(heartShape(), { depth: .35, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 3 }); g.center(); g.rotateX(-Math.PI / 2); }
  return g;
}
const groups = {};
ADDONS.filter(a => a.geo !== 'eye').forEach(a => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: a.metal ? .7 : 0, roughness: a.metal ? .3 : (a.geo === 'bead' ? .55 : .35), side: a.geo === 'flake' ? THREE.DoubleSide : THREE.FrontSide });
  const im = new THREE.InstancedMesh(addonGeo(a.geo), m, a.cap);
  im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color());
  slime.add(im); groups[a.id] = { def: a, im, list: [] };
});
function nearestVertex(d) { let best = 0, bd = -9; for (let i = 0; i < NV; i++) { const v = U[i * 3] * d.x + U[i * 3 + 1] * d.y + U[i * 3 + 2] * d.z; if (v > bd) { bd = v; best = i; } } return best; }
function jitterDir(d, s) { if (!s) return d.clone(); const v = V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)); v.addScaledVector(d, -v.dot(d)).normalize().multiplyScalar(Math.random() * s); return d.clone().add(v).normalize(); }
const itemDepth = () => S.base === 'clear' ? rand(.6, .95) : 1;
function placeAddon(id, dir, silent) {
  if (id === 'eyes') return placeEye(dir);
  const g = groups[id]; if (!g) return false; const a = g.def;
  if (g.list.length >= a.cap) return false;
  for (let i = 0; i < a.per && g.list.length < a.cap; i++) {
    const it = { vi: nearestVertex(jitterDir(dir, a.spread)), depth: itemDepth(), s: rand(a.size[0], a.size[1]), spin: Math.random() * 6.28, tilt: rand(-.5, .5), born: performance.now() + (silent ? -1e4 : Math.random() * 250) };
    g.im.setColorAt(g.list.length, new THREE.Color(pick(a.col))); g.list.push(it);
  }
  g.im.count = g.list.length; g.im.instanceColor.needsUpdate = true;
  return true;
}
function refreshDepths() { for (const k in groups) groups[k].list.forEach(it => it.depth = itemDepth()); }

/* gözler (en fazla 8) */
const eyeWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: 1 });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1e1a2e, roughness: .3 });
const eyeG = new THREE.SphereGeometry(1, 24, 16), pupG = new THREE.SphereGeometry(.5, 18, 12), glG = new THREE.SphereGeometry(.15, 10, 8), glM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const eyes = Array.from({ length: 8 }, () => {
  const grp = new THREE.Group(); const w = new THREE.Mesh(eyeG, eyeWhiteMat); w.scale.set(1, 1, .42);
  const p = new THREE.Mesh(pupG, pupilMat); p.scale.set(1, 1, .5); const gl = new THREE.Mesh(glG, glM);
  grp.add(w, p, gl); grp.visible = false; slime.add(grp);
  return { grp, p, gl, vi: 0, on: false, ox: 0, oy: -.15, vx: 0, vy: 0, last: null, born: 0 };
});
function placeEye(dir) { const e = eyes.find(e => !e.on); if (!e) return false; e.on = true; e.vi = nearestVertex(dir); e.last = null; e.grp.visible = true; e.born = performance.now(); return true; }
function clearItems() { for (const k in groups) { groups[k].list.length = 0; groups[k].im.count = 0; } eyes.forEach(e => { e.on = false; e.grp.visible = false; }); S.placed = []; }

/* =========================================================
   EL + BIÇAK
   ========================================================= */
const skin = new THREE.MeshPhysicalMaterial({ color: '#f2bfa0', roughness: .5, sheen: .7, sheenColor: new THREE.Color('#ffd8c8'), sheenRoughness: .45, clearcoat: .15 });
const nailM = new THREE.MeshPhysicalMaterial({ color: '#ff8fdc', roughness: .12, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [200, 700] });
const sleeveM = new THREE.MeshPhysicalMaterial({ color: '#b9a8ff', roughness: .25, metalness: .3, iridescence: 1, iridescenceIOR: 1.8, clearcoat: 1 });
function capsuleGeo(r, len) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, len / 2, 0); return g; }
function makeFinger(r, lens) {
  const root = new THREE.Group(); let parent = root; const joints = [];
  lens.forEach((L, i) => { const j = new THREE.Group(); if (i > 0) j.position.y = lens[i - 1]; parent.add(j); j.add(new THREE.Mesh(capsuleGeo(r * (1 - .07 * i), L), skin)); joints.push(j); parent = j; });
  const last = lens[lens.length - 1];
  const tip = new THREE.Object3D(); tip.position.y = last + r * .9; parent.add(tip);
  const nail = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), nailM); nail.scale.set(r * .78, r * 1.05, r * .32); nail.position.set(0, last - r * .05, r * .74); parent.add(nail);
  return { root, joints, tip };
}
function makeHand(mirror) {
  const hand = new THREE.Group(), body = new THREE.Group(); hand.add(body);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), skin); palm.scale.set(.27, .31, .12); body.add(palm);
  const xs = [.165, .058, -.05, -.152], lens = [[.2, .13, .1], [.22, .14, .11], [.2, .13, .1], [.15, .1, .08]], rs = [.058, .06, .057, .05];
  const fingers = xs.map((x, i) => { const f = makeFinger(rs[i], lens[i]); f.root.position.set(x, .23 - (i === 3 ? .04 : 0), 0); f.root.rotation.z = (i - 1.5) * -.05; body.add(f.root); return f; });
  const thumb = makeFinger(.066, [.13, .12, .1]); thumb.root.position.set(.2, -.1, -.03); thumb.root.rotation.z = -.85; body.add(thumb.root);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 3.2, 28), skin); arm.scale.z = .78; arm.position.y = -1.8; body.add(arm);
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), skin); wrist.scale.set(.17, .16, .13); wrist.position.y = -.22; body.add(wrist);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 12, 40), sleeveM); cuff.rotation.x = Math.PI / 2; cuff.scale.y = .8; cuff.position.y = -.36; body.add(cuff);
  if (mirror) body.scale.x = -1;
  hand.visible = false; scene.add(hand);
  return { hand, body, fingers, thumb, pose: { f: [0, 0, 0, 0], t: 0 } };
}
const POSES = {
  point: { f: [0, 1, 1, 1], t: 1 }, flat: { f: [0, 0, 0, 0], t: .05 }, fist: { f: [1, 1, 1, 1], t: .9 },
  pinch: { f: [.42, .9, .95, .95], t: .62 }, relax: { f: [.18, .28, .34, .42], t: .25 }, open: { f: [.05, .1, .12, .15], t: .1 }
};
function setPose(h, p) {
  h.pose = { f: p.f.slice(), t: p.t };
  h.fingers.forEach((f, i) => { const c = p.f[i]; f.joints[0].rotation.x = -c * 1.5; f.joints[1].rotation.x = -c * 1.7; f.joints[2].rotation.x = -c * 1.1; });
  const t = p.t; h.thumb.root.rotation.x = -t * .75; h.thumb.root.rotation.z = -.85 + t * .35; h.thumb.joints[1].rotation.x = -t * .7; h.thumb.joints[2].rotation.x = -t * .6;
}
function lerpPose(h, a, b, t) { setPose(h, { f: a.f.map((v, i) => v + (b.f[i] - v) * t), t: a.t + (b.t - a.t) * t }); }
const HA = makeHand(false), HB = makeHand(true);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
function basisQuat(yDir, zHint) {
  const y = yDir.clone().normalize(), z = zHint.clone().addScaledVector(y, -zHint.dot(y));
  if (z.lengthSq() < 1e-4) { z.set(0, 0, 1).addScaledVector(y, -y.z); if (z.lengthSq() < 1e-4) z.set(1, 0, 0); }
  z.normalize(); const x = V3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x, y, z));
}
// elin yerel bir noktası (ör. parmak ucu): el sıfır konumdayken ölçülür
function localOf(h, obj) {
  h.hand.position.set(0, 0, 0); h.hand.quaternion.identity(); h.hand.updateMatrixWorld(true);
  return obj.getWorldPosition(V3());
}
function placeHand(h, q, localPt, target) {
  h.hand.quaternion.copy(q);
  h.hand.position.copy(target).sub(localPt.clone().applyQuaternion(q));
  h.hand.updateMatrixWorld(true);
}
/* bıçak */
const knife = new THREE.Group();
{
  const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(.62, 0); bs.quadraticCurveTo(.74, .04, .78, .13); bs.lineTo(0, .16); bs.closePath();
  const bg2 = new THREE.ExtrudeGeometry(bs, { depth: .014, bevelEnabled: false }); bg2.translate(0, 0, -.007);
  const blade = new THREE.Mesh(bg2, new THREE.MeshStandardMaterial({ color: '#eef1f8', metalness: 1, roughness: .15, side: THREE.DoubleSide }));
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .34, 6, 14), sleeveM); handle.rotation.z = Math.PI / 2; handle.position.set(-.25, .085, 0);
  knife.add(blade, handle); knife.scale.setScalar(1.6); knife.visible = false; scene.add(knife);
}
/* baloncuklar */
const bubbleMat = new THREE.MeshPhysicalMaterial({ color: 0xbfd4ff, roughness: .05, metalness: .35, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [300, 900], transparent: true, opacity: .8, depthWrite: false });
const bubbleGeo = new THREE.SphereGeometry(1, 16, 12);
const bubbles = [];

/* =========================================================
   MALZEME & RENK
   ========================================================= */
const white = new THREE.Color('#ffffff'), displayCol = new THREE.Color();
function currentColor(out) { return out.copy(S.color); }
function applyMaterial() {
  const b = baseDef(), m = slimeMat;
  m.transmission = 0; m.thickness = 0; m.roughness = .2; m.metalness = 0; m.clearcoat = 0; m.clearcoatRoughness = .1;
  m.sheen = 0; m.iridescence = 0; m.ior = 1.45; m.attenuationDistance = Infinity; m.attenuationColor.set(0xffffff);
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.specularIntensity = 1;
  if (b.id === 'clear') { m.transmission = 1; m.thickness = 1.6; m.roughness = .04; m.ior = 1.38; m.clearcoat = 1; m.clearcoatRoughness = .03; }
  else if (b.id === 'glossy') { m.roughness = .16; m.clearcoat = 1; m.clearcoatRoughness = .06; }
  else if (b.id === 'fluffy') { m.roughness = .88; m.sheen = 1; m.sheenRoughness = .55; m.sheenColor.set(0xffffff); m.specularIntensity = .3; }
  else if (b.id === 'butter') { m.roughness = .52; m.clearcoat = .25; m.clearcoatRoughness = .6; }
  if (S.eff.metal) { m.metalness = b.id === 'fluffy' ? .45 : .75; m.roughness = Math.min(m.roughness, .28); }
  if (S.eff.holo) { m.iridescence = 1; m.iridescenceIOR = 1.75; m.iridescenceThicknessRange = [180, 820]; m.clearcoat = Math.max(m.clearcoat, .6); }
  if (S.eff.pearl) { m.sheen = 1; m.sheenColor.set('#ffd6f0'); m.sheenRoughness = .3; m.iridescence = Math.max(m.iridescence, .45); m.iridescenceIOR = 1.5; m.iridescenceThicknessRange = [250, 500]; }
  m.needsUpdate = true; updateColors();
}
function updateColors() {
  const b = baseDef(), m = slimeMat;
  currentColor(displayCol);
  const shown = displayCol.clone().lerp(white, b.pastel);
  if (b.id === 'clear') { m.color.copy(shown).lerp(white, .15); m.attenuationColor.copy(shown); m.attenuationDistance = S.color.getHex() !== 0xffffff ? .9 : Infinity; }
  else m.color.copy(shown);
  if (S.eff.glow) { m.emissive.copy(shown).lerp(new THREE.Color('#d8ff8a'), S.dyes ? .2 : .7); m.emissiveIntensity = .45; }
  syncPatches();
}
function syncPatches() {
  const b = baseDef();
  for (let i = 0; i < MAXP; i++) {
    const p = S.patches[i];
    if (!p) { uni.uPPar.value[i].w = 0; continue; }
    uni.uPCol.value[i].copy(p.col).lerp(white, b.pastel * .6);
    uni.uPHit.value[i].copy(p.hit);
    uni.uPPar.value[i].set(p.spread, p.k, p.seed, 1);
  }
}
// yoğurdukça lekeler yayılır ve mermer şeritlere dönüşür; renkler birbirini silmez
function knead(x) {
  if (!S.patches.length || x <= 0) return;
  const slow = S.base === 'butter' ? 1.5 : S.base === 'fluffy' ? 1.2 : 1;
  S.patches.forEach(p => { p.k = Math.min(1, p.k + x / slow); p.spread = Math.min(2.6, p.spread + x * 3.2); });
  syncPatches(); markDirty();
}

/* =========================================================
   ANİMASYON ARAÇLARI
   ========================================================= */
const tweens = [];
const tween = (ms, fn) => new Promise(res => tweens.push({ t0: performance.now(), ms, fn, res }));
const wait = ms => tween(ms, () => { });
let busy = false, queued = null;

const _wq = new THREE.Quaternion();
function contactAt(vi, dir) {
  return { dir: dir || V3(U[vi * 3], U[vi * 3 + 1], U[vi * 3 + 2]), vi, restL: V3(BASE[vi * 3], BASE[vi * 3 + 1], BASE[vi * 3 + 2]), nL: V3(N[vi * 3], N[vi * 3 + 1], N[vi * 3 + 2]).normalize() };
}
function contactFromHit(h) {
  const dir = slime.worldToLocal(h.point.clone()).normalize();
  return contactAt(nearestVertex(dir), dir);
}
const toWorld = v => slime.localToWorld(v.clone());
const nWorld = nL => nL.clone().applyQuaternion(slime.getWorldQuaternion(_wq)).normalize();
function approachDir(n) {
  const camR = V3(1, 0, 0).applyQuaternion(camera.quaternion);
  const a = n.clone().add(V3(0, 1.1, 0)).addScaledVector(camR, .35).normalize();
  if (a.dot(n) < .35) a.add(n).normalize();
  return a;
}
const upPerp = n => { const u = V3(0, 1, 0).addScaledVector(n, -n.y); if (u.lengthSq() < 1e-3) u.set(0, 0, 1).addScaledVector(n, -n.z); return u.normalize(); };
function hideHands() { HA.hand.visible = HB.hand.visible = knife.visible = false; }
function pointFrame(h, tipL) {
  return (c, dist) => { const n = nWorld(c.nL), a = approachDir(n), q = basisQuat(a.clone().negate(), V3(0, 1, 0)); placeHand(h, q, tipL, toWorld(c.restL).addScaledVector(a, dist)); };
}

/* =========================================================
   HAREKETLER
   ========================================================= */
const ACT = {
  // parmak sok: yavaşça gir, bekle, vakumla çık
  async poke(c) {
    const h = HA; setPose(h, POSES.point); h.hand.visible = true;
    const fr = pointFrame(h, localOf(h, h.fingers[0].tip));
    await tween(260, t => fr(c, 1.4 * (1 - easeOut(t)) + .02));
    const d = addDent({ c: c.dir, w: .05, held: true });
    Sfx.play('squish', { gain: 1 }); Sfx.crunchy(.3, .08);
    await tween(420, t => { const dep = .42 * easeOut(t); d.target = dep; fr(c, -dep * .95); });
    Sfx.play('squelch', { gain: .5, rate: .9 });
    await tween(260, t => { d.target = .42 + Math.sin(t * Math.PI * 2) * .03; fr(c, -.4); });
    Sfx.play('slurp', { gain: 1 });
    await tween(330, t => { const dep = .42 * (1 - easeIn(t)); d.target = dep + .06 * Math.sin(t * Math.PI); fr(c, -dep * .95); });
    d.held = false; Sfx.play('pop', { gain: .55, rate: 1.1 }); sqAxis.copy(c.dir); sqV -= .8; knead(.08);
    await tween(260, t => fr(c, .02 + 1.4 * easeIn(t)));
  },
  // hızlı dürtme
  async rapid(c) {
    const h = HA; setPose(h, POSES.point); h.hand.visible = true;
    const fr = pointFrame(h, localOf(h, h.fingers[0].tip));
    let cur = c;
    await tween(200, t => fr(cur, 1.2 * (1 - easeOut(t)) + .15));
    for (let i = 0; i < 6; i++) {
      if (i) { const dir = jitterDir(c.dir, .22); cur = contactAt(nearestVertex(dir), dir); }
      const d = addDent({ c: cur.dir, w: .055, held: true });
      Sfx.play(i % 2 ? 'pop' : 'squish', { gain: .75, rate: rand(1.05, 1.25) }); Sfx.crunchy(.2);
      await tween(85, t => { d.target = .24 * easeOut(t); fr(cur, .15 - .37 * easeOut(t)); });
      d.held = false; d.v = -1.5;
      await tween(95, t => fr(cur, -.22 + .37 * easeOut(t)));
    }
    knead(.12);
    await tween(220, t => fr(cur, .15 + 1.3 * easeIn(t)));
  },
  // yumrukla yoğur: üç kez bas, bük
  async knead(c) {
    const h = HA; setPose(h, POSES.fist); h.hand.visible = true;
    const fl = localOf(h, h.fingers[1].joints[1]); fl.y += .04; fl.z -= .02;
    const fr = (dist, roll) => { const n = nWorld(c.nL), a = approachDir(n).lerp(n, .4).normalize(); const q = basisQuat(a.clone().negate(), V3(Math.sin(roll), Math.cos(roll), 0)); placeHand(h, q, fl, toWorld(c.restL).addScaledVector(a, dist)); };
    await tween(260, t => fr(1.4 * (1 - easeOut(t)) + .05, 0));
    for (let i = 0; i < 3; i++) {
      const d = addDent({ c: jitterDir(c.dir, .06), w: .16, held: true }), sgn = i % 2 ? -1 : 1;
      sqAxis.copy(c.dir); Sfx.play('squelch', { gain: 1 }); Sfx.crunchy(.35, .1);
      await tween(330, t => { const e = easeOut(t); d.target = .34 * e; sqT = .14 * e; fr(.05 - .36 * e, sgn * .5 * e); });
      Sfx.play('squish', { gain: .55, rate: .85 }); knead(.25);
      await tween(260, t => { const e = easeOut(t); d.target = .34 * (1 - e); sqT = .14 * (1 - e); fr(-.31 + .36 * e, sgn * .5 * (1 - e)); });
      d.held = false; sqT = 0;
    }
    await tween(240, t => fr(.05 + 1.4 * easeIn(t), 0));
  },
  // iki elle sık
  async squeeze(c) {
    setPose(HA, POSES.open); setPose(HB, POSES.open);
    HA.hand.visible = HB.hand.visible = true;
    const ax = V3(1, 0, 0).applyQuaternion(camera.quaternion).applyQuaternion(slime.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
    const viA = nearestVertex(ax), viB = nearestVertex(ax.clone().negate());
    c = { ...c, dir: ax, restL: V3(BASE[viA * 3], BASE[viA * 3 + 1], BASE[viA * 3 + 2]) };
    const restB = V3(BASE[viB * 3], BASE[viB * 3 + 1], BASE[viB * 3 + 2]);
    const palmOff = V3(0, .02, -.13);
    const fr = (gap, s) => {
      const axisW = nWorld(c.dir);
      [[HA, c.restL, axisW], [HB, restB, axisW.clone().negate()]].forEach(([h, rest, n]) => {
        const p = rest.clone(); p.addScaledVector(c.dir, -p.dot(c.dir) * s);
        placeHand(h, basisQuat(upPerp(n), n), palmOff, toWorld(p).addScaledVector(n, gap));
      });
    };
    sqAxis.copy(c.dir);
    await tween(320, t => fr(1.2 * (1 - easeOut(t)) + .02, 0));
    Sfx.play('squish', { gain: 1, rate: .9 });
    let cr = false;
    await tween(650, t => {
      const e = easeOut(t); sqT = .48 * e; sq = Math.max(sq, sqT * .9); fr(.02, sq);
      lerpPose(HA, POSES.open, POSES.relax, e); lerpPose(HB, POSES.open, POSES.relax, e);
      if (!cr && t > .3) { cr = true; Sfx.play('squelch', { gain: .9 }); Sfx.crunchy(.5); }
    });
    knead(.35);
    await tween(280, () => fr(.02, sq));
    Sfx.play('slurp', { gain: .9, rate: .9 });
    sqT = 0;
    await tween(380, t => fr(.02 + 1.3 * easeIn(t), Math.max(0, sq)));
  },
  // çimdikle, uzat, bırak
  async pull(c) {
    const h = HA; setPose(h, POSES.open); h.hand.visible = true;
    const grab = () => localOf(h, h.fingers[0].tip).add(localOf(h, h.thumb.tip)).multiplyScalar(.5);
    let gl = grab();
    const fr = (dist, side) => { const n = nWorld(c.nL), a = approachDir(n), q = basisQuat(a.clone().negate(), V3(0, 1, 0)); const tw = toWorld(c.restL).addScaledVector(a, dist).addScaledVector(V3(1, 0, 0), side); placeHand(h, q, gl, tw); return tw; };
    await tween(260, t => fr(1.3 * (1 - easeOut(t)) - .02, 0));
    Sfx.play('squish', { gain: .8 });
    await tween(170, t => { lerpPose(h, POSES.open, POSES.pinch, t); gl = grab(); fr(-.04, 0); });
    const p = { c: c.dir.clone(), w: .2, V: V3(), vel: V3(), T: V3(), held: true }; pulls.push(p);
    const startW = toWorld(c.restL);
    Sfx.play('slurp', { gain: .7, rate: .8 });
    let lastS = 0;
    await tween(900, t => {
      const e = easeOut(t), tw = fr(-.04 + 1.5 * e, .25 * Math.sin(e * Math.PI));
      p.T.copy(slime.worldToLocal(tw.clone()).sub(slime.worldToLocal(startW.clone())));
      if (t - lastS > .16) { lastS = t; Sfx.play(Math.random() < .5 ? 'squelch' : 'crunch', { gain: .28, rate: rand(1.1, 1.4) }); }
    });
    knead(.2);
    await wait(120);
    p.held = false; p.T.set(0, 0, 0);
    Sfx.play('slap', { gain: .9, rate: 1.1 }); Sfx.play('pop', { gain: .5, delay: .05 });
    sqAxis.copy(c.dir); sqV += 1.2;
    await tween(300, t => { lerpPose(h, POSES.pinch, POSES.open, t); fr(1.46 + .5 * t, 0); });
  },
  // tokat
  async slap(c) {
    const h = HA; setPose(h, POSES.flat); h.hand.visible = true;
    const palmOff = V3(0, .05, -.13);
    const fr = dist => { const n = nWorld(c.nL); placeHand(h, basisQuat(upPerp(n), n), palmOff, toWorld(c.restL).addScaledVector(n, dist)); };
    await tween(220, t => fr(1.6 - .4 * easeOut(t)));
    await tween(140, t => fr(1.2 * (1 - easeIn(t))));
    Sfx.play('slap', { gain: 1 }); Sfx.crunchy(.4);
    addDent({ c: c.dir, w: .25, v: 6 }); sqAxis.copy(c.dir); sqV += 3.2;
    if (navigator.vibrate) navigator.vibrate(18);
    knead(.1);
    await tween(90, t => fr(-.05 * Math.sin(t * Math.PI)));
    await tween(320, t => fr(1.3 * easeOut(t)));
  },
  // baloncuk patlat
  async bubble(c) {
    const h = HA; setPose(h, POSES.point); h.hand.visible = true;
    const fr = pointFrame(h, localOf(h, h.fingers[0].tip));
    await tween(260, t => fr(c, 1.3 * (1 - easeOut(t)) + .02));
    const d = addDent({ c: c.dir, w: .1, held: true });
    Sfx.play('squish', { gain: .7, rate: .85 });
    const now = performance.now();
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.scale.setScalar(.001); slime.add(m);
      bubbles.push({ m, vi: nearestVertex(jitterDir(c.dir, .28)), r: rand(.06, .11), born: now + i * 140, pop: now + 700 + i * 170 + rand(0, 120), popped: false });
    }
    await tween(1500, t => { const dep = .3 * easeOut(t); d.target = dep; fr(c, -dep * .9); });
    Sfx.play('slurp', { gain: .7, rate: 1.15 });
    await tween(320, t => { d.target = .3 * (1 - t); fr(c, -.27 * (1 - easeIn(t))); });
    d.held = false; knead(.1);
    await tween(260, t => fr(c, .02 + 1.3 * easeIn(t)));
  },
  // bıçakla kes: yüzeyde bir yarık aç, sonra yavaşça kapansın
  async knife(c) {
    knife.visible = true;
    const camR = V3(1, 0, 0).applyQuaternion(camera.quaternion);
    const tL = camR.applyQuaternion(slime.getWorldQuaternion(new THREE.Quaternion()).invert());
    tL.addScaledVector(c.dir, -tL.dot(c.dir)).normalize();
    const path = [];
    for (let i = 0; i <= 14; i++) { const dir = c.dir.clone().addScaledVector(tL, -.55 + 1.1 * i / 14).normalize(); path.push(contactAt(nearestVertex(dir), dir)); }
    const edge = V3(.42, 0, 0);
    const at = (s, depth) => {
      const f = clamp(s, 0, 1) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), k = f - i;
      const pL = path[i].restL.clone().lerp(path[i + 1].restL, k), dirL = path[i].dir.clone().lerp(path[i + 1].dir, k).normalize();
      const n = nWorld(dirL), tW = nWorld(tL);
      const x = tW.addScaledVector(n, -tW.dot(n)).normalize(), z = V3().crossVectors(x, n);
      const q = new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x, n, z)).multiply(_q.setFromAxisAngle(V3(1, 0, 0), -.95));
      knife.quaternion.copy(q); knife.position.copy(toWorld(pL)).addScaledVector(n, -depth).sub(edge.clone().multiplyScalar(1.6).applyQuaternion(q));
    };
    await tween(260, t => at(0, -1.1 * (1 - easeOut(t))));
    Sfx.play('squish', { gain: .8, rate: 1.1 });
    await tween(180, t => at(0, .2 * easeOut(t)));
    const cut = []; let next = 0, lastS = 0;
    await tween(1100, t => {
      at(t, .2);
      const f = t * (path.length - 1);
      while (next <= f && next < path.length) { cut.push(addDent({ c: path[next].dir, w: .022, held: true, target: .2, k: 5, cd: 5 })); next++; }
      if (t - lastS > .08) { lastS = t; Sfx.play(Math.random() < .6 ? 'crunch' : 'squelch', { gain: .45, rate: rand(1, 1.3) }); }
    });
    knead(.05);
    Sfx.play('slurp', { gain: .7, rate: 1.2 });
    await tween(260, t => at(1, .2 - 1.2 * easeIn(t)));
    knife.visible = false;
    cut.forEach(d => { d.held = false; });
  }
};
async function runAction(id, c) {
  if (busy) { queued = { id, c }; return; }
  busy = true; aim.visible = false;
  try { await ACT[id](c); } catch (e) { console.error(e); }
  hideHands(); busy = false; dispatchEvent(new CustomEvent('il',{detail:{hareket:1,yogur:id==='knead'?1:0,_bit:.1}}));
  if (queued) { const q = queued; queued = null; runAction(q.id, q.c); }
}

/* --- renk damlası / süs yerleştirme --- */
const fallers = [];
const dropGeo = new THREE.SphereGeometry(.12, 18, 14);
function flyDrop(color, c, onLand) {
  const m = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color, roughness: .05, clearcoat: 1 }));
  m.scale.set(1, 1, 1.3); scene.add(m);
  fallers.push({ m, c, t0: performance.now(), ms: 420, onLand });
}
function applyTool(c) {
  lastInput = performance.now();
  if (tool.kind === 'act') return runAction(tool.id, c);
  if (tool.kind === 'dye') {
    const d = DYES[tool.id];
    flyDrop(d.c, c, () => {
      Sfx.play('plop', { gain: 1 }); addDent({ c: c.dir, w: .06, v: 2 });
      if (S.patches.length >= MAXP) { const old = S.patches.shift(); S.color.lerp(old.col, .3); }
      S.patches.push({ col: new THREE.Color(d.c), hit: c.dir.clone(), spread: .55, k: 0, seed: rand(0, 50) });
      dispatchEvent(new CustomEvent('il',{detail:{renk:1,_bit:.1}})); S.dyes++; updateColors(); markDirty();
      hintOnce('mix', 'Başka renkler de damlat, sonra Yoğur: rengarenk mermer olsun');
    });
    return;
  }
  if (tool.kind === 'add') {
    if (S.placed.length >= 220) { toast('Slime süs dolu! Önce Ayıkla'); return; }
    if (!placeAddon(tool.id, c.dir)) { toast(tool.id === 'eyes' ? 'En fazla 8 göz olabilir 👀' : 'Bundan yeterince var'); return; }
    S.placed.push({ t: tool.id, d: c.dir.toArray().map(v => +v.toFixed(3)) });
    addDent({ c: c.dir, w: .07, v: 1.5 });
    const g = ADDONS.find(a => a.id === tool.id).geo;
    if (g === 'flake') Sfx.shimmer(16); else if (g === 'bead' || g === 'capsule') Sfx.play('crunch', { gain: .5 }); else Sfx.play('pop', { gain: .7, rate: 1.2 });
    renderTiles(); markDirty(); dispatchEvent(new CustomEvent('il',{detail:{sus:1,_bit:.1}}));
  }
}

/* =========================================================
   ARAYÜZ
   ========================================================= */
const TABS = [{ id: 'add', nm: '✨ Süs' }, { id: 'dye', nm: '🎨 Renk' }, { id: 'base', nm: '🧴 Baz' }, { id: 'fx', nm: '🌈 Efekt' }, { id: 'shape', nm: '🔷 Şekil' }];
let tab = 'add';
const bubblesIc = '<span class="bubbles"><i style="left:2px;top:14px;width:18px;height:18px"></i><i style="left:18px;top:4px;width:14px;height:14px"></i><i style="left:22px;top:22px;width:12px;height:12px"></i></span>';
function renderTabs() { $('tabs').innerHTML = TABS.map(t => `<button class="tab" role="tab" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.nm}</button>`).join(''); }
const tileH = (k, v, ic, nm, on, extra = '') => `<button class="tile${on ? ' on' : ''}" role="listitem" data-k="${k}" data-v="${v}">${extra}<span class="ic">${ic}</span><span class="nm">${nm}</span></button>`;
function renderTiles() {
  let h = '';
  if (tab === 'add') {
    h = ADDONS.map(a => { const n = S.placed.filter(p => p.t === a.id).length; return tileH('add', a.id, a.ic, a.nm, tool.kind === 'add' && tool.id === a.id, n ? `<span class="cnt">${n}</span>` : ''); }).join('');
    h += tileH('clean', 'x', '🧹', 'Ayıkla', false);
  }
  else if (tab === 'dye') h = DYES.map((d, i) => tileH('dye', i, `<span class="drop" style="--f:${d.c}"></span>`, d.nm, tool.kind === 'dye' && tool.id === i)).join('');
  else if (tab === 'base') h = BASES.map(b => tileH('base', b.id, `<span class="orb" style="--f:${b.ic}"></span>`, b.nm, S.base === b.id)).join('') + FIRM.map(f => tileH('firm', f.id, `<span class="drop" style="--f:${f.ic}"></span>`, f.nm + (f.id === 'act' ? ' +' : ' −'), false)).join('');
  else if (tab === 'fx') h = EFFECTS.map(e => tileH('fx', e.id, `<span class="orb" style="--f:${e.f}"></span>`, e.nm, S.eff[e.id])).join('');
  else if (tab === 'shape') h = SHAPES.map(s => tileH('shape', s.id, `<span class="shape"><svg viewBox="0 0 40 36" fill="rgba(255,170,235,.85)" stroke="#fff" stroke-width="2" stroke-linejoin="round">${s.svg}</svg></span>`, s.nm, S.shape === s.id)).join('');
  $('tiles').innerHTML = h;
  $('acts').innerHTML = ACTIONS.map(a => `<button class="a-btn${tool.kind === 'act' && tool.id === a.id ? ' on' : ''}" data-act="${a.id}" title="${a.nm}"><span class="ic">${a.ic === 'bubbles' ? bubblesIc : a.ic}</span><span class="nm">${a.nm}</span></button>`).join('');
}
$('acts').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; Sfx.init(); setTool('act', b.dataset.act); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; renderTabs(); renderTiles(); $('tiles').scrollLeft = 0; Sfx.init(); });
const firmLabel = () => S.act <= -2 ? 'Yapış yapış' : S.act <= 0 ? 'Yumuşacık' : S.act <= 2 ? 'Tam kıvamında' : 'Lastik gibi';
$('tiles').addEventListener('click', e => {
  const b = e.target.closest('.tile'); if (!b) return; Sfx.init();
  const k = b.dataset.k, v = b.dataset.v;
  if (k === 'add') setTool(k, v);
  else if (k === 'dye') setTool('dye', +v);
  else if (k === 'clean') { if (!S.placed.length) toast('Ayıklanacak süs yok'); else { clearItems(); toast('Süsler ayıklandı'); markDirty(); } }
  else if (k === 'base') { if (S.base !== v) { S.base = v; applyMaterial(); refreshDepths(); sqAxis.set(0, 1, 0); sqV += 1.5; markDirty(); } }
  else if (k === 'firm') { const before = S.act; S.act = clamp(S.act + (v === 'act' ? 1 : -1), -3, 4); if (S.act === before) toast(v === 'act' ? 'Daha fazla aktivatör onu taş yapar!' : 'Daha yumuşak olursa akıp gider!'); else { sqV += .8; toast('Kıvam: ' + firmLabel()); markDirty(); } }
  else if (k === 'fx') { S.eff[v] = !S.eff[v]; applyMaterial(); markDirty(); }
  else if (k === 'shape') { if (S.shape !== v) { setShape(v); sqAxis.set(0, 1, 0); sqV -= 2; markDirty(); } }
  renderTiles();
});

/* imleçler */
const curCache = {};
function emojiCursor(emo, hx, hy) {
  const k = emo + hx + hy; if (curCache[k]) return curCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 44; const g = c.getContext('2d');
  g.font = '34px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,150,230,.9)'; g.shadowBlur = 8; g.fillText(emo, 22, 24);
  return curCache[k] = `url(${c.toDataURL()}) ${hx} ${hy}, crosshair`;
}
function dropCursor(color) {
  const k = 'd' + color; if (curCache[k]) return curCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d');
  g.shadowColor = color; g.shadowBlur = 8; g.fillStyle = color; g.strokeStyle = '#fff'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(20, 37); g.bezierCurveTo(8, 24, 10, 14, 20, 4); g.bezierCurveTo(30, 14, 32, 24, 20, 37); g.closePath(); g.fill(); g.stroke();
  return curCache[k] = `url(${c.toDataURL()}) 20 37, crosshair`;
}
function toolCursor() {
  if (tool.kind === 'act') return emojiCursor(...ACTIONS.find(a => a.id === tool.id).cur);
  if (tool.kind === 'dye') return dropCursor(DYES[tool.id].c);
  return emojiCursor(ADDONS.find(a => a.id === tool.id).ic, 22, 22);
}
function toolName() { if (tool.kind === 'act') return ACTIONS.find(a => a.id === tool.id).nm; if (tool.kind === 'dye') return DYES[tool.id].nm + ' boya'; return ADDONS.find(a => a.id === tool.id).nm; }
function setTool(kind, id) {
  tool = { kind, id };
  canvas.style.cursor = toolCursor();
  $('toolPill').innerHTML = TOUCH ? `<b>${toolName()}</b> · slime'a dokun` : `<b>${toolName()}</b> · <kbd>Sağ tık</kbd> uygula · <kbd>Sol tık</kbd> sürükle, çevir`;
  renderTiles();
}

let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2300); }
const seenHints = JSON.parse(localStorage.getItem('slime:hints2') || '{}');
function hintOnce(id, msg) { if (seenHints[id]) return; seenHints[id] = 1; localStorage.setItem('slime:hints2', JSON.stringify(seenHints)); setTimeout(() => toast(msg), 500); }

const nameInput = $('sName');
nameInput.addEventListener('input', () => { S.name = nameInput.value.trim() || 'İsimsiz Slime'; markDirty(); });
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') nameInput.blur(); });
$('bDice').addEventListener('click', () => { S.name = randomName(); nameInput.value = S.name; Sfx.init(); markDirty(); });
function syncSoundBtn() { const b = $('bSound'); b.textContent = Sfx.on ? '🔊' : '🔇'; b.setAttribute('aria-label', Sfx.on ? 'Sesi kapat' : 'Sesi aç'); }
$('bSound').addEventListener('click', () => { Sfx.init(); Sfx.setOn(!Sfx.on); syncSoundBtn(); });

/* =========================================================
   GİRDİ: sol tık sürükle = çevir, sağ tık = uygula
   (dokunmatikte: sürükle = çevir, kısa dokun = uygula, iki parmak = yakınlaştır)
   ========================================================= */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ptrs = new Map();
let drag = null, pinch = null, lastInput = performance.now(), zoom = 1;
// yaw serbest, pitch sınırlı; hedefe yumuşak takip + bırakınca savurma ataleti
let yaw = 0, pitch = .15, yawT = 0, pitchT = .15, velX = 0, velY = 0, moves = [];
const ROT = .011;
function setNdc(x, y) { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); }
function hitAt(x, y) { setNdc(x, y); ray.setFromCamera(ndc, camera); return ray.intersectObject(slime, false)[0] || null; }
function rotateBy(dx, dy) { yawT += dx * ROT; pitchT = clamp(pitchT + dy * ROT, -1.25, 1.25); }
function startDrag() { velX = velY = 0; moves = []; }
function releaseDrag() {
  const now = performance.now(), rec = moves.filter(m => now - m.t < 90);
  if (rec.length >= 2 && now - rec[rec.length - 1].t < 40) {
    const span = Math.max(16, now - rec[0].t), sx = rec.reduce((a, m) => a + m.dx, 0), sy = rec.reduce((a, m) => a + m.dy, 0);
    velX = clamp(sx / span * 16, -40, 40); velY = clamp(sy / span * 16, -40, 40);
  } else velX = velY = 0;
}
function tapMark(x, y) { const m = $('tapMark'); m.style.left = x + 'px'; m.style.top = y + 'px'; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
function applyAt(x, y) {
  const h = hitAt(x, y);
  if (!h) { toast(TOUCH ? 'Slime\'ın üstüne dokun' : 'Slime\'ın üstüne sağ tıkla'); return; }
  if (TOUCH) tapMark(x, y);
  applyTool(contactFromHit(h));
}
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  Sfx.init(); lastInput = performance.now();
  if (e.pointerType === 'mouse') {
    if (e.button === 2) { applyAt(e.clientX, e.clientY); return; }
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, mouse: true }; startDrag(); canvas.style.cursor = 'grabbing'; aim.visible = false;
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }; drag = null; return; }
  drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false };
  startDrag();
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && !drag) { updateHover(e.clientX, e.clientY); return; }
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; zoom = clamp(pinch.z * pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), .6, 1.7); resize(); return; }
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.mouse && !drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 9) return;
  drag.moved = true; rotateBy(dx, dy); moves.push({ t: performance.now(), dx, dy }); if (moves.length > 12) moves.shift(); lastInput = performance.now();
});
function endPtr(e) {
  if (e.pointerType === 'mouse') { if (drag && e.button === 0) { releaseDrag(); drag = null; canvas.style.cursor = toolCursor(); } return; }
  ptrs.delete(e.pointerId);
  if (pinch) { if (ptrs.size < 2) pinch = null; drag = null; return; }
  if (drag && !drag.moved && performance.now() - drag.t < 450) applyAt(e.clientX, e.clientY);
  else if (drag) releaseDrag();
  drag = null;
}
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('dblclick', () => { yawT = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2; pitchT = .15; velX = velY = 0; lastInput = performance.now(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const m = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
  if (m) { e.preventDefault(); rotateBy(m[0], m[1]); lastInput = performance.now(); }
});
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (1 + Math.sign(e.deltaY) * .08), .6, 1.7); resize(); }, { passive: false });

/* imleç altındaki holo nişan halkası */
const aim = new THREE.Mesh(new THREE.TorusGeometry(.1, .008, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthTest: false }));
aim.renderOrder = 5; aim.visible = false; scene.add(aim);
function updateHover(x, y) {
  const h = busy ? null : hitAt(x, y);
  if (!h) { aim.visible = false; return; }
  const n = h.face.normal.clone().transformDirection(slime.matrixWorld);
  aim.position.copy(h.point).addScaledVector(n, .01); aim.quaternion.setFromUnitVectors(Zv, n); aim.visible = true;
}

/* =========================================================
   KAMERA
   ========================================================= */
function resize() {
  const W = innerWidth, H = innerHeight;
  renderer.setSize(W, H, false); camera.aspect = W / H;
  const t = Math.tan(THREE.MathUtils.degToRad(17.5));
  const d = Math.max(2.3 / t, 1.8 / (t * camera.aspect)) * zoom;
  camera.position.set(0, d * .1, d); camera.lookAt(0, 0, 0);
  const dockH = document.querySelector('.dock').offsetHeight + 20, topH = 80;
  const actsW = W < 640 ? document.getElementById('acts').offsetWidth + 10 : 0;
  camera.setViewOffset(W, H, -Math.round(actsW / 2), Math.round((dockH - topH) / 2), W, H);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* =========================================================
   DÖNGÜ
   ========================================================= */
/* Akıcılık denetçisi: kare hızı düşerse kaliteyi bir kademe indirir; indirmek işe yaramazsa (ör. pil tasarrufunda 30 fps sınırı) geri alıp bırakır. */
function makeGov(level, apply, busy) {
  let n = 0, s = 0, prev = 0, lock = false, warm = 40;
  return dt => {
    if (lock || dt <= 0) return;
    if (busy() || dt > 0.3) { n = s = 0; return; }
    if (warm-- > 0) return;
    s += dt; n++; if (s < 1.4) return;
    const f = n / s; n = s = 0;
    if (prev) { if (f < prev * 1.06) { lock = true; apply(++level); return; } prev = 0; }
    if (f < 45 && level > 0) { prev = f; warm = 15; apply(--level); }
  };
}
const govern = makeGov(ql, l => { ql = l; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, QS[l])); resize(); }, () => document.hidden);
let last = performance.now(), saveTimer = 0, dirty = false;
function markDirty() { dirty = true; }
function step(dt) {
  const b = baseDef(), f = firm(), K = b.k * f, C = b.d * (S.act < -1 ? 1.5 : 1) * Math.sqrt(f);
  if (morph < 1) { morph = Math.min(1, morph + dt * 2.2); const e = easeK(morph); for (let i = 0; i < BASE.length; i++) BASE[i] = baseFrom[i] + (baseTo[i] - baseFrom[i]) * e; }
  sqV += (K * .9 * (sqT - sq) - C * sqV) * dt; sq = clamp(sq + sqV * dt, -.5, .6);
  for (let i = dents.length - 1; i >= 0; i--) {
    const d = dents[i], tgt = d.held ? d.target : 0, kk = d.held ? 160 : (d.k || K * 1.4), cc = d.held ? 22 : (d.cd || C * 1.2);
    d.v += (kk * (tgt - d.a) - cc * d.v) * dt; d.a += d.v * dt;
    if (!d.held && Math.abs(d.a) < 1e-4 && Math.abs(d.v) < 1e-3) dents.splice(i, 1);
  }
  for (let i = pulls.length - 1; i >= 0; i--) {
    const p = pulls[i], kk = p.held ? 200 : K * .8, cc = p.held ? 26 : C * .9;
    p.vel.x += (kk * (p.T.x - p.V.x) - cc * p.vel.x) * dt; p.vel.y += (kk * (p.T.y - p.V.y) - cc * p.vel.y) * dt; p.vel.z += (kk * (p.T.z - p.V.z) - cc * p.vel.z) * dt;
    p.V.addScaledVector(p.vel, dt);
    if (!p.held && p.V.lengthSq() < 1e-7 && p.vel.lengthSq() < 1e-5) pulls.splice(i, 1);
  }
}
function deform(time) {
  const s = sq, br = Math.sin(time * 1.6) * .01, ax = sqAxis.x, ay = sqAxis.y, az = sqAxis.z, side = s * .5;
  const nd = dents.length, np = pulls.length;
  for (let i = 0; i < NV; i++) {
    const i3 = i * 3, ux = U[i3], uy = U[i3 + 1], uz = U[i3 + 2];
    let x = BASE[i3] * (1 + br), y = BASE[i3 + 1] * (1 - br), z = BASE[i3 + 2] * (1 + br);
    let inward = 0;
    for (let j = 0; j < nd; j++) { const d = dents[j], dd = ux * d.c.x + uy * d.c.y + uz * d.c.z; if (dd > 1 - d.w * 6) inward += d.a * Math.exp((dd - 1) / d.w); }
    x -= ux * inward; y -= uy * inward; z -= uz * inward;
    for (let j = 0; j < np; j++) {
      const p = pulls[j], dd = ux * p.c.x + uy * p.c.y + uz * p.c.z;
      if (dd > 1 - p.w * 7) { const f = Math.exp((dd - 1) / p.w), f2 = f * f; x += p.V.x * f2; y += p.V.y * f2; z += p.V.z * f2; const thin = Math.min(.35, p.V.length() * .12) * f * (1 - f) * 2; x -= ux * thin; y -= uy * thin * .5; z -= uz * thin; }
    }
    if (s !== 0) { const dp = x * ax + y * ay + z * az, px = x - ax * dp, py = y - ay * dp, pz = z - az * dp; x += px * side - ax * dp * s; y += py * side - ay * dp * s; z += pz * side - az * dp * s; }
    P[i3] = x; P[i3 + 1] = y; P[i3 + 2] = z;
  }
  posAttr.needsUpdate = true; geo.computeVertexNormals();
}
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = V3(), tmpN = V3(), tmpS = V3(), Yv = V3(0, 1, 0), Zv = V3(0, 0, 1);
let gozAn = 0; function placeItems(now) {
  const gt = Math.min(3, gozAn ? (now - gozAn) / 16.667 : 1); gozAn = now; // göz sallanması ekran hızından bağımsız
  for (const k in groups) {
    const g = groups[k]; if (!g.list.length) continue; const off = g.def.off;
    for (let j = 0; j < g.list.length; j++) {
      const it = g.list[j], i3 = it.vi * 3; tmpN.set(N[i3], N[i3 + 1], N[i3 + 2]);
      if (it.depth < 1) tmpV.set(P[i3] * it.depth, P[i3 + 1] * it.depth, P[i3 + 2] * it.depth);
      else { const o = Math.abs(off) < .01 ? off : off * it.s; tmpV.set(P[i3] + tmpN.x * o, P[i3 + 1] + tmpN.y * o, P[i3 + 2] + tmpN.z * o); }
      tmpQ.setFromUnitVectors(Yv, tmpN); tmpQ2.setFromAxisAngle(Yv, it.spin); tmpQ.multiply(tmpQ2); tmpQ2.setFromAxisAngle(Zv, it.tilt * .5); tmpQ.multiply(tmpQ2);
      const grow = clamp((now - it.born) / 260, 0, 1);
      tmpS.setScalar(it.s * (grow < 1 ? easeK(grow) * 1.15 : 1)); tmpM.compose(tmpV, tmpQ, tmpS); g.im.setMatrixAt(j, tmpM);
    }
    g.im.instanceMatrix.needsUpdate = true;
  }
  for (const e of eyes) {
    if (!e.on) continue; const i3 = e.vi * 3;
    tmpN.set(N[i3], N[i3 + 1], N[i3 + 2]); tmpV.set(P[i3], P[i3 + 1], P[i3 + 2]);
    if (e.last) { e.vx -= (tmpV.x - e.last.x) * 30; e.vy -= (tmpV.y - e.last.y) * 30; e.last.copy(tmpV); } else e.last = tmpV.clone();
    e.vx += (-60 * e.ox - 3 * e.vx) / 60 * gt; e.vy += (-60 * (e.oy + .15) - 3 * e.vy) / 60 * gt; e.ox += e.vx / 60 * gt; e.oy += e.vy / 60 * gt;
    const r = Math.hypot(e.ox, e.oy); if (r > .42) { e.ox *= .42 / r; e.oy *= .42 / r; }
    e.grp.position.copy(tmpV).addScaledVector(tmpN, .02); e.grp.quaternion.setFromUnitVectors(Zv, tmpN);
    const grow = clamp((now - e.born) / 260, 0, 1); e.grp.scale.setScalar(.15 * (grow < 1 ? easeK(grow) * 1.15 : 1));
    e.p.position.set(e.ox, e.oy, .38); e.gl.position.set(e.ox + .2, e.oy + .25, .5);
  }
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i], i3 = b.vi * 3; tmpN.set(N[i3], N[i3 + 1], N[i3 + 2]);
    if (!b.popped && now > b.pop) { b.popped = true; b.pt = now; Sfx.play('pop', { gain: .8, rate: rand(.9, 1.3) }); addDent({ c: V3(U[i3], U[i3 + 1], U[i3 + 2]), w: .03, v: -1.2 }); }
    let sc = b.r * easeOut(clamp((now - b.born) / 300, 0, 1));
    if (b.popped) { const pt = (now - b.pt) / 90; sc = b.r * (1 + pt * .6); if (pt > 1) { slime.remove(b.m); bubbles.splice(i, 1); continue; } }
    b.m.scale.setScalar(Math.max(.0001, sc)); b.m.position.set(P[i3], P[i3 + 1], P[i3 + 2]).addScaledVector(tmpN, sc * .65);
  }
}
function updateFallers(now) {
  for (let i = fallers.length - 1; i >= 0; i--) {
    const f = fallers[i], t = clamp((now - f.t0) / f.ms, 0, 1);
    const a = approachDir(nWorld(f.c.nL));
    f.m.position.copy(toWorld(f.c.restL)).addScaledVector(a, 1.6 * (1 - easeIn(t)));
    f.m.quaternion.setFromUnitVectors(Zv, a);
    if (t >= 1) { scene.remove(f.m); f.m.material.dispose(); fallers.splice(i, 1); f.onLand(); }
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = (now - last) / 1000, dt = Math.min(.05, rdt); last = now; govern(rdt);
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], t = clamp((now - tw.t0) / tw.ms, 0, 1); tw.fn(t); if (t >= 1) { tweens.splice(i, 1); tw.res(); } }
  for (let i = 0; i < 3; i++) step(dt / 3);
  if (!drag && (Math.abs(velX) > .05 || Math.abs(velY) > .05)) { rotateBy(velX * dt * 60, velY * dt * 60); const dec = Math.pow(.04, dt); velX *= dec; velY *= dec; }
  if (!drag && !busy && now - lastInput > 7000) yawT += dt * .05;
  const fol = 1 - Math.pow(.0005, dt); yaw += (yawT - yaw) * fol; pitch += (pitchT - pitch) * fol;
  holder.rotation.set(pitch, yaw, 0);
  holder.position.y = Math.sin(now / 1000 * .8) * .025;
  slime.scale.lerp(tmpS.setScalar(baseDef().vol), 1 - Math.exp(-dt * 6));
  deform(now / 1000); placeItems(now); updateFallers(now);
  bgU.uT.value = ringU.uT.value = now / 1000;
  ring.rotation.z = now / 9000;
  for (const p of S.patches) if (p.spread < .85) { p.spread += dt * .02; syncPatches(); }
  cizim();
  if (dirty && (saveTimer += dt) > 1) { dirty = false; saveTimer = 0; saveCurrent(); }
}

/* =========================================================
   KAYDET / KAVANOZ / SÜRPRİZ / PAYLAŞ
   ========================================================= */
function recipe() {
  return { v: 2, name: S.name, base: S.base, act: S.act, shape: S.shape, color: '#' + S.color.getHexString(), dyes: S.dyes,
    patches: S.patches.map(p => ({ c: '#' + p.col.getHexString(), h: p.hit.toArray().map(v => +v.toFixed(3)), s: +p.spread.toFixed(3), k: +p.k.toFixed(3), z: +p.seed.toFixed(2) })),
    eff: { ...S.eff }, placed: S.placed.slice() };
}
function applyRecipe(r, silent) {
  S.name = r.name || randomName(); nameInput.value = S.name;
  S.base = BASES.some(b => b.id === r.base) ? r.base : 'glossy';
  S.act = r.act || 0; S.color.set(r.color || '#ffffff'); S.dyes = r.dyes || 0;
  S.eff = Object.assign({ metal: false, holo: false, pearl: false, glow: false }, r.eff || {});
  S.patches = (r.patches || []).slice(-MAXP).map(p => ({ col: new THREE.Color(p.c), hit: V3().fromArray(p.h).normalize(), spread: p.s, k: p.k, seed: p.z }));
  if (r.mix && !r.patches) S.patches.push({ col: new THREE.Color(r.mix.dye), hit: V3().fromArray(r.mix.hit).normalize(), spread: r.mix.spread, k: r.mix.k, seed: rand(0, 50) });
  clearItems();
  (r.placed || []).forEach(p => { if (placeAddon(p.t, V3().fromArray(p.d).normalize(), true)) S.placed.push(p); });
  setShape(SHAPES.some(s => s.id === r.shape) ? r.shape : 'round', silent);
  applyMaterial(); renderTiles();
  if (!silent) { sqAxis.set(0, 1, 0); sqV -= 2; }
}
function saveCurrent() { try { localStorage.setItem('slime:cur2', JSON.stringify(recipe())); } catch (e) { } }
function loadJar() { try { return JSON.parse(localStorage.getItem('slime:jar2') || '[]'); } catch (e) { return []; } }
function slimeShot(size) {
  aim.visible = false; cizim();
  const src = renderer.domElement, v = V3().applyMatrix4(holder.matrixWorld).project(camera);
  const cx = (v.x + 1) / 2 * src.width, cy = (1 - v.y) / 2 * src.height, side = Math.min(src.width, src.height) * (camera.aspect < 1 ? .9 : .62);
  const c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(src, cx - side / 2, cy - side / 2, side, side, 0, 0, size, size); return c;
}
$('bSave').addEventListener('click', () => {
  Sfx.init(); const jar = loadJar();
  jar.unshift({ ...recipe(), img: slimeShot(240).toDataURL('image/jpeg', .82), t: Date.now() }); while (jar.length > 12) jar.pop();
  try { localStorage.setItem('slime:jar2', JSON.stringify(jar)); dispatchEvent(new CustomEvent('il',{detail:{kavanoz:1,_bit:1}})); toast('Kavanoza kondu: ' + S.name + ' 🍯'); } catch (e) { toast('Kavanoz dolu, eski bir slime\'ı sil'); }
});
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function renderJars() { const jar = loadJar(); $('jars').innerHTML = jar.length ? jar.map((r, i) => `<div class="jarc" data-i="${i}"><img src="${r.img}" alt=""><b>${esc(r.name)}</b><button class="del" data-del="${i}" aria-label="${esc(r.name)} sil">✕</button></div>`).join('') : '<div class="empty">Kavanozun boş. Bir slime yap ve 💾 Kaydet\'e bas.</div>'; }
$('bGallery').addEventListener('click', () => { renderJars(); $('mGallery').hidden = false; Sfx.init(); });
$('jars').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) { const jar = loadJar(); jar.splice(+del.dataset.del, 1); localStorage.setItem('slime:jar2', JSON.stringify(jar)); renderJars(); return; }
  const c = e.target.closest('.jarc'); if (!c) return;
  applyRecipe(loadJar()[+c.dataset.i]); $('mGallery').hidden = true; toast(S.name + ' geri geldi!'); markDirty();
});
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; }));
const rDir = () => V3(rand(-1, 1), rand(-.4, 1), rand(-.2, 1)).normalize();
$('bSurprise').addEventListener('click', () => {
  Sfx.init();
  const d1 = new THREE.Color(pick(DYES.slice(0, 8)).c);
  const r = { name: randomName(), base: pick(BASES).id, act: (Math.random() * 3 | 0) - 1, shape: pick(SHAPES).id, color: Math.random() < .5 ? '#ffffff' : '#' + d1.clone().lerp(white, .55).getHexString(), dyes: 0, eff: {}, placed: [], patches: [] };
  for (let i = 0, n = 1 + (Math.random() * 4 | 0); i < n; i++) { r.patches.push({ c: pick(DYES.slice(0, 8)).c, h: rDir().toArray(), s: rand(1.2, 2.6), k: rand(.3, 1), z: rand(0, 50) }); r.dyes++; }
  if (Math.random() < .6) r.eff[pick(EFFECTS).id] = true;
  const adds = ['gold', 'holo', 'silver', 'beads', 'sprink', 'stars', 'hearts'];
  for (let i = 0, n = 2 + (Math.random() * 4 | 0); i < n; i++) { const t = pick(adds), k = t === 'stars' || t === 'hearts' ? 3 : 1; for (let j = 0; j < k; j++) r.placed.push({ t, d: rDir().toArray() }); }
  if (Math.random() < .5) r.placed.push({ t: 'eyes', d: [-.33, .2, .92] }, { t: 'eyes', d: [.33, .2, .92] });
  applyRecipe(r); markDirty();
});
$('bReset').addEventListener('click', () => { Sfx.init(); applyRecipe({ name: randomName(), base: 'glossy', shape: 'round', color: '#ffffff', placed: [] }); toast('Tertemiz bir slime hazır'); markDirty(); });

let shareBlob = null;
async function makeCard() {
  await document.fonts.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bgr = g.createLinearGradient(0, 0, W, H); bgr.addColorStop(0, '#1d1547'); bgr.addColorStop(1, '#0b0820'); g.fillStyle = bgr; g.fillRect(0, 0, W, H);
  const holo = g.createLinearGradient(0, 0, W, 0); ['#ff9ee5', '#fff2a8', '#9fffd9', '#9ff3ff', '#d2b8ff'].forEach((col, i) => holo.addColorStop(i / 4, col));
  g.textAlign = 'center'; g.fillStyle = holo; g.font = '800 26px Manrope'; g.fillText('B E N İ M   S L I M E \' I M', W / 2, 105);
  g.fillStyle = '#fff'; let fs = 74; g.font = `800 ${fs}px Unbounded`; while (g.measureText(S.name).width > W - 140 && fs > 40) { fs -= 4; g.font = `800 ${fs}px Unbounded`; }
  g.fillText(S.name, W / 2, 200);
  const shot = slimeShot(860), bx = 110, by = 250, bs = 860;
  g.save(); g.beginPath(); g.roundRect(bx, by, bs, bs, 56); g.clip(); g.drawImage(shot, bx, by, bs, bs); g.restore();
  g.lineWidth = 5; g.strokeStyle = holo; g.beginPath(); g.roundRect(bx, by, bs, bs, 56); g.stroke();
  const tags = [BASES.find(b => b.id === S.base).nm]; if (S.patches.length) tags.push(S.patches.length + ' renk'); if (S.placed.length) tags.push(S.placed.length + ' süs');
  const fx = EFFECTS.filter(e => S.eff[e.id]); if (fx.length) tags.push(fx[0].nm);
  g.font = '800 28px Manrope'; const ws = tags.map(t => g.measureText(t).width + 44), tot = ws.reduce((a, b) => a + b, 0) + (tags.length - 1) * 14; let tx = (W - tot) / 2;
  tags.forEach((t, i) => { g.fillStyle = i ? 'rgba(255,255,255,.12)' : holo; g.beginPath(); g.roundRect(tx, 1145, ws[i], 52, 26); g.fill(); g.fillStyle = i ? '#fff' : '#1a1033'; g.textAlign = 'left'; g.fillText(t, tx + 22, 1181); tx += ws[i] + 14; });
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 30px Manrope'; g.fillText('Sen de yap 👉 tassamet47.github.io/slime-atolyesi', W / 2, 1262);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 22px Manrope'; g.fillText('Her Gün 1 Proje · Gün 9 · @1hergunproje', W / 2, 1304);
  return c;
}
$('bShare').addEventListener('click', () => {
  Sfx.init();
  HG1X.share({ heading: 'Slime kartın hazır 💖', title: 'Slime Atölyesi', text: `Kendi slime'ımı yaptım: ${S.name}! Sen de yap:`, url: SITE_URL,
    filename: 'slime-' + S.name.toLowerCase().replace(/\s+/g, '-') + '.png',
    image: async () => { const c = await makeCard(); return new Promise(r => c.toBlob(r, 'image/png')); } });
});
$('bMenu').addEventListener('click', () => { $('mMenu').hidden = false; });
$('bShareGo').addEventListener('click', async () => {
  const file = new File([shareBlob], 'slime.png', { type: 'image/png' }), text = `Kendi slime'ımı yaptım: ${S.name}! Sen de yap:`;
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, url: SITE_URL }); else if (navigator.share) await navigator.share({ text, url: SITE_URL, title: 'Slime Atölyesi' }); else { download(); toast('Kart indirildi'); } } catch (e) { }
});
function download() { const a = document.createElement('a'); a.href = URL.createObjectURL(shareBlob); a.download = 'slime-' + S.name.toLowerCase().replace(/\s+/g, '-') + '.png'; a.click(); }
$('bShareDl').addEventListener('click', download);

/* =========================================================
   BAŞLAT
   ========================================================= */
renderTabs(); syncSoundBtn();
setShape('round', true);
let saved = null; try { saved = JSON.parse(localStorage.getItem('slime:cur2') || 'null'); } catch (e) { }
if (saved) applyRecipe(saved, true); else { nameInput.value = S.name; applyMaterial(); renderTiles(); }
setTool('act', 'poke');
resize();
requestAnimationFrame(t => { last = t; frame(t); });
setTimeout(() => hintOnce('start', TOUCH ? 'Sürükle: çevir · Dokun: seçili hareketi yap' : 'Sol tıkla sürükle: çevir · Sağ tık: seçili hareketi yap'), 3200);
window.__slime = { S, runAction, applyTool, contactFromHit, contactAt, hitAt, setTool, knead, nearestVertex, V3, camera, isBusy: () => busy };
