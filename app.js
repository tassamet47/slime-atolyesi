import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SITE_URL = 'https://tassamet47.github.io/slime-atolyesi/';

/* =========================================================
   MALZEMELER
   ========================================================= */
const BASES = [
  { id: 'clear',  nm: 'Şeffaf Tutkal', sub: 'Cam gibi, içi görünür', c: '#d9f4ff', k: 55, d: 2.4, press: .24, pastel: 0,   vol: 1,    stretch: 2.6 },
  { id: 'glossy', nm: 'Beyaz Tutkal',  sub: 'Parlak ve klasik',      c: '#ffffff', k: 68, d: 4.2, press: .24, pastel: .12, vol: 1,    stretch: 2.4 },
  { id: 'fluffy', nm: 'Tıraş Köpüğü',  sub: 'Bulut gibi kabarık',    c: '#fff3f8', k: 34, d: 5.6, press: .34, pastel: .38, vol: 1.12, stretch: 2.0 },
  { id: 'butter', nm: 'Yumuşak Kil',   sub: 'Tereyağı kıvamı',       c: '#fff2c9', k: 92, d: 8.5, press: .3,  pastel: .22, vol: .97,  stretch: 1.5 }
];
const FIRM = [
  { id: 'act',    nm: 'Aktivatör',   sub: 'Sertleştirir', c: '#9be7ff' },
  { id: 'lotion', nm: 'El Kremi',    sub: 'Yumuşatır',    c: '#ffd6ea' }
];
const DYES = [
  { nm: 'Şeker Pembe', c: '#FF4F9A' }, { nm: 'Kiraz', c: '#E8283A' }, { nm: 'Mandalina', c: '#FF8A1F' },
  { nm: 'Limon', c: '#FFD21F' }, { nm: 'Nane', c: '#2FCB6A' }, { nm: 'Turkuaz', c: '#12C2C9' },
  { nm: 'Okyanus', c: '#2F6BFF' }, { nm: 'Lavanta', c: '#9B5CFF' }, { nm: 'Mürekkep', c: '#1E1A2E' },
  { nm: 'Süt Beyazı', c: '#FFFFFF' }
];
const ADDONS = [
  { id: 'gold',   nm: 'Altın Sim',      sub: 'Işıl ışıl',   geo: 'flake',  n: 140, size: [.03, .05],  metal: 1, col: ['#FFD45A', '#F2B300', '#FFE9A0'], fill: 'radial-gradient(circle at 30% 30%,#fff6c8 0 8%,transparent 10%),radial-gradient(circle at 70% 60%,#fff 0 6%,transparent 8%),linear-gradient(135deg,#f2b300,#ffe27a,#d99a00)', off: .004 },
  { id: 'silver', nm: 'Gümüş Sim',      sub: 'Buz gibi',    geo: 'flake',  n: 140, size: [.03, .05],  metal: 1, col: ['#EEF3F8', '#BFC9D6', '#ffffff'], fill: 'radial-gradient(circle at 30% 40%,#fff 0 8%,transparent 10%),linear-gradient(135deg,#a9b4c2,#f4f7fb,#8f9bab)', off: .004 },
  { id: 'holo',   nm: 'Gökkuşağı Sim',  sub: 'Her açıda başka', geo: 'flake', n: 140, size: [.03, .05], metal: 1, col: ['#ff7ad9', '#7af0ff', '#c9ff7a', '#ffe27a', '#b18cff'], fill: 'conic-gradient(#ff7ad9,#ffe27a,#7affc1,#7af0ff,#b18cff,#ff7ad9)', off: .004 },
  { id: 'beads',  nm: 'Köpük Boncuk',   sub: 'Çıtır çıtır', geo: 'bead',   n: 80,  size: [.05, .075], metal: 0, col: ['#ffffff', '#ffd1e6', '#c9f2ff', '#fff1a8', '#d9c9ff'], fill: 'radial-gradient(circle at 25% 35%,#ffd1e6 0 12%,transparent 13%),radial-gradient(circle at 65% 30%,#c9f2ff 0 12%,transparent 13%),radial-gradient(circle at 45% 70%,#fff1a8 0 12%,transparent 13%),radial-gradient(circle at 80% 75%,#fff 0 11%,transparent 12%),#f6eefe', off: -.4 },
  { id: 'sprink', nm: 'Şeker Serpme',   sub: 'Pastane işi', geo: 'capsule', n: 70, size: [.045, .06], metal: 0, col: ['#FF4F9A', '#FFD21F', '#2FCB6A', '#2F6BFF', '#FF8A1F', '#ffffff'], fill: 'linear-gradient(30deg,transparent 40%,#FF4F9A 40% 52%,transparent 52%) 0 0/14px 14px,linear-gradient(-40deg,transparent 40%,#2FCB6A 40% 52%,transparent 52%) 5px 3px/16px 16px,linear-gradient(80deg,transparent 40%,#FFD21F 40% 52%,transparent 52%) 2px 8px/13px 13px,#fff', off: -.25 },
  { id: 'stars',  nm: 'Yıldız Pul',     sub: 'Parlak pul',  geo: 'star',   n: 22,  size: [.075, .1],  metal: 1, col: ['#FFD45A', '#ff9ad0', '#a8f0ff'], fill: 'radial-gradient(circle at 30% 40%,#ffd45a 0 14%,transparent 15%),radial-gradient(circle at 70% 65%,#ff9ad0 0 14%,transparent 15%),#fff7e0', off: .0 },
  { id: 'hearts', nm: 'Kalp Boncuk',    sub: 'Tatlı mı tatlı', geo: 'heart', n: 14, size: [.09, .12],  metal: 0, col: ['#FF4F9A', '#ff86b6', '#ff2d55'], fill: 'radial-gradient(circle at 35% 40%,#ff4f9a 0 15%,transparent 16%),radial-gradient(circle at 68% 62%,#ff86b6 0 15%,transparent 16%),#fff0f6', off: -.15 },
  { id: 'eyes',   nm: 'Sevimli Göz',    sub: 'Slime\'ın canlansın', geo: 'eyes', fill: 'radial-gradient(circle at 34% 48%,#1e1a2e 0 9%,#fff 10% 20%,#1e1a2e 21% 23%,transparent 24%),radial-gradient(circle at 68% 48%,#1e1a2e 0 9%,#fff 10% 20%,#1e1a2e 21% 23%,transparent 24%),#ffe6f1' },
  { id: 'clean',  nm: 'Ayıkla',         sub: 'Süsleri temizle', geo: 'none', fill: 'repeating-linear-gradient(45deg,#fff 0 6px,#f1e6ff 6px 12px)' }
];
const EFFECTS = [
  { id: 'metal', nm: 'Metalik Toz',    sub: 'Krom parlaklık',  fill: 'linear-gradient(135deg,#8d97a6,#f7f9fc 45%,#a3adbb 60%,#e6ebf1)' },
  { id: 'holo',  nm: 'Holografik',     sub: 'Renk değiştirir', fill: 'conic-gradient(from 40deg,#ffb3e6,#b3f0ff,#d6ffb3,#fff0b3,#e0b3ff,#ffb3e6)' },
  { id: 'pearl', nm: 'Sedef',          sub: 'İnci gibi',       fill: 'radial-gradient(circle at 35% 30%,#fff 0 20%,#ffe3f2 45%,#dcd3ff 80%)' },
  { id: 'glow',  nm: 'Karanlıkta Parlar', sub: 'Işığı kapat, gör', fill: 'radial-gradient(circle,#f2ff9c 0 30%,#7dff9e 60%,#2fcb6a)' }
];
const SHAPES = [
  { id: 'drop',   nm: 'Damla',  sx: 1.15, sy: .82, sz: 1.15, F: .45, svg: '<path d="M6 42Q2 14 28 10Q54 14 50 42Z"/>' },
  { id: 'dome',   nm: 'Kubbe',  sx: 1.0,  sy: 1.08, sz: 1.0, F: .6,  svg: '<path d="M12 44Q8 2 28 2Q48 2 44 44Z"/>' },
  { id: 'pillow', nm: 'Yastık', sx: 1.45, sy: .55, sz: 1.45, F: .25, svg: '<path d="M2 44Q2 22 28 22Q54 22 54 44Z"/>' },
  { id: 'star',   nm: 'Yıldız', sx: 1.0,  sy: .7,  sz: 1.0, F: .34, lobeN: 5, lobeA: .5, svg: '<path d="M28 4l6 14 15 1-11 10 4 15-14-8-14 8 4-15L7 19l15-1z"/>' },
  { id: 'cloud',  nm: 'Bulut',  sx: 1.2,  sy: .78, sz: 1.2, F: .4,  lobeN: 7, lobeA: .16, svg: '<path d="M8 44a10 10 0 0 1 2-20a12 12 0 0 1 20-10a11 11 0 0 1 18 8a11 11 0 0 1-2 22z"/>' },
  { id: 'bear',   nm: 'Ayıcık', sx: 1.05, sy: .86, sz: 1.0, F: .45, lumps: [[-.62, .72, .12, .3, .045], [.62, .72, .12, .3, .045]], svg: '<circle cx="15" cy="12" r="8"/><circle cx="41" cy="12" r="8"/><path d="M6 44Q4 14 28 14Q52 14 50 44Z"/>' }
];
const NAMES_A = ['Şeker', 'Bulut', 'Pamuk', 'Galaksi', 'Limon', 'Nane', 'Mercan', 'Lavanta', 'Karpuz', 'Okyanus', 'Kiraz', 'Gökkuşağı', 'Vanilya', 'Tarçın', 'Yakut', 'Zümrüt', 'Lolipop', 'Marshmallow', 'Unicorn', 'Yıldız'];
const NAMES_B = ['Bulutu', 'Pelteği', 'Topu', 'Jölesi', 'Rüyası', 'Damlası', 'Canavarı', 'Hamuru', 'Pofuduğu', 'Lokumu', 'Balonu', 'Patisi'];
const randomName = () => pick(NAMES_A) + ' ' + pick(NAMES_B);

/* =========================================================
   SES (WebAudio ile sentezlenen ASMR sesleri)
   ========================================================= */
const Sfx = {
  ctx: null, master: null, nb: null, on: localStorage.getItem('slime:sound') !== '0', loop: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.on ? .9 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);
    const len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.nb = b;
  },
  ok() { return this.ctx && this.on; },
  setOn(v) { this.on = v; localStorage.setItem('slime:sound', v ? '1' : '0'); if (this.master) this.master.gain.value = v ? .9 : 0; if (!v) this.stretchStop(); },
  noise(t0, dur, type, f, q, gain, f2) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.nb;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(.02, dur * .25));
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t0, Math.random() * 1.6, dur + .05);
  },
  tone(t0, dur, f1, f2, gain, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + .02);
  },
  crackle(n, spread, lo, hi, g) {
    const t = this.ctx.currentTime;
    for (let i = 0; i < n; i++) this.noise(t + Math.random() * spread, .008 + Math.random() * .014, 'bandpass', lo + Math.random() * (hi - lo), 5, g * (.35 + Math.random() * .65));
  },
  profile() {
    const b = S.base;
    return b === 'clear' ? { p: 1.15, wet: 1.3, len: 1 } : b === 'glossy' ? { p: 1, wet: 1, len: 1 } : b === 'fluffy' ? { p: .7, wet: .35, len: 1.5 } : { p: .8, wet: .2, len: 1.2 };
  },
  squish(int = 1) {
    if (!this.ok()) return; const t = this.ctx.currentTime, P = this.profile();
    this.noise(t, .24 * P.len, 'bandpass', 950 * P.p, 1.2, .32 * int, 230 * P.p);
    this.noise(t + .03, .16 * P.len, 'lowpass', 500 * P.p, .7, .18 * int, 120);
    this.crackle(Math.round(7 * P.wet * int), .28, 1400, 4800, .1 * int);
    if (S.items.beads) this.crackle(10, .3, 700, 1900, .16);
  },
  pop(int = 1) {
    if (!this.ok()) return; const t = this.ctx.currentTime, P = this.profile();
    this.tone(t, .09, 560 * P.p, 130 * P.p, .26 * int);
    this.noise(t, .05, 'highpass', 2400, .7, .07 * int);
    this.crackle(Math.round(4 * P.wet), .12, 1800, 5000, .07);
  },
  plip() { if (!this.ok()) return; const t = this.ctx.currentTime; this.tone(t, .14, 620, 1500, .22); this.tone(t + .02, .1, 1300, 2600, .05); this.noise(t, .1, 'bandpass', 1200, 2, .05, 500); },
  snap() { if (!this.ok()) return; const t = this.ctx.currentTime; this.tone(t, .13, 320, 55, .45); this.noise(t, .14, 'lowpass', 2200, .8, .35, 300); this.crackle(10, .18, 2000, 5500, .12); },
  shake(n = 14) { if (!this.ok()) return; this.crackle(n, .55, 3200, 7500, .08); },
  thud() { if (!this.ok()) return; const t = this.ctx.currentTime; this.tone(t, .18, 160, 60, .35); this.noise(t, .12, 'lowpass', 700, .7, .2, 150); },
  ding() { if (!this.ok()) return; const t = this.ctx.currentTime; [1046, 1318, 1568].forEach((f, i) => this.tone(t + i * .07, .35, f, f * .995, .09)); },
  stretchStart() {
    if (!this.ok() || this.loop) return; const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 1.6;
    const g = c.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
    this.loop = { s, f, g };
  },
  stretchUpdate(amount, speed) {
    if (!this.loop) return; const t = this.ctx.currentTime, P = this.profile();
    this.loop.f.frequency.setTargetAtTime((260 + amount * 520) * P.p, t, .05);
    this.loop.g.gain.setTargetAtTime(Math.min(.22, .03 + speed * .0035 + amount * .03), t, .06);
    if (Math.random() < Math.min(.6, speed * .01) * P.wet) this.crackle(1 + (Math.random() * 3 | 0), .05, 1500, 5000, .09);
    if (S.items.beads && Math.random() < speed * .006) this.crackle(2, .05, 700, 1800, .14);
  },
  stretchStop() {
    if (!this.loop) return; const l = this.loop; this.loop = null; const t = this.ctx.currentTime;
    l.g.gain.setTargetAtTime(0, t, .05); l.s.stop(t + .3);
  }
};

/* =========================================================
   DURUM
   ========================================================= */
const S = {
  name: randomName(), base: 'glossy', act: 0, shape: 'drop',
  color: new THREE.Color('#ffffff'), dyes: 0,
  mix: null,           // { to: Color, dye: Color, k, hit: Vector3, seed }
  eff: { metal: false, holo: false, pearl: false, glow: false },
  items: {},           // tür -> eklenme sayısı
  eyes: false
};
const baseDef = () => BASES.find(b => b.id === S.base);
const shapeDef = id => SHAPES.find(s => s.id === (id || S.shape));

/* =========================================================
   SAHNE
   ========================================================= */
const canvas = $('stage');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
} catch (e) { $('nogl').hidden = false; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .75;

const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffc6dd, .7);
const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(3, 6, 4);
const rim = new THREE.PointLight(0xff8fc6, 18, 12); rim.position.set(-3, 2.5, -3);
const fill = new THREE.PointLight(0x9fe8ff, 8, 12); fill.position.set(3.5, 1.2, -2);
scene.add(hemi, key, rim, fill);

/* --- kesme matı --- */
function matTexture() {
  const W = 1024, H = 680, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = 70;
  g.fillStyle = '#2F8F6F'; g.beginPath(); g.roundRect(0, 0, W, H, r); g.fill();
  g.save(); g.clip();
  for (let x = 0, i = 0; x <= W; x += 32, i++) { g.strokeStyle = i % 5 === 0 ? 'rgba(255,255,255,.32)' : 'rgba(255,255,255,.13)'; g.lineWidth = i % 5 === 0 ? 3 : 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0, i = 0; y <= H; y += 32, i++) { g.strokeStyle = i % 5 === 0 ? 'rgba(255,255,255,.32)' : 'rgba(255,255,255,.13)'; g.lineWidth = i % 5 === 0 ? 3 : 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,230,120,.35)'; g.lineWidth = 3; g.setLineDash([14, 10]);
  g.beginPath(); g.moveTo(0, H); g.lineTo(H, 0); g.stroke();
  g.beginPath(); g.moveTo(W - H, H); g.lineTo(W, 0); g.stroke();
  g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 20px Nunito, sans-serif';
  for (let x = 160, n = 5; x < W - 40; x += 160, n += 5) g.fillText(n, x + 5, 28);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const mat = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.8), new THREE.MeshStandardMaterial({ map: matTexture(), alphaTest: .5, roughness: .85 }));
mat.rotation.x = -Math.PI / 2; scene.add(mat);

/* --- yumuşak gölge --- */
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(10,30,25,.55)'); gr.addColorStop(.55, 'rgba(10,30,25,.22)'); gr.addColorStop(1, 'rgba(10,30,25,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = .006; scene.add(shadow);

/* =========================================================
   SLIME GEOMETRİSİ
   ========================================================= */
let geo = new THREE.IcosahedronGeometry(1, 30);
geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
geo = mergeVertices(geo, 1e-4);
const NV = geo.attributes.position.count;
const posAttr = geo.attributes.position; posAttr.setUsage(THREE.DynamicDrawUsage);
const P = posAttr.array;
const U = new Float32Array(NV * 3);
for (let i = 0; i < NV; i++) {
  const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], l = Math.hypot(x, y, z);
  U[i * 3] = x / l; U[i * 3 + 1] = y / l; U[i * 3 + 2] = z / l;
}
geo.setAttribute('aU', new THREE.BufferAttribute(U, 3));
geo.computeVertexNormals();
const N = geo.attributes.normal.array;
geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);

const baseFrom = new Float32Array(NV * 3), baseTo = new Float32Array(NV * 3), BASE = new Float32Array(NV * 3);
let morph = 1, floorFrom = .45, floorTo = .45, floorY = .45;

function buildShape(def, out) {
  const lumps = (def.lumps || []).map(l => { const v = new THREE.Vector3(l[0], l[1], l[2]).normalize(); return [v.x, v.y, v.z, l[3], l[4]]; });
  const F = def.F;
  for (let i = 0; i < NV; i++) {
    const ux = U[i * 3], uy = U[i * 3 + 1], uz = U[i * 3 + 2];
    const ring = Math.sqrt(Math.max(0, 1 - uy * uy));
    let r = 1;
    if (def.lobeA) {
      const phi = Math.atan2(uz, ux) + Math.PI / 2;
      const w = .5 + .5 * Math.cos(def.lobeN * phi);
      r += def.lobeA * (Math.pow(w, def.id === 'star' ? 2.2 : 1) - .35) * Math.pow(ring, 1.5);
    }
    for (const l of lumps) { const d = ux * l[0] + uy * l[1] + uz * l[2]; r += l[3] * Math.exp((d - 1) / l[4]); }
    let x = ux * r * def.sx, y = uy * r * def.sy, z = uz * r * def.sz;
    if (y < -F) { const t = -F - y; y = -F - t * .1; const sp = 1 + t * .6; x *= sp; z *= sp; }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
}
function setShape(id, instant) {
  const def = shapeDef(id); S.shape = id;
  baseFrom.set(BASE); floorFrom = floorY;
  buildShape(def, baseTo); floorTo = def.F;
  if (instant) { BASE.set(baseTo); floorY = floorTo; morph = 1; } else morph = 0;
}

/* --- malzeme + mermer karışım shader'ı --- */
const uni = {
  uSwirlCol: { value: new THREE.Color('#ff4f9a') }, uSwirl: { value: 0 }, uFreq: { value: 1.5 },
  uSeed: { value: new THREE.Vector3() }, uHit: { value: new THREE.Vector3(0, 1, 0) }, uSpread: { value: .6 }, uStripe: { value: 0 }
};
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
const slimeMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff });
slimeMat.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, uni);
  sh.vertexShader = 'attribute vec3 aU;\nvarying vec3 vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU;');
  sh.fragmentShader = 'varying vec3 vU;\nuniform vec3 uSwirlCol;uniform float uSwirl;uniform float uFreq;uniform vec3 uSeed;uniform vec3 uHit;uniform float uSpread;uniform float uStripe;\n' + NOISE_GLSL + '\n' +
    sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    if (uSwirl > .001) {
      vec3 q = vU * uFreq + uSeed;
      float n = slNoise(q) + .5 * slNoise(q * 2.1 + 3.7);
      float st = sin(dot(vU, vec3(.7, 1.3, .4)) * uFreq * 1.7 + n * 3.4);
      float stripes = smoothstep(.05, .4, st);
      float blob = 1. - smoothstep(uSpread - .45, uSpread, distance(vU, uHit) + n * .18);
      float mask = blob * mix(1., stripes, uStripe) * uSwirl;
      diffuseColor.rgb = mix(diffuseColor.rgb, uSwirlCol, mask);
    }`);
};

const slime = new THREE.Mesh(geo, slimeMat);
const holder = new THREE.Group(); holder.add(slime); scene.add(holder);

/* --- fizik durumu --- */
const dents = [];   // bastırma çukurları
const pulls = [];   // çekme / uzatma
let sq = 0, sqV = 0, sqT = 0;   // ezilme
let maxLocalY = 1;
const firm = () => clamp(1 + .2 * S.act, .45, 2.2);

/* =========================================================
   SÜSLER (instanced)
   ========================================================= */
function starShape(R, r, n) {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r : R; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  return s;
}
function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -.9); s.bezierCurveTo(-.3, -.55, -1, -.25, -1, .25); s.bezierCurveTo(-1, .75, -.4, .95, 0, .55);
  s.bezierCurveTo(.4, .95, 1, .75, 1, .25); s.bezierCurveTo(1, -.25, .3, -.55, 0, -.9); return s;
}
function addonGeo(kind) {
  let g;
  if (kind === 'flake') { g = new THREE.CircleGeometry(1, 6); g.rotateX(-Math.PI / 2); }
  else if (kind === 'bead') g = new THREE.SphereGeometry(1, 14, 10);
  else if (kind === 'capsule') { g = new THREE.CapsuleGeometry(.32, 1.7, 4, 8); g.rotateZ(Math.PI / 2); }
  else if (kind === 'star') { g = new THREE.ExtrudeGeometry(starShape(1, .45, 5), { depth: .28, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); g.center(); g.rotateX(-Math.PI / 2); }
  else if (kind === 'heart') { g = new THREE.ExtrudeGeometry(heartShape(), { depth: .35, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 3 }); g.center(); g.rotateX(-Math.PI / 2); }
  return g;
}
const MAX_PER = 3;
const groups = {};
ADDONS.filter(a => !['eyes', 'clean'].includes(a.geo)).forEach(a => {
  const m = new THREE.MeshStandardMaterial({
    color: 0xffffff, metalness: a.metal ? .7 : 0, roughness: a.metal ? .3 : (a.geo === 'bead' ? .55 : .35),
    side: a.geo === 'flake' ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: a.metal ? 1.6 : 1
  });
  const cap = (a.n || 20) * MAX_PER;
  const im = new THREE.InstancedMesh(addonGeo(a.geo), m, cap);
  im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.setColorAt(0, new THREE.Color());
  slime.add(im);
  groups[a.id] = { def: a, im, list: [] };
});
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), tmpS = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Zv = new THREE.Vector3(0, 0, 1);
function randomVertex() {
  for (let t = 0; t < 30; t++) { const i = (Math.random() * NV) | 0; if (U[i * 3 + 1] > -.35 || Math.random() < .15) return i; }
  return (Math.random() * NV) | 0;
}
function itemDepth() { return S.base === 'clear' ? rand(.2, .93) : 1; }
function addItems(id, silentCount) {
  const g = groups[id]; if (!g) return;
  const a = g.def, n = silentCount || a.n;
  for (let i = 0; i < n && g.list.length < g.im.instanceMatrix.count; i++) {
    const it = { vi: randomVertex(), depth: itemDepth(), s: rand(a.size[0], a.size[1]), spin: Math.random() * Math.PI * 2, tilt: rand(-.5, .5), born: performance.now() + Math.random() * 350 };
    g.im.setColorAt(g.list.length, new THREE.Color(pick(a.col)));
    g.list.push(it);
  }
  g.im.count = g.list.length; g.im.instanceColor.needsUpdate = true;
}
function clearItems() {
  for (const k in groups) { groups[k].list.length = 0; groups[k].im.count = 0; }
  S.items = {}; setEyes(false);
}
function refreshDepths() { for (const k in groups) groups[k].list.forEach(it => it.depth = itemDepth()); }

/* --- gözler --- */
const eyeWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: 1 });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1e1a2e, roughness: .3 });
const eyes = [-1, 1].map(sx => {
  const grp = new THREE.Group();
  const w = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), eyeWhiteMat); w.scale.set(1, 1, .42);
  const p = new THREE.Mesh(new THREE.SphereGeometry(.5, 18, 12), pupilMat); p.scale.set(1, 1, .5); p.position.z = .38;
  const gl = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(.2, .25, .5);
  grp.add(w, p, gl); grp.visible = false; slime.add(grp);
  const dir = new THREE.Vector3(.33 * sx, .2, .92).normalize();
  let best = 0, bd = -2; for (let i = 0; i < NV; i++) { const d = U[i * 3] * dir.x + U[i * 3 + 1] * dir.y + U[i * 3 + 2] * dir.z; if (d > bd) { bd = d; best = i; } }
  return { grp, p, gl, vi: best, ox: 0, oy: -.15, vx: 0, vy: 0, last: null };
});
function setEyes(v) { S.eyes = v; eyes.forEach(e => e.grp.visible = v); }

/* --- düşen damlalar --- */
const fallers = [];
const dropGeo = new THREE.SphereGeometry(.13, 18, 14);
function spawnDrop(color, onLand) {
  const m = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color, roughness: .05, clearcoat: 1, transmission: color === '#FFFFFF' ? 0 : .2 }));
  m.scale.set(1, 1.35, 1);
  const x = rand(-.35, .35), z = rand(-.2, .35);
  m.position.set(x, 3.4, z); scene.add(m);
  fallers.push({ m, v: 0, onLand });
}
function spawnSprinkle(id, onLand) {
  const g = groups[id]; const geoF = g.im.geometry, a = g.def;
  const grp = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(geoF, new THREE.MeshStandardMaterial({ color: pick(a.col), metalness: a.metal ? 1 : 0, roughness: .25, side: THREE.DoubleSide }));
    const s = rand(a.size[0], a.size[1]); m.scale.setScalar(s);
    m.position.set(rand(-.5, .5), rand(0, 1.2), rand(-.4, .4)); m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    grp.add(m);
  }
  grp.position.set(0, 3.2, 0); scene.add(grp);
  fallers.push({ m: grp, v: 0, onLand, spin: true });
}

/* =========================================================
   MALZEME AYARLARI
   ========================================================= */
const white = new THREE.Color('#ffffff');
const displayCol = new THREE.Color();
function currentColor(out) {
  out.copy(S.color);
  if (S.mix) out.lerp(S.mix.to, easeK(S.mix.k));
  return out;
}
const easeK = k => k * k * (3 - 2 * k);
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
  m.needsUpdate = true;
  updateColors();
}
function updateColors() {
  const b = baseDef(), m = slimeMat;
  currentColor(displayCol);
  const shown = displayCol.clone().lerp(white, b.pastel);
  if (b.id === 'clear') {
    m.color.copy(shown).lerp(white, .15);
    m.attenuationColor.copy(shown); m.attenuationDistance = S.dyes ? .7 : Infinity;
  } else m.color.copy(shown);
  if (S.eff.glow) { m.emissive.copy(shown).lerp(new THREE.Color('#d8ff8a'), S.dyes ? .25 : .8); m.emissiveIntensity = dark ? .75 : .2; }
  if (S.mix) {
    uni.uSwirlCol.value.copy(S.mix.dye).lerp(white, b.pastel * .6);
    const k = S.mix.k;
    uni.uSwirl.value = 1 - easeK(k);
    uni.uSpread.value = S.mix.spread;
    uni.uStripe.value = clamp(k * 3, 0, 1);
    uni.uFreq.value = 1.4 + k * 4.5;
  } else uni.uSwirl.value = 0;
}

/* =========================================================
   ETKİLEŞİMLER: malzeme ekleme
   ========================================================= */
let dirty = false;
const markDirty = () => { dirty = true; };
function impactDent(dir, amt = .18, w = .12) {
  if (dents.length > 10) dents.shift();
  dents.push({ c: dir.clone().normalize(), a: 0, v: amt * 9, w, held: false });
}
function finalizeMix() {
  if (!S.mix) return;
  currentColor(S.color); S.mix = null;
}
function addDye(d) {
  spawnDrop(d.c, dirLocal => {
    Sfx.plip(); impactDent(dirLocal, .1, .05);
    if (S.mix) { currentColor(S.color); }
    const dye = new THREE.Color(d.c);
    let to;
    if (d.c === '#FFFFFF') to = S.color.clone().lerp(white, .45);
    else if (S.dyes === 0) to = dye.clone().lerp(white, .18);
    else to = S.color.clone().lerp(dye, .55);
    S.mix = { to, dye, k: 0, spread: .6, hit: dirLocal.clone() };
    uni.uHit.value.copy(dirLocal); uni.uSeed.value.set(rand(0, 50), rand(0, 50), rand(0, 50));
    S.dyes++;
    $('mixBox').hidden = false; updateMixMeter();
    updateColors(); markDirty();
    hintOnce('mix', 'Rengi karıştırmak için slime\'ı yoğur 👐');
  });
}
function knead(x) {
  if (!S.mix) return;
  const slow = S.base === 'butter' ? 1.5 : S.base === 'fluffy' ? 1.2 : 1;
  S.mix.k = Math.min(1, S.mix.k + x / slow);
  S.mix.spread = Math.min(2.6, S.mix.spread + x * 3.2);
  if (S.mix.k >= 1) {
    finalizeMix(); toast('Renkler tamamen karıştı ✨'); Sfx.ding();
    setTimeout(() => { if (!S.mix) $('mixBox').hidden = true; }, 900);
  }
  updateMixMeter(); updateColors(); markDirty();
}
function updateMixMeter() {
  const k = S.mix ? S.mix.k : 1;
  $('mMix').style.width = (k * 100).toFixed(0) + '%';
  $('mMixT').textContent = k < .02 ? 'Mermer gibi' : k >= 1 ? 'Karıştı!' : '%' + Math.round(k * 100);
}
function addAddon(a) {
  if (a.id === 'clean') {
    if (!Object.keys(S.items).length && !S.eyes) { toast('Ayıklanacak süs yok'); return; }
    clearItems(); Sfx.squish(.8); toast('Süsler ayıklandı'); renderShelf(); markDirty(); return;
  }
  if (a.id === 'eyes') { setEyes(!S.eyes); Sfx.pop(1); toast(S.eyes ? 'Merhaba! 👀' : 'Gözler kapandı'); renderShelf(); markDirty(); return; }
  const cur = S.items[a.id] || 0;
  if (cur >= MAX_PER) { toast('Bundan yeterince var, başka bir süs dene'); return; }
  S.items[a.id] = cur + 1;
  Sfx.shake(a.geo === 'flake' ? 18 : 10);
  spawnSprinkle(a.id, dirLocal => {
    addItems(a.id); impactDent(dirLocal, .06, .2);
    if (a.geo === 'bead') Sfx.crackle(14, .4, 700, 1900, .14); else Sfx.shake(8);
    hintOnce('knead', 'Bas, çek, yoğur. Süsler slime\'ın içinde kalır');
  });
  renderShelf(); markDirty();
}
function setBase(id) {
  if (S.base === id) return;
  S.base = id; applyMaterial(); refreshDepths(); Sfx.squish(1); impactDent(new THREE.Vector3(0, 1, 0), .2, .4); sqV += 1.5;
  renderShelf(); markDirty(); updateFirm();
}
function changeFirm(id) {
  const before = S.act;
  S.act = clamp(S.act + (id === 'act' ? 1 : -1), -3, 4);
  if (S.act === before) { toast(id === 'act' ? 'Daha fazla aktivatör onu taş yapar!' : 'Daha yumuşak olursa akıp gider!'); return; }
  spawnDrop(id === 'act' ? '#9be7ff' : '#ffe1ef', dir => { Sfx.plip(); impactDent(dir, .12, .08); sqV += .8; });
  updateFirm(); markDirty();
}
function updateFirm() {
  const f = (S.act + 3) / 7;
  $('mFirm').style.width = (15 + f * 85).toFixed(0) + '%';
  $('mFirmT').textContent = S.act <= -2 ? 'Yapış yapış' : S.act <= 0 ? 'Yumuşacık' : S.act <= 2 ? 'Tam kıvamında' : 'Lastik gibi';
}
function toggleEffect(id) {
  S.eff[id] = !S.eff[id]; applyMaterial(); Sfx.shake(10); impactDent(new THREE.Vector3(0, 1, 0), .1, .3);
  if (id === 'glow' && S.eff.glow && !dark) toast('Parladığını görmek için 💡 ışığı kapat');
  renderShelf(); markDirty();
}
function chooseShape(id) {
  if (S.shape === id) return;
  setShape(id); Sfx.squish(1.1); sqV -= 2.2; renderShelf(); markDirty();
}

/* =========================================================
   ARAYÜZ: raf + sekmeler
   ========================================================= */
const TABS = [
  { id: 'base', nm: '🧴 Baz' }, { id: 'dye', nm: '🎨 Renk' }, { id: 'add', nm: '✨ Süsle' },
  { id: 'fx', nm: '🌈 Efekt' }, { id: 'shape', nm: '🧸 Şekil' }
];
let tab = 'base';
function renderTabs() {
  $('tabs').innerHTML = TABS.map(t => `<button class="tab" role="tab" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.nm}</button>`).join('');
}
function card(attrs, vis, nm, sub, extra = '') {
  return `<button class="prod${attrs.on ? ' on' : ''}" role="listitem" data-k="${attrs.k}" data-v="${attrs.v}">${extra}<div class="vis">${vis}</div><span class="nm">${nm}</span>${sub ? `<span class="sub">${sub}</span>` : ''}</button>`;
}
function renderShelf() {
  let h = '';
  if (tab === 'base') {
    h += BASES.map(b => card({ k: 'base', v: b.id, on: S.base === b.id }, `<div class="bottle" style="--c:${b.c}"></div>`, b.nm, b.sub)).join('');
    h += FIRM.map(f => card({ k: 'firm', v: f.id }, `<div class="dropper" style="--c:${f.c}"></div>`, f.nm, f.sub)).join('');
  } else if (tab === 'dye') {
    h += DYES.map((d, i) => card({ k: 'dye', v: i }, `<div class="dropper" style="--c:${d.c}"></div>`, d.nm, 'Gıda boyası')).join('');
  } else if (tab === 'add') {
    h += ADDONS.map(a => {
      const n = a.id === 'eyes' ? (S.eyes ? '✓' : '') : (S.items[a.id] || '');
      return card({ k: 'add', v: a.id, on: a.id === 'eyes' && S.eyes }, a.geo === 'none' ? `<div class="swatch" style="--fill:${a.fill}"></div>` : `<div class="jar" style="--fill:${a.fill.replace(/"/g, "'")}"><i></i></div>`, a.nm, a.sub, n ? `<span class="cnt">${n}</span>` : '');
    }).join('');
  } else if (tab === 'fx') {
    h += EFFECTS.map(e => card({ k: 'fx', v: e.id, on: S.eff[e.id] }, `<div class="swatch" style="--fill:${e.fill}"></div>`, e.nm, e.sub)).join('');
  } else if (tab === 'shape') {
    h += SHAPES.map(s => card({ k: 'shape', v: s.id, on: S.shape === s.id }, `<div class="shape"><svg viewBox="0 0 56 48" fill="#FF9CC8" stroke="#2B1B3D" stroke-width="2.5" stroke-linejoin="round">${s.svg}</svg></div>`, s.nm, '')).join('');
  }
  $('shelf').innerHTML = h;
}
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  tab = b.dataset.tab; renderTabs(); renderShelf(); $('shelf').scrollLeft = 0; Sfx.init();
});
$('shelf').addEventListener('click', e => {
  const b = e.target.closest('.prod'); if (!b) return;
  Sfx.init();
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  const k = b.dataset.k, v = b.dataset.v;
  if (k === 'base') setBase(v);
  else if (k === 'firm') changeFirm(v);
  else if (k === 'dye') addDye(DYES[+v]);
  else if (k === 'add') addAddon(ADDONS.find(a => a.id === v));
  else if (k === 'fx') toggleEffect(v);
  else if (k === 'shape') chooseShape(v);
});

/* --- toast + ipuçları --- */
let toastT;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
const seenHints = JSON.parse(localStorage.getItem('slime:hints') || '{}');
function hintOnce(id, msg) {
  if (seenHints[id]) return; seenHints[id] = 1; localStorage.setItem('slime:hints', JSON.stringify(seenHints));
  setTimeout(() => toast(msg), 400);
}

/* --- isim --- */
const nameInput = $('sName');
nameInput.addEventListener('input', () => { S.name = nameInput.value.trim() || 'İsimsiz Slime'; markDirty(); });
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') nameInput.blur(); });
$('bDice').addEventListener('click', () => { S.name = randomName(); nameInput.value = S.name; Sfx.init(); Sfx.pop(.6); markDirty(); });

/* --- ses + ışık --- */
let dark = false;
function syncSoundBtn() { const b = $('bSound'); b.textContent = Sfx.on ? '🔊' : '🔇'; b.setAttribute('aria-label', Sfx.on ? 'Sesi kapat' : 'Sesi aç'); }
$('bSound').addEventListener('click', () => { Sfx.init(); Sfx.setOn(!Sfx.on); syncSoundBtn(); if (Sfx.on) Sfx.pop(.7); });
$('bLight').addEventListener('click', () => {
  dark = !dark; document.body.classList.toggle('dark', dark);
  $('bLight').textContent = dark ? '🌙' : '💡'; $('bLight').setAttribute('aria-label', dark ? 'Işıkları aç' : 'Işıkları kapat');
  hemi.intensity = dark ? .08 : .7; key.intensity = dark ? .25 : 1.9; rim.intensity = dark ? 4 : 18; fill.intensity = dark ? 2 : 8;
  scene.environmentIntensity = dark ? .12 : .75; mat.material.color.set(dark ? '#4a5a70' : '#ffffff');
  updateColors(); Sfx.init(); Sfx.thud();
  if (dark && !S.eff.glow) toast('Efekt › Karanlıkta Parlar ekle, büyüyü gör');
});

/* =========================================================
   DOKUNMA: bas, çek, ez, döndür
   ========================================================= */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ptrs = new Map();
let mode = null, act = null, rotV = 0, pinch = null;
const dragPlane = new THREE.Plane(), hitW = new THREE.Vector3(), tmpW = new THREE.Vector3(), tmpL = new THREE.Vector3(), hitL = new THREE.Vector3();
function setNdc(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); }
function hitSlime(e) { setNdc(e); ray.setFromCamera(ndc, camera); const h = ray.intersectObject(slime, false); return h[0] || null; }
function localDir(worldPt) { tmpL.copy(worldPt); slime.worldToLocal(tmpL); return tmpL.clone().normalize(); }

canvas.addEventListener('pointerdown', e => {
  Sfx.init(); canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  $('hint').classList.add('gone');
  if (ptrs.size === 2) {
    endAct(true);
    const [a, b] = [...ptrs.values()]; pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) }; mode = 'pinch'; Sfx.squish(.8); return;
  }
  if (ptrs.size > 2) return;
  const h = hitSlime(e);
  if (h) {
    mode = 'press'; canvas.classList.add('grabbing');
    hitW.copy(h.point); hitL.copy(h.point); slime.worldToLocal(hitL);
    const c = hitL.clone().normalize();
    const b = baseDef();
    const dent = { c, a: 0, v: 0, w: S.base === 'fluffy' ? .09 : .06, held: true, target: b.press };
    if (dents.length > 10) dents.shift(); dents.push(dent);
    act = { dent, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), pull: null };
    Sfx.squish(.9); if (navigator.vibrate) navigator.vibrate(8);
  } else { mode = 'rotate'; act = { lx: e.clientX, ly: e.clientY }; rotV = 0; }
});
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mode === 'pinch' && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    sqT = clamp((pinch.d0 - d) / pinch.d0 * 1.1, -.35, .5); knead(Math.abs(d - (pinch.last || d)) * .0006); pinch.last = d;
    if (Math.random() < .08) Sfx.crackle(2, .05, 1500, 4500, .07);
    return;
  }
  if (!act) return;
  const dx = e.clientX - act.lx, dy = e.clientY - act.ly, speed = Math.hypot(dx, dy);
  act.lx = e.clientX; act.ly = e.clientY;
  if (mode === 'rotate') { holder.rotation.y += dx * .009; rotV = dx * .009; return; }
  if (mode === 'press' && Math.hypot(e.clientX - act.x, e.clientY - act.y) > 9) {
    mode = 'pull';
    act.dent.held = false; act.dent.target = 0;
    camera.getWorldDirection(tmpN); dragPlane.setFromNormalAndCoplanarPoint(tmpN.negate(), hitW);
    const p = { c: act.dent.c.clone(), w: S.base === 'butter' ? .16 : .24, V: new THREE.Vector3(), vel: new THREE.Vector3(), T: new THREE.Vector3(), held: true };
    if (pulls.length > 4) pulls.shift(); pulls.push(p); act.pull = p;
    Sfx.stretchStart();
  }
  if (mode === 'pull') {
    setNdc(e); ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(dragPlane, tmpW)) {
      tmpL.copy(tmpW); slime.worldToLocal(tmpL); tmpL.sub(hitL);
      const L = tmpL.length(), lim = baseDef().stretch / Math.sqrt(firm());
      act.pull.T.copy(tmpL);
      Sfx.stretchUpdate(L, speed);
      knead(speed * .0011);
      if (L > lim) {   // koptu!
        act.pull.held = false; act.pull.T.set(0, 0, 0); act.pull.vel.multiplyScalar(.3);
        Sfx.stretchStop(); Sfx.snap(); sqV += 2.2; if (navigator.vibrate) navigator.vibrate(25);
        impactDent(act.pull.c, -.25, .1);
        hintOnce('snap', 'Fazla çektin, koptu! Daha yavaş çekmeyi dene');
        mode = 'press-dead'; act.pull = null;
      }
    }
  }
});
function endAct(silent) {
  if (!act) { mode = null; return; }
  if (mode === 'press') {
    act.dent.held = false; act.dent.target = 0;
    if (!silent) Sfx.pop(Math.min(1.2, .6 + (performance.now() - act.t) / 900));
  } else if (mode === 'pull' && act.pull) {
    act.pull.held = false; act.pull.T.set(0, 0, 0);
    Sfx.stretchStop(); if (!silent) Sfx.squish(.55); sqV += .6;
  }
  sqT = 0; act = null; mode = null; canvas.classList.remove('grabbing');
}
function onUp(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (mode === 'pinch') { if (ptrs.size < 2) { sqT = 0; Sfx.pop(.8); mode = null; pinch = null; } return; }
  endAct(false);
}
canvas.addEventListener('pointerup', onUp);
canvas.addEventListener('pointercancel', onUp);
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* =========================================================
   KAMERA & BOYUT
   ========================================================= */
function resize() {
  const W = innerWidth, H = innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  const d = Math.max(6.2, 3.7 / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * camera.aspect));
  camera.position.set(0, d * .36, d); camera.lookAt(0, .55, 0);
  const drawerH = document.querySelector('.drawer').offsetHeight, topH = 100;
  camera.setViewOffset(W, H, 0, Math.round((drawerH - topH) / 2), W, H);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* =========================================================
   DÖNGÜ
   ========================================================= */
let last = performance.now(), saveTimer = 0;
function step(dt) {
  const b = baseDef(), f = firm();
  const K = b.k * f, C = b.d * (S.act < -1 ? 1.5 : 1) * Math.sqrt(f);

  if (morph < 1) {
    morph = Math.min(1, morph + dt * 2.2); const e = easeK(morph);
    for (let i = 0; i < BASE.length; i++) BASE[i] = baseFrom[i] + (baseTo[i] - baseFrom[i]) * e;
    floorY = floorFrom + (floorTo - floorFrom) * e;
  }
  // basılı tutma = ezme
  if (mode === 'press' && act) {
    const held = (performance.now() - act.t) / 1000;
    if (held > .25) { sqT = Math.min(.32, (held - .25) * .55); knead(dt * .05); act.dent.target = b.press * (1 + Math.min(1, held)); }
    if (held > .3 && Math.random() < dt * 4) Sfx.crackle(2, .1, 1200, 4000, .06);
  }
  sqV += (K * .9 * (sqT - sq) - C * sqV) * dt; sq += sqV * dt; sq = clamp(sq, -.6, .7);
  for (let i = dents.length - 1; i >= 0; i--) {
    const d = dents[i]; const tgt = d.held ? d.target : 0;
    d.v += ((d.held ? 140 : K * 1.4) * (tgt - d.a) - C * 1.2 * d.v) * dt; d.a += d.v * dt;
    if (!d.held && Math.abs(d.a) < 1e-4 && Math.abs(d.v) < 1e-3) dents.splice(i, 1);
  }
  for (let i = pulls.length - 1; i >= 0; i--) {
    const p = pulls[i];
    const kk = p.held ? 160 : K, cc = p.held ? 22 : C;
    p.vel.x += (kk * (p.T.x - p.V.x) - cc * p.vel.x) * dt; p.vel.y += (kk * (p.T.y - p.V.y) - cc * p.vel.y) * dt; p.vel.z += (kk * (p.T.z - p.V.z) - cc * p.vel.z) * dt;
    p.V.addScaledVector(p.vel, dt);
    if (!p.held && p.V.lengthSq() < 1e-7 && p.vel.lengthSq() < 1e-5) pulls.splice(i, 1);
  }
  rotV *= Math.pow(.04, dt); if (mode !== 'rotate') holder.rotation.y += rotV;
}
function deform(time) {
  const F = floorY, s = sq, breathe = Math.sin(time * 1.6) * .008;
  const sy = 1 - s - breathe, sxz = 1 + s * .55 + breathe * .5;
  const nd = dents.length, np = pulls.length;
  let my = -9;
  for (let i = 0; i < NV; i++) {
    const i3 = i * 3, ux = U[i3], uy = U[i3 + 1], uz = U[i3 + 2];
    let x = BASE[i3], y = BASE[i3 + 1], z = BASE[i3 + 2];
    let inward = 0;
    for (let j = 0; j < nd; j++) {
      const d = dents[j], dd = ux * d.c.x + uy * d.c.y + uz * d.c.z;
      if (dd > 1 - d.w * 6) inward += d.a * Math.exp((dd - 1) / d.w);
    }
    x -= ux * inward; y -= uy * inward; z -= uz * inward;
    for (let j = 0; j < np; j++) {
      const p = pulls[j], dd = ux * p.c.x + uy * p.c.y + uz * p.c.z;
      if (dd > 1 - p.w * 7) {
        const f = Math.exp((dd - 1) / p.w), f2 = f * f;
        x += p.V.x * f2; y += p.V.y * f2; z += p.V.z * f2;
        // uzarken boyun incelsin
        const thin = Math.min(.35, p.V.length() * .12) * f * (1 - f) * 2;
        x -= ux * thin; z -= uz * thin;
      }
    }
    y = -F + (y + F) * sy; x *= sxz; z *= sxz;
    if (y < -F) y = -F + (y + F) * .08;
    P[i3] = x; P[i3 + 1] = y; P[i3 + 2] = z;
    if (y > my) my = y;
  }
  maxLocalY = my;
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
}
function placeItems(now) {
  for (const k in groups) {
    const g = groups[k]; if (!g.list.length) continue;
    const off = g.def.off;
    for (let j = 0; j < g.list.length; j++) {
      const it = g.list[j], i3 = it.vi * 3;
      tmpN.set(N[i3], N[i3 + 1], N[i3 + 2]);
      if (it.depth < 1) tmpV.set(P[i3] * it.depth, P[i3 + 1] * it.depth, P[i3 + 2] * it.depth);
      else { const o = Math.abs(off) < .01 ? off : off * it.s; tmpV.set(P[i3] + tmpN.x * o, P[i3 + 1] + tmpN.y * o, P[i3 + 2] + tmpN.z * o); }
      tmpQ.setFromUnitVectors(Y, tmpN);
      tmpQ2.setFromAxisAngle(Y, it.spin); tmpQ.multiply(tmpQ2);
      tmpQ2.setFromAxisAngle(Zv, it.tilt * .5); tmpQ.multiply(tmpQ2);
      const grow = clamp((now - it.born) / 260, 0, 1);
      tmpS.setScalar(it.s * (grow < 1 ? easeK(grow) * 1.15 : 1));
      tmpM.compose(tmpV, tmpQ, tmpS); g.im.setMatrixAt(j, tmpM);
    }
    g.im.instanceMatrix.needsUpdate = true;
  }
  if (S.eyes) for (const e of eyes) {
    const i3 = e.vi * 3;
    tmpN.set(N[i3], N[i3 + 1], N[i3 + 2]);
    tmpV.set(P[i3], P[i3 + 1], P[i3 + 2]);
    if (e.last) {   // göz bebeği sallanması
      e.vx -= (tmpV.x - e.last.x) * 30; e.vy -= (tmpV.y - e.last.y) * 30;
      e.last.copy(tmpV);
    } else e.last = tmpV.clone();
    e.vx += (-60 * e.ox - 3 * e.vx) / 60; e.vy += (-60 * (e.oy + .15) - 3 * e.vy) / 60;
    e.ox += e.vx / 60; e.oy += e.vy / 60;
    const r = Math.hypot(e.ox, e.oy); if (r > .42) { e.ox *= .42 / r; e.oy *= .42 / r; }
    e.grp.position.copy(tmpV).addScaledVector(tmpN, .02);
    e.grp.quaternion.setFromUnitVectors(Zv, tmpN);
    e.grp.scale.setScalar(.15);
    e.p.position.set(e.ox, e.oy, .38); e.gl.position.set(e.ox + .2, e.oy + .25, .5);
  }
}
function updateFallers(dt) {
  const topY = slime.position.y + maxLocalY * slime.scale.y;
  for (let i = fallers.length - 1; i >= 0; i--) {
    const f = fallers[i]; f.v += 14 * dt; f.m.position.y -= f.v * dt;
    if (f.spin) f.m.children.forEach(c => { c.rotation.x += dt * 5; c.rotation.z += dt * 3; });
    if (f.m.position.y <= topY - .05) {
      scene.remove(f.m); fallers.splice(i, 1);
      tmpW.set(f.m.position.x, topY, f.m.position.z);
      f.onLand(localDir(tmpW));
      if (f.m.material) f.m.material.dispose(); else f.m.children.forEach(c => c.material.dispose());
    }
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  const sub = 3; for (let i = 0; i < sub; i++) step(dt / sub);
  const vol = baseDef().vol;
  slime.scale.lerp(tmpS.setScalar(vol), .1);
  deform(now / 1000);
  slime.position.y = floorY * slime.scale.y + .005;
  placeItems(now);
  updateFallers(dt);
  const foot = 2.6 * shapeDef().sx * slime.scale.x * (1 + sq * .5);
  shadow.scale.set(foot, foot * .85, 1);
  if (S.mix && S.mix.spread < .9) { S.mix.spread += dt * .02; uni.uSpread.value = S.mix.spread; }
  renderer.render(scene, camera);
  if (dirty && (saveTimer += dt) > 1) { dirty = false; saveTimer = 0; saveCurrent(); }
}

/* =========================================================
   KAYDET / YÜKLE / KAVANOZ
   ========================================================= */
function recipe() {
  return {
    name: S.name, base: S.base, act: S.act, shape: S.shape, color: '#' + S.color.getHexString(), dyes: S.dyes,
    mix: S.mix ? { to: '#' + S.mix.to.getHexString(), dye: '#' + S.mix.dye.getHexString(), k: S.mix.k, spread: S.mix.spread, hit: S.mix.hit.toArray(), seed: uni.uSeed.value.toArray() } : null,
    eff: { ...S.eff }, items: { ...S.items }, eyes: S.eyes
  };
}
function applyRecipe(r, silent) {
  S.name = r.name || randomName(); nameInput.value = S.name;
  S.base = BASES.some(b => b.id === r.base) ? r.base : 'glossy';
  S.act = r.act || 0; S.color.set(r.color || '#ffffff'); S.dyes = r.dyes || 0;
  S.eff = Object.assign({ metal: false, holo: false, pearl: false, glow: false }, r.eff || {});
  if (r.mix) {
    S.mix = { to: new THREE.Color(r.mix.to), dye: new THREE.Color(r.mix.dye), k: r.mix.k, spread: r.mix.spread, hit: new THREE.Vector3().fromArray(r.mix.hit) };
    uni.uHit.value.copy(S.mix.hit); uni.uSeed.value.fromArray(r.mix.seed);
  } else S.mix = null;
  $('mixBox').hidden = !S.mix; updateMixMeter();
  clearItems();
  for (const k in (r.items || {})) if (groups[k]) { S.items[k] = r.items[k]; for (let i = 0; i < r.items[k]; i++) addItems(k); }
  setEyes(!!r.eyes);
  setShape(SHAPES.some(s => s.id === r.shape) ? r.shape : 'drop', silent);
  applyMaterial(); updateFirm(); renderShelf();
  if (!silent) { sqV -= 2; Sfx.squish(1); }
}
function saveCurrent() { try { localStorage.setItem('slime:cur', JSON.stringify(recipe())); } catch (e) { } }
function loadJar() { try { return JSON.parse(localStorage.getItem('slime:jar') || '[]'); } catch (e) { return []; } }

function slimeShot(size = 720) {
  renderer.render(scene, camera);
  const src = renderer.domElement;
  const v = new THREE.Vector3(0, slime.position.y * .9, 0).applyMatrix4(holder.matrixWorld).project(camera);
  const cx = (v.x + 1) / 2 * src.width, cy = (1 - v.y) / 2 * src.height;
  const side = Math.min(src.width, src.height) * (camera.aspect < 1 ? .95 : .62);
  const c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(src, cx - side / 2, cy - side / 2, side, side, 0, 0, size, size);
  return c;
}
$('bSave').addEventListener('click', () => {
  Sfx.init();
  const shot = slimeShot(260), thumb = document.createElement('canvas'); thumb.width = thumb.height = 260;
  const g = thumb.getContext('2d'); g.fillStyle = dark ? '#1b1438' : '#fbe9f1'; g.fillRect(0, 0, 260, 260); g.drawImage(shot, 0, 0);
  const jar = loadJar();
  jar.unshift({ ...recipe(), img: thumb.toDataURL('image/jpeg', .8), t: Date.now() });
  while (jar.length > 12) jar.pop();
  try { localStorage.setItem('slime:jar', JSON.stringify(jar)); toast('Kavanoza kondu: ' + S.name + ' 🍯'); Sfx.ding(); }
  catch (e) { toast('Kavanoz dolu, eski bir slime\'ı sil'); }
});
function renderJars() {
  const jar = loadJar();
  $('jars').innerHTML = jar.length ? jar.map((r, i) => `<div class="jarc" data-i="${i}"><img src="${r.img}" alt=""><b>${esc(r.name)}</b><button class="del" data-del="${i}" aria-label="${esc(r.name)} sil">✕</button></div>`).join('')
    : '<div class="empty">Kavanozun boş. Bir slime yap ve 💾 Kaydet\'e bas.</div>';
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
$('bGallery').addEventListener('click', () => { renderJars(); $('mGallery').hidden = false; Sfx.init(); });
$('jars').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) { const jar = loadJar(); jar.splice(+del.dataset.del, 1); localStorage.setItem('slime:jar', JSON.stringify(jar)); renderJars(); Sfx.pop(.5); return; }
  const c = e.target.closest('.jarc'); if (!c) return;
  applyRecipe(loadJar()[+c.dataset.i]); $('mGallery').hidden = true; toast(S.name + ' masada!'); markDirty();
});
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; }));

/* --- sürpriz + sıfırla --- */
$('bSurprise').addEventListener('click', () => {
  Sfx.init();
  const r = {
    name: randomName(), base: pick(BASES).id, act: (Math.random() * 3 | 0) - 1, shape: pick(SHAPES).id,
    color: '#ffffff', dyes: 0, eff: {}, items: {}, eyes: Math.random() < .45
  };
  const d1 = new THREE.Color(pick(DYES.slice(0, 8)).c);
  r.color = '#' + d1.clone().lerp(white, .18).getHexString(); r.dyes = 1;
  if (Math.random() < .55) {
    const d2 = new THREE.Color(pick(DYES.slice(0, 8)).c);
    r.mix = { to: '#' + new THREE.Color(r.color).lerp(d2, .55).getHexString(), dye: '#' + d2.getHexString(), k: rand(0, .35), spread: rand(1, 2.2), hit: [0, 1, 0], seed: [rand(0, 50), rand(0, 50), rand(0, 50)] };
    r.dyes = 2;
  }
  const fx = EFFECTS.map(e => e.id); if (Math.random() < .6) r.eff[pick(fx)] = true;
  const adds = ['gold', 'silver', 'holo', 'beads', 'sprink', 'stars', 'hearts'];
  for (let i = 0, n = 1 + (Math.random() * 2 | 0); i < n; i++) { const a = pick(adds); r.items[a] = Math.min(MAX_PER, (r.items[a] || 0) + 1); }
  applyRecipe(r); Sfx.shake(16); markDirty();
});
$('bReset').addEventListener('click', () => {
  Sfx.init();
  applyRecipe({ name: randomName(), base: 'glossy', act: 0, shape: 'drop', color: '#ffffff', dyes: 0, eff: {}, items: {}, eyes: false });
  toast('Temiz bir slime hazır'); markDirty();
});

/* =========================================================
   PAYLAŞIM KARTI
   ========================================================= */
let shareBlob = null;
async function makeCard() {
  await document.fonts.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  if (dark) { bg.addColorStop(0, '#171033'); bg.addColorStop(1, '#0f0b22'); } else { bg.addColorStop(0, '#FFE1EE'); bg.addColorStop(.6, '#FFF4EA'); bg.addColorStop(1, '#FFE6CC'); }
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(43,27,61,.07)';
  for (let y = 20; y < H; y += 36) for (let x = 20; x < W; x += 36) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
  const ink = dark ? '#f3ecff' : '#2B1B3D';
  g.fillStyle = '#FF5FA2'; g.font = '900 30px Nunito'; g.textAlign = 'center';
  g.fillText('BENİM SLIME\'IM', W / 2, 110);
  g.fillStyle = ink; g.font = '800 92px "Baloo 2"';
  let fs = 92; while (g.measureText(S.name).width > W - 140 && fs > 50) { fs -= 4; g.font = `800 ${fs}px "Baloo 2"`; }
  g.fillText(S.name, W / 2, 205);
  // slime görseli: yuvarlak köşeli kutu
  const shot = slimeShot(860), bx = 110, by = 250, bs = 860;
  g.save(); g.beginPath(); g.roundRect(bx, by, bs, bs, 60); g.clip();
  g.fillStyle = dark ? '#221a45' : '#ffffff'; g.fillRect(bx, by, bs, bs);
  g.drawImage(shot, bx, by, bs, bs); g.restore();
  g.lineWidth = 6; g.strokeStyle = ink; g.beginPath(); g.roundRect(bx, by, bs, bs, 60); g.stroke();
  // etiketler
  const tags = [BASES.find(b => b.id === S.base).nm];
  const nItems = Object.values(S.items).reduce((a, b) => a + b, 0);
  if (S.dyes) tags.push(S.dyes + ' damla boya'); if (nItems) tags.push(nItems + ' süs');
  const fxOn = EFFECTS.filter(e => S.eff[e.id]).map(e => e.nm); if (fxOn.length) tags.push(fxOn[0]);
  g.font = '800 30px Nunito'; let tx = 0; const widths = tags.map(t => g.measureText(t).width + 44), total = widths.reduce((a, b) => a + b, 0) + (tags.length - 1) * 14;
  tx = (W - total) / 2;
  tags.forEach((t, i) => {
    g.fillStyle = i === 0 ? '#FF5FA2' : (dark ? '#2b2150' : '#ffffff'); g.beginPath(); g.roundRect(tx, 1140, widths[i], 54, 27); g.fill();
    g.lineWidth = 3; g.strokeStyle = ink; g.stroke();
    g.fillStyle = i === 0 ? '#fff' : ink; g.textAlign = 'left'; g.fillText(t, tx + 22, 1178); tx += widths[i] + 14;
  });
  g.textAlign = 'center'; g.fillStyle = ink; g.font = '800 34px "Baloo 2"';
  g.fillText('Sen de kendi slime\'ını yap 👉 tassamet47.github.io/slime-atolyesi', W / 2, 1262);
  g.fillStyle = dark ? 'rgba(243,236,255,.6)' : 'rgba(43,27,61,.55)'; g.font = '800 24px Nunito';
  g.fillText('Her Gün 1 Proje · Gün 11 · @1hergunproje', W / 2, 1306);
  return c;
}
$('bShare').addEventListener('click', async () => {
  Sfx.init(); Sfx.pop(.6);
  const c = await makeCard();
  shareBlob = await new Promise(r => c.toBlob(r, 'image/png'));
  $('shareImg').src = URL.createObjectURL(shareBlob);
  const text = `Kendi slime'ımı yaptım: ${S.name} 💖 Sen de yap:`;
  $('bShareWa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + SITE_URL);
  $('mShare').hidden = false;
});
$('bShareGo').addEventListener('click', async () => {
  const file = new File([shareBlob], 'slime.png', { type: 'image/png' });
  const text = `Kendi slime'ımı yaptım: ${S.name}! Sen de yap:`;
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, url: SITE_URL });
    else if (navigator.share) await navigator.share({ text, url: SITE_URL, title: 'Slime Atölyesi' });
    else { download(); toast('Kart indirildi, istediğin yerde paylaş'); }
  } catch (e) { }
});
function download() { const a = document.createElement('a'); a.href = URL.createObjectURL(shareBlob); a.download = 'slime-' + S.name.toLowerCase().replace(/\s+/g, '-') + '.png'; a.click(); }
$('bShareDl').addEventListener('click', download);

/* =========================================================
   BAŞLAT
   ========================================================= */
renderTabs(); renderShelf(); syncSoundBtn();
let saved = null; try { saved = JSON.parse(localStorage.getItem('slime:cur') || 'null'); } catch (e) { }
setShape('drop', true);
if (saved) applyRecipe(saved, true); else { nameInput.value = S.name; applyMaterial(); updateFirm(); }
resize();
requestAnimationFrame(t => { last = t; frame(t); });
setTimeout(() => { if (!localStorage.getItem('slime:played')) { localStorage.setItem('slime:played', '1'); } }, 0);
document.addEventListener('visibilitychange', () => { if (document.hidden) Sfx.stretchStop(); });
window.__slime = { S, sq: () => sq, addDye, addAddon: id => addAddon(ADDONS.find(a => a.id === id)), knead, setBase, chooseShape, toggleEffect };
