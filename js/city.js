// Şehir üretici: aynı numara herkeste aynı şehri verir.
import * as T from 'three';
import { B, M, TEMA, YUZ } from './models.js?v=18';
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = n => { n = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); n ^= n >>> 13; n = Math.imul(n, 0xC2B2AE35); return (n ^ n >>> 16) >>> 0; };
const hsl = (h, s, l) => '#' + new T.Color().setHSL(((h % 360) + 360) % 360 / 360, s, l).getHexString();

// ---- renkler
const base = { trunk: '#7a5236', wood: '#a8703f', trim: '#fffaf0', stone: '#b9b4ad', glass: '#a5dcf5', lit: '#ffe9a8', water: '#4cb8e8', acc: '#ff5d5d', acc2: '#3f8ef5', car: ['#ff5d5d', '#3f8ef5', '#ffd23f', '#ffffff', '#4fc98a', '#a35be0'], cloth: ['#ff5d5d', '#3f8ef5', '#ffd23f', '#4fc98a', '#a35be0', '#ff8fc7', '#ffffff'], accs: ['#ff5d5d', '#ffb02e', '#a35be0', '#ff8fc7', '#5cc8ff'], clay: ['#e2a56d', '#d98f5a', '#edc08d'], glassT: ['#6fb7e6', '#86d3e0', '#7f9cf0', '#9adbc2'], dino: ['#7bd155', '#5cc8a8', '#ff9f5c', '#a58bf0'], night: 0, sun: '#fff1d6', sunI: 2.5, amb: 1.75, sky: '#cfeaff', gnd: '#e8d9b8' };
const PAL = {
  kasaba: { zemin: '#8fd06a', zemin2: '#a3db7c', yol: '#e9d3a4', cizgi: '#f7e8c4', kal: '#f4e4c1', dis: '#5fb8e8', yan: '#a9744a', wall: ['#fff3dc', '#ffd9a8', '#ffc2b0', '#cfe8ff', '#ffe58a'], roof: ['#e2533d', '#3f7fd0', '#8a5a3a'], leaf: ['#5bb046', '#74c24f', '#4a9e55'], tema: '#e2533d', sky: '#d4f0ff' },
  ada: { zemin: '#ffe0a0', zemin2: '#8fdc7a', yol: '#f6cd84', cizgi: '#fff0c9', kal: '#ffeec4', dis: '#22c3d6', yan: '#e0b06a', wall: ['#ffffff', '#ffd0c2', '#bff0e6', '#fff0a8'], roof: ['#ff7a5c', '#27b0b0', '#ffb02e'], leaf: ['#36b36a', '#58c95a', '#2aa285'], tema: '#0fa3b8', sky: '#c8f7ff', acc: '#ff7a5c' },
  sehir: { zemin: '#c9ced9', zemin2: '#8fcf7c', yol: '#596073', cizgi: '#ffe9a0', kal: '#e4e7ee', dis: '#7fa8d9', yan: '#4a5064', wall: ['#ffb59a', '#ffdf9e', '#c4d6f5', '#f5f1ea', '#e59a86', '#b8e0cf'], roof: ['#50597a', '#c9583f', '#6f7f9c'], leaf: ['#4fa85a', '#6cbb58', '#3f9468'], tema: '#3f6ff0', sky: '#dbe9ff' },
  col: { zemin: '#f2c983', zemin2: '#eab96c', yol: '#dba75c', cizgi: '#f7dca4', kal: '#f8d99c', dis: '#ff9d6b', yan: '#b9703f', wall: ['#f7dcae', '#efc48a'], roof: ['#c75b39', '#2d8f9c', '#d98a3a'], leaf: ['#4f9d5a', '#6fae4c'], tema: '#d9622b', sky: '#ffe0b8', acc2: '#1f9fb0', sun: '#ffe0a8', sunI: 2.7, amb: 1.6 },
  kar: { zemin: '#d9e9f8', zemin2: '#c7def3', yol: '#a3c3e2', cizgi: '#ffffff', kal: '#eef6fd', dis: '#6fa9d8', yan: '#8fb4d6', wall: ['#d98f5a', '#c9714a', '#e8b98a'], roof: ['#d0453f', '#3b6fb5', '#7a5236'], leaf: ['#2f7f6a', '#3d8f6a', '#2a6f70'], tema: '#2f7fd6', sky: '#e3f1ff', sun: '#fff4e6', amb: 1.9, sunI: 2.1 },
  seker: { zemin: '#ffc9de', zemin2: '#c9f3e0', yol: '#fff3f8', cizgi: '#ff8fb8', kal: '#ffe3ee', dis: '#b06ae0', yan: '#8a4b34', wall: ['#ffffff'], roof: ['#ff6fa8'], leaf: ['#7fe0b0'], accs: ['#ff6fa8', '#5ccff0', '#ffcf4a', '#a37bf0', '#6fdc9c'], tema: '#e8458b', sky: '#ffe6f3' },
  neon: { zemin: '#4a4f95', zemin2: '#5a55a8', yol: '#2b2d5c', cizgi: '#4ff2ff', kal: '#7a7fd0', dis: '#17163a', yan: '#1f1f48', wall: ['#5a62a0'], roof: ['#ff4fd8'], leaf: ['#39d6b0'], accs: ['#ff4fd8', '#4ff2ff', '#b06bff', '#ffd23f', '#4dff9e'], car: ['#ff4fd8', '#4ff2ff', '#b06bff'], tema: '#c026d3', sky: '#1b1c40', gnd: '#5a4fa0', sun: '#c9d0ff', sunI: 1.9, amb: 2.3, night: 1, stone: '#5b6194', trim: '#8b93c8' },
  perili: { zemin: '#7d74b8', zemin2: '#5f9478', yol: '#514a86', cizgi: '#a79ee0', kal: '#9a90cf', dis: '#2a1d52', yan: '#2c2145', wall: ['#b3a5dc', '#d0a9c4', '#8fb0d4'], roof: ['#5a43a0', '#93407c', '#3c6494'], leaf: ['#4b7a55', '#5c6b3a'], trunk: '#4a3548', tema: '#7c3aed', sky: '#463a70', gnd: '#6a5a9a', sun: '#ffe2c4', sunI: 2, amb: 2.1, night: .9, stone: '#8f89a8' },
  dino: { zemin: '#79c06a', zemin2: '#5fae6e', yol: '#c99a63', cizgi: '#dcb37d', kal: '#94cf74', dis: '#2f9d8f', yan: '#7d4f36', wall: ['#f0d9a8'], roof: ['#c75b39'], leaf: ['#3f9f4f', '#57b84a', '#2f8a5e'], accs: ['#ff6b4a', '#ffb02e', '#c65be0', '#ff8fc7'], tema: '#1f8a4c', sky: '#fff0c9', sun: '#ffe7b0' },
  uzay: { zemin: '#b9b4cc', zemin2: '#a7a1c0', yol: '#87809f', cizgi: '#e6e2f5', kal: '#cfcbe0', dis: '#120f2b', yan: '#575078', wall: ['#eef2f7'], roof: ['#ff7a1a'], leaf: ['#3fc08a', '#58d39a'], accs: ['#7af0ff', '#c58bff', '#ff8fc7', '#8dffb8'], tema: '#6d5df0', sky: '#2a2550', gnd: '#8a7fc0', stone: '#9b95b5', sun: '#ffffff', sunI: 2.6, amb: 1.4, night: .55 },
};
function randPal(r) { // sonsuz mod için uyumlu renkler
  const h = r() * 360, night = r() < .25 ? .9 : 0, h2 = h + [30, 150, 180, 210, -30][r() * 5 | 0], h3 = h + 90 + r() * 120, L = night ? .5 : .7, S = .35 + r() * .35;
  const wall = Array.from({ length: 5 }, (_, i) => hsl(h3 + i * 47, .45 + r() * .35, night ? .6 : .82)), lf = r() < .55 ? 90 + r() * 60 : r() * 360;
  return { zemin: hsl(h, S, L), zemin2: hsl(h + 18, S, L - .06), yol: hsl(h2, .25, night ? .28 : r() < .5 ? .42 : .85), cizgi: hsl(h2 + 40, .8, .8), kal: hsl(h, S * .6, L + .12), dis: hsl(170 + ((h2 % 360) + 360) % 360 * .42, .55, night ? .12 : .58), yan: hsl(h, .35, night ? .15 : .38), wall, roof: [hsl(h2, .6, .48), hsl(h3, .55, .45), hsl(h, .35, .4)], leaf: [hsl(lf, .5, .45), hsl(lf + 18, .55, .52), hsl(lf - 18, .45, .4)], accs: Array.from({ length: 5 }, (_, i) => hsl(h2 + i * 72, .85, .66)), acc: hsl(h2, .85, .6), acc2: hsl(h3, .7, .5), clay: [hsl(h + 10, .5, .66), hsl(h + 25, .5, .6)], tema: hsl(h2, .72, night ? .6 : .42), sky: hsl(h2, .5, night ? .2 : .88), gnd: hsl(h, .4, .6), night, sun: night ? '#b9c0ff' : r() < .3 ? '#ffd0a0' : '#fff1d6', sunI: night ? 1.9 : 2.5, amb: night ? 2.1 : 1.75 };
}

export const HUY = {
  sakin: ['Sakin gün', 'Her şey olağan. Tadını çıkar.'], kalabalik: ['Kalabalık', 'Sokaklar dolu, herkes dışarıda.'], trafik: ['Trafik sıkışık', 'Yollarda iki kat fazla araç var.'],
  altin: ['Altın günü', 'Altın kaplı nesneler fazladan altın verir.'], bolluk: ['Bolluk', 'Güçler iki kat sık çıkar.'], kaygan: ['Kaygan zemin', 'Delik hızlı gider ama zor durur.'], ruzgar: ['Lodos', 'Rüzgâr küçükleri sana doğru iter.'],
};
export const HAVA = ['yok', 'kar', 'yagmur', 'yaprak', 'ates', 'konfeti', 'kivilcim', 'toz'];
const YER = { izgara: 'düzenli sokaklı', halka: 'halka yollu', ada: 'denizin ortasında', nehir: 'nehirli', koy: 'dağınık' };
export const SABIT = [
  ['Şirinova', 'kasaba', 'izgara', 'yaprak', 'sakin', 4], ['Palmiye Adası', 'ada', 'ada', 'yok', 'kalabalik', 5], ['Büyükşehir', 'sehir', 'izgara', 'yok', 'trafik', 5], ['Kumluhan', 'col', 'halka', 'toz', 'ruzgar', 5], ['Kartepe Köyü', 'kar', 'koy', 'kar', 'kaygan', 5],
  ['Şekeristan', 'seker', 'halka', 'konfeti', 'altin', 5], ['Neon Kent', 'neon', 'nehir', 'yagmur', 'trafik', 5], ['Gulyabani', 'perili', 'koy', 'ates', 'kalabalik', 5], ['Dinova', 'dino', 'ada', 'yaprak', 'bolluk', 6], ['Ay Üssü', 'uzay', 'halka', 'kivilcim', 'altin', 5]];
const ON = ['Ak', 'Kara', 'Mor', 'Pamuk', 'Fıstık', 'Şeker', 'Yıldız', 'Bal', 'Limon', 'Tuz', 'Altın', 'Buz', 'Kor', 'Uyku', 'Börek', 'Simit', 'Gür', 'Yeşil', 'Mavi', 'Rüzgâr', 'Kedi', 'Turna', 'Ceviz', 'Nane', 'Bulut', 'Çakıl', 'Zeytin', 'Lale', 'Tarçın', 'Gümüş'];
const ARD = ['pınar', 'tepe', 'köy', 'kent', 'hisar', 'ova', 'dere', 'liman', 'burun', 'kaya', 'yurt', 'bağ', 'bahçe', 'yaka', 'göl', 'saray', 'çarşı', 'koru'];
const CEMRE = { yok: 'açık havalı', kar: 'kar yağışlı', yagmur: 'yağmurlu', yaprak: 'esintili', ates: 'ateş böcekli', konfeti: 'şenlikli', kivilcim: 'ışıltılı', toz: 'tozlu' };
const TK = Object.keys(TEMA), pick = (r, a) => a[r() * a.length | 0];
// ev × doğa × sokak × canlı × taşıt × simge × yerleşim × hava × huy
export const KOMBO = 10 ** 6 * 5 * 8 * 7;

export function tarif(no, tohum) { // no: 1..∞ yolculuk; tohum: serbest şehir numarası
  if (tohum == null && no <= 10) { const [ad, t, yer, hava, huy, n] = SABIT[no - 1], x = TEMA[t]; return { no, seed: hash(no * 7919), ad, alt: x.ad, parca: { yapi: t, doga: t, sokak: t, canli: t, tasit: t, simge: t }, pal: { ...base, ...PAL[t] }, yer, hava, huy, n }; }
  const seed = tohum ?? hash(no * 104729 + 17), r = rng(seed); r();
  const a = pick(r, TK), b = pick(r, TK), parca = { yapi: a, doga: r() < .35 ? a : b, sokak: pick(r, TK), canli: pick(r, TK), tasit: pick(r, TK), simge: pick(r, TK) };
  const yer = pick(r, Object.keys(YER)), hava = pick(r, HAVA), huy = pick(r, Object.keys(HUY)), pal = r() < .25 ? { ...base, ...PAL[pick(r, TK)] } : { ...base, ...randPal(r) };
  const so = pick(r, ARD), on = pick(r, ON); return { no, tohum, seed, ad: on + so, alt: `${CEMRE[hava]}, ${TEMA[a].sifat}`.replace(/^./, c => c.toLocaleUpperCase('tr')), parca, pal, yer, hava, huy, n: 5 + (r() < .3 ? 1 : 0) };
}

// ---- kurulum
class Izgara { constructor() { this.m = new Map(); } k(x, z) { return (Math.floor(x / 8) + 500) * 1000 + Math.floor(z / 8) + 500; }
  add(o) { const k = this.k(o.x, o.z), a = this.m.get(k); a ? a.push(o) : this.m.set(k, [o]); }
  bos(x, z, f) { const q = Math.ceil((f + 8) / 8); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) for (const o of this.m.get(this.k(x + i * 8, z + j * 8)) || []) { const d = f + o.f; if ((o.x - x) ** 2 + (o.z - z) ** 2 < d * d) return false; } return true; } }

export function kur(sp) {
  const r = rng(sp.seed ^ 0x51ED), P = sp.pal, S = k => TEMA[sp.parca[k]], tip = {}, types = [], objs = [], G = new Izgara();
  const tint = k => k === 'acc' ? P.accs : k === 'glass' ? P.glassT : k === 'pale' ? ['#ffffff', '#fff3dc', '#ffe9c9'] : k === 'stone' ? [P.stone] : k === 'cloth' ? P.cloth : k === 'leaf' ? P.leaf : k === 'clay' ? P.clay : k === 'wall' ? P.wall : k === 'car' ? P.car : k === 'dino' ? P.dino : ['#ffffff'];
  const T_ = ad => { if (tip[ad]) return tip[ad]; const [label, tk, fn] = M[ad], [pu, me] = YUZ[ad] || [.68, 0], b = new B(1, P, pu, me); fn(b, P); const geo = b.geo(), yakin = () => { const b = new B(2, P, pu, me); fn(b, P); return b.geo(); }; geo.computeBoundingBox(); const q = geo.boundingBox, hx = Math.max(-q.min.x, q.max.x), hz = Math.max(-q.min.z, q.max.z); const c = tint(tk).map(x => { const k = new T.Color(x); return [k.r, k.g, k.b]; }); return tip[ad] = types[types.push({ ad, label, geo, yakin, s: (hx + hz) * .55, f: Math.hypot(hx, hz) * .9, h: q.max.y, c }) - 1]; };
  const put = (ad, x, z, ry = 0, o = {}) => { const t = T_(ad), sc = o.sc ?? .88 + r() * .26, f = t.f * sc * (o.sik ?? 1); if (o.kon !== false && !G.bos(x, z, f)) return null; const c = pick(r, t.c), w = { t, x, z, y: 0, ry, sc, s: t.s * sc, f, c, st: 0, x0: x, z0: z }; objs.push(w); G.add(w); return w; };

  // yerleşim -> bloklar {x,z,ry,hx,hz,tip}, yollar, zemin çokgenleri
  const bl = [], yol = [], N = sp.n, Pt = 24, Yw = 6, zem = []; let bound, su = null;
  const poly = (p, y, c) => zem.push({ p, y, c }), rect = (x, z, w, d, y, c, ry = 0, kr = 0) => { const cs = Math.cos(ry), sn = Math.sin(ry), q = []; const W = w / 2, D = d / 2, k = Math.min(kr, W, D); for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) { const m = k ? 5 : 0; for (let i = 0; i <= m; i++) { const a = (a0 + (m ? i / m : 0)) * Math.PI / 2, lx = sx * (W - k) + Math.cos(a) * k, lz = sz * (D - k) + Math.sin(a) * k; q.push([x + lx * cs + lz * sn, z - lx * sn + lz * cs]); } } poly(q, y, c); };
  const disk = (R, y, c, n = 72, wob = () => 0, x = 0, z = 0) => poly(Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = R + wob(a); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }), y, c);
  const cizgiler = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); for (let d = 1.5; d < L - 1; d += 3.4) rect(x0 + (x1 - x0) * d / L, z0 + (z1 - z0) * d / L, .22, 1.5, .03, P.cizgi, a); };
  const L = sp.yer;
  if (L === 'izgara' || L === 'nehir' || L === 'ada') {
    const nh = L === 'nehir' ? 12 : 0, half = N * Pt / 2, rk = N / 2 | 0, X = i => -half + i * Pt + (nh ? (i >= rk ? nh / 2 : -nh / 2) : 0) , ada = L === 'ada';
    const HX = half + nh / 2 + 3, HZ = half + 3; bound = ada ? { t: 'c', r: half + 5 } : { t: 'r', x: HX, z: HZ };
    const w1 = r() * 6, w2 = r() * 6, wob = a => Math.sin(a * 3 + w1) * 1.6 + Math.sin(a * 5 + w2) * 1.1;
    if (ada) { disk(bound.r + 2, 0, P.zemin, 90, wob); zem.at(-1).yan = 1; } else { rect(0, 0, HX * 2 + 1, HZ * 2 + 1, 0, P.yol, 0, 7); zem.at(-1).yan = 1; }
    const inn = (x, z) => !ada || Math.hypot(Math.abs(x) + Pt * .36, Math.abs(z) + Pt * .36) < bound.r - .5, dolu = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = X(i) + Pt / 2, z = -half + j * Pt + Pt / 2; if (!inn(x, z)) continue; dolu.push([i, j]); if (ada) rect(x, z, Pt + 5, Pt + 5, .01, P.yol, 0, 4); }
    for (const [i, j] of dolu) bl.push({ x: X(i) + Pt / 2, z: -half + j * Pt + Pt / 2, ry: 0, hx: (Pt - Yw) / 2, hz: (Pt - Yw) / 2, u: Math.hypot(i - (N - 1) / 2, j - (N - 1) / 2) });
    const var_ = (i, j) => dolu.some(q => q[0] === i && q[1] === j);
    for (let i = 0; i <= N; i++) { let a = null; for (let j = 0; j <= N; j++) { const v = j < N && (var_(i, j) || var_(i - 1, j)); if (v && a == null) a = j; if (!v && a != null) { for (const xx of nh && i === rk ? [X(i) - nh, X(i)] : [X(i)]) { cizgiler(xx, -half + a * Pt + 3, xx, -half + j * Pt - 3); yol.push({ x0: xx, z0: -half + a * Pt, x1: xx, z1: -half + j * Pt }); } a = null; } } }
    for (let j = 0; j <= N; j++) { let a = null; for (let i = 0; i <= N; i++) { const v = i < N && (var_(i, j) || var_(i, j - 1)); if (v && a == null) a = i; if (!v && a != null) { const xa = X(a), xb = X(i) - (nh && i === rk ? nh : 0); if (!nh) cizgiler(xa + 3, -half + j * Pt, xb - 3, -half + j * Pt); yol.push({ x0: xa, z0: -half + j * Pt, x1: xb, z1: -half + j * Pt }); a = null; } } }
    if (nh) { const cx = X(rk) - nh / 2; su = { x: cx, w: nh - 6 }; rect(cx, 0, nh - 4.4, HZ * 2 + 1, .025, P.kal); rect(cx, 0, nh - 6, HZ * 2 + 1, .04, P.water); for (let j = 0; j <= N; j++) rect(cx, -half + j * Pt, nh - 3, 5, .06, P.wood); }
    if (ada) disk(bound.r + 5, -.9, '#ffffff', 90, a => wob(a) * 1.1), zem.at(-1).c = P.kal;
  } else if (L === 'halka') {
    const HR = N * Pt / 2 + 2, r1 = 12, r2 = 18, r4 = r2 + 18, r5 = r4 + 6, r6 = r5 + 17; bound = { t: 'c', r: Math.max(HR, r6 + 5) }; const BR = bound.r;
    disk(BR + .5, 0, P.yol, 90); zem.at(-1).yan = 1; disk(r1, .015, P.kal, 48); disk(r1 - 1.3, .03, P.zemin2, 48); bl.push({ x: 0, z: 0, ry: 0, hx: 8.6, hz: 8.6, u: 0, m: 1 });
    const dilim = (ri, ro, n, a0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, da = Math.PI / n, seg = (R, ic, k) => { const g = (3 + ic) / R; return Array.from({ length: 13 }, (_, q) => { const b = a + (da - g) * (q / 6 - 1) * k; return [Math.cos(b) * R, Math.sin(b) * R]; }); }; poly([...seg(ro, 0, 1), ...seg(ri, 0, -1)], .015, P.kal); zem.at(-1).halka = 13; const ic = 1.3; poly([...seg(ro - ic, ic, 1), ...seg(ri + ic, ic, -1)], .03, r() < .5 ? P.zemin : P.zemin2); zem.at(-1).halka = 13; const m = (ri + ro) / 2; bl.push({ x: Math.cos(a) * m, z: Math.sin(a) * m, ry: Math.PI / 2 - a, hx: Math.min(11, m * da - 3.4), hz: (ro - ri) / 2, u: m / 24, cz: 1 }); const c = a + da; yol.push({ x0: Math.cos(c) * ri, z0: Math.sin(c) * ri, x1: Math.cos(c) * ro, z1: Math.sin(c) * ro }); cizgiler(Math.cos(c) * ri, Math.sin(c) * ri, Math.cos(c) * ro, Math.sin(c) * ro); } };
    dilim(r2, r4, 6, r()); dilim(r5, r6, 10, r()); for (const R of [15, r4 + 3, r6 + 3]) { yol.push({ R }); const n = Math.round(R * 6.28 / 3.6); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; rect(Math.cos(a) * R, Math.sin(a) * R, .22, 1.5, .03, P.cizgi, -a); } }
  } else { // koy
    const HR = N * Pt / 2 + 1; bound = { t: 'c', r: HR }; disk(HR + .5, 0, P.zemin, 90, a => Math.sin(a * 4) * .3); zem.at(-1).yan = 1; bl.push({ x: 0, z: 0, ry: 0, hx: 8.6, hz: 8.6, u: 0, m: 1, k: 1 }); disk(13, .02, P.yol, 40);
    const kol = 5 + (r() * 2 | 0), a0 = r() * 6; for (let i = 0; i < kol; i++) { const a = a0 + i / kol * 6.2832, x1 = Math.cos(a) * (HR - 3), z1 = Math.sin(a) * (HR - 3); rect(x1 / 2, z1 / 2, 4.6, HR - 3, .01, P.yol, Math.atan2(x1, z1), 2); yol.push({ x0: x1 * .2, z0: z1 * .2, x1, z1 }); }
    for (let k = 0; k < 900 && bl.length < N * N * .95; k++) { const a = r() * 6.2832, q = 20 + Math.sqrt(r()) * (HR - 29), x = Math.cos(a) * q, z = Math.sin(a) * q; if (bl.some(b => Math.hypot(b.x - x, b.z - z) < (b.m ? 21 : 17.5))) continue; const yy = Math.min(...yol.map(y => { const dx = y.x1 - y.x0, dz = y.z1 - y.z0, t = Math.max(0, Math.min(1, ((x - y.x0) * dx + (z - y.z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - y.x0 - dx * t, z - y.z0 - dz * t); })); if (yy < 9) continue; bl.push({ x, z, ry: Math.round(r() * 8) * .3, hx: 7.2, hz: 7.2, u: q / 24, k: 1 }); disk(8.6, .025, P.zemin2, 26, b => Math.sin(b * 3 + x) * .7, x, z); }
  }
  // blok türleri
  const kare = L === 'izgara' || L === 'nehir' || L === 'ada'; const orta = bl.filter(b => b.m)[0] || bl.slice().sort((a, b) => a.u - b.u || a.z - b.z)[0]; orta.t = 'meydan'; const diger = bl.filter(b => b !== orta); for (let i = diger.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[diger[i], diger[j]] = [diger[j], diger[i]]; }
  const tur = ['buyuk', 'ev', 'carsi', 'ev', 'park', 'buyuk', 'ev']; diger.forEach((b, i) => b.t = tur[i % tur.length]);
  const Y = S('yapi'), D = S('doga'), K = S('sokak'), C = S('canli'), Ta = S('tasit');
  for (const b of bl) {
    const cs = Math.cos(b.ry), sn = Math.sin(b.ry), at = (lx, lz) => [b.x + lx * cs + lz * sn, b.z - lx * sn + lz * cs], p = (ad, lx, lz, a = 0, o) => { const [x, z] = at(lx, lz); return put(ad, x, z, a + b.ry, o); };
    const cv = b.t === 'park' ? P.zemin2 : r() < .5 ? P.zemin : P.zemin2; if (kare) { rect(b.x, b.z, b.hx * 2, b.hz * 2, .02, P.kal, b.ry, 2); rect(b.x, b.z, b.hx * 2 - 2.6, b.hz * 2 - 2.6, .035, cv, b.ry, 1.6); }
    const ix = b.hx - 1.7, iz = b.hz - 1.7;
    if (b.t === 'meydan') { p(S('simge').si, 0, 0, 0, { sc: 1, kon: false }); }
    else if (b.t === 'buyuk') { const ad = pick(r, Y.bu); p(ad, 0, -.4, 0, { sc: .92 + r() * .14 }); }
    else if (b.t === 'ev') { for (const i of [-1, 1]) for (const j of [-1, 1]) if (r() < .9) p(pick(r, Y.ev), i * (ix - 2.9), j * (iz - 2.9), j > 0 ? 0 : Math.PI, { sc: .84 + r() * .16, sik: .86 }); }
    else if (b.t === 'carsi') { p(pick(r, Y.ev), 0, -iz + 2.6, 0, { sc: .95 }); for (let i = -1; i < 2; i++) for (const j of [0, 1]) p(pick(r, K.or), i * 4.6, j * 4.2 + .4, 0); }
    else { const [x, z] = at(0, 0); if (r() < .6) { disk(4, .045, P.water, 26, a => Math.sin(a * 3) * .6, x, z); for (let i = 0; i < 5; i++) { const a = r() * 6.28; p(pick(r, D.uf), Math.cos(a) * 2.4, Math.sin(a) * 2.4); } b.gol = 1; } else p(pick(r, K.or), 0, 0); }
    // doğa + küçük kümeler
    const ag = b.t === 'park' ? 20 : 12; for (let i = 0; i < ag; i++) { const lx = (r() * 2 - 1) * ix, lz = (r() * 2 - 1) * iz; if (b.gol && Math.hypot(lx, lz) < 5) continue; p(pick(r, D.ag), lx, lz, r() * 6, { sc: 1.05 + r() * .5 }); }
    const km = b.t === 'park' ? 8 : 7; for (let i = 0; i < km; i++) { const lx = (r() * 2 - 1) * (ix - .5), lz = (r() * 2 - 1) * (iz - .5), ad = pick(r, r() < .6 ? D.uf : K.uf), n = 3 + r() * 5 | 0, bi = r(); if (b.gol && Math.hypot(lx, lz) < 5) continue; for (let k = 0; k < n; k++) { const a = k / n * 6.28; bi < .5 ? p(ad, lx + Math.cos(a) * .85, lz + Math.sin(a) * .85, a) : p(ad, lx + (k - n / 2) * .75, lz, 0); } }
    for (let i = 0; i < 4; i++) p(pick(r, K.so), (r() * 2 - 1) * ix, (r() * 2 - 1) * iz, 0);
    // kaldırım
    const hx = b.hx - .65, hz = b.hz - .65; for (const [ax, az, len, a] of [[1, 0, hx, 0], [1, 0, hx, Math.PI], [0, 1, hz, Math.PI / 2], [0, 1, hz, -Math.PI / 2]]) { const s = a === 0 || a === -Math.PI / 2 ? 1 : -1; for (let d = -len + .8; d < len - .5; d += 1.7 + r() * 1.5) { const q = r(), ad = q < .3 ? pick(r, K.so) : q < .8 ? pick(r, K.uf) : pick(r, D.uf); ax ? p(ad, d, s * hz, a) : p(ad, -s * hx, d, a); } }
    if (!(b.k && b.m)) { const kn = (sp.huy === 'kalabalik' ? 7 : 3); for (let i = 0; i < kn; i++) { const o = p(pick(r, C.ca), (r() * 2 - 1) * hx, (r() < .5 ? -1 : 1) * hz, r() * 6); if (o) o.mv = { t: 'y', a: r() * 6, w: 0 }; } }
  }
  // yollar: küçük izler ve taşıtlar
  const yat = (y, d) => { if (y.R) return [Math.cos(d) * y.R, Math.sin(d) * y.R]; return [y.x0 + (y.x1 - y.x0) * d, y.z0 + (y.z1 - y.z0) * d]; };
  yol.forEach(y => { y.L = y.R ? 6.2832 * y.R : Math.hypot(y.x1 - y.x0, y.z1 - y.z0); const n = y.L / 9 | 0; for (let i = 0; i < n; i++) { const d = r(), ad = pick(r, K.uf), m = 3 + r() * 4 | 0, yan = r() * 3 - 1.5; for (let k = 0; k < m; k++) { const dd = y.R ? d * 6.28 + k * .8 / y.R : d + k * .8 / y.L; if (!y.R && dd > .98) break; const [x, z] = yat(y, dd), a = y.R ? dd : Math.atan2(y.z1 - y.z0, y.x1 - y.x0) + Math.PI / 2; put(ad, x + Math.cos(a) * yan, z + Math.sin(a) * yan, r() * 6); } }
    const tn = Math.max(1, Math.round(y.L / 34 * (sp.huy === 'trafik' ? 2.2 : 1))); for (let i = 0; i < tn; i++) { const o = put(pick(r, Ta.ta), 0, 0, 0, { kon: false, sc: .92 + r() * .14 }); o.mv = { t: 'a', y, d: r(), yon: r() < .5 ? 1 : -1, h: 2.2 + r() * 2.2 }; suru(o, 0); } });
  if (su) for (let i = 0; i < 9; i++) put('kayik', su.x + (r() - .5) * 2.4, (r() * 2 - 1) * (bound.z - 4), r() * 6, { sc: .8 });
  // kıyı ve boşluk doldurma
  const icinde = (x, z, p = 0) => bound.t === 'c' ? Math.hypot(x, z) < bound.r - p : Math.abs(x) < bound.x - p && Math.abs(z) < bound.z - p;
  const blokta = (x, z) => bl.some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ry), s = Math.sin(b.ry); return Math.abs(dx * c - dz * s) < b.hx + .3 && Math.abs(dx * s + dz * c) < b.hz + .3; });
  const yolda = (x, z) => yol.some(y => { if (y.R) return Math.abs(Math.hypot(x, z) - y.R) < 3.2; const dx = y.x1 - y.x0, dz = y.z1 - y.z0, t = Math.max(0, Math.min(1, ((x - y.x0) * dx + (z - y.z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - y.x0 - dx * t, z - y.z0 - dz * t) < 3.2; });
  if (L === 'ada' || L === 'koy' || L === 'halka') { const R = bound.r; for (let i = 0; i < (L === 'koy' ? 620 : 420); i++) { const a = r() * 6.2832, q = L === 'koy' ? 13 + Math.sqrt(r()) * (R - 14) : R * Math.sqrt(.35 + r() * .65) - 1, x = Math.cos(a) * q, z = Math.sin(a) * q; if (!icinde(x, z, 1) || blokta(x, z) || yolda(x, z)) continue; const h = r(); put(pick(r, h < .28 ? D.ag : h < .55 ? D.so : h < .95 ? D.uf : K.or), x, z, r() * 6); } }
  // başlangıç: yol üstünde, çevresinde bolca ufaklık
  let bas = yol.map(y => y.R ? [Math.cos(1.5) * y.R, Math.sin(1.5) * y.R] : [(y.x0 + y.x1) / 2, (y.z0 + y.z1) / 2]).filter(q => icinde(...q, 10)).sort((a, b) => Math.hypot(a[0], a[1] - 14) - Math.hypot(b[0], b[1] - 14))[0] || [0, 16];
  for (let i = 0; i < 110; i++) { const a = r() * 6.2832, q = 1.6 + r() * 8, x = bas[0] + Math.cos(a) * q, z = bas[1] + Math.sin(a) * q; if (icinde(x, z, 1)) put(pick(r, r() < .5 ? K.uf : D.uf), x, z, r() * 6, { sc: .7 + r() * .3 }); }
  for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i]; if (!o.mv && Math.hypot(o.x - bas[0], o.z - bas[1]) < .9 + o.s) objs.splice(i, 1); }
  if (sp.huy === 'altin') for (const o of objs) if (r() < .07) { o.altin = 1; o.c = [2, 2, 2]; }
  for (const o of objs) o.v = Math.pow(o.s, 1.6);
  return { sp, types, objs, bound, bas, yol, zem, icinde, tema: P };
}
export function suru(o, dt) { // taşıt hareketi
  const m = o.mv, y = m.y; m.d += m.yon * m.h * dt / y.L; const se = 1.35;
  if (y.R) { const a = m.d * 6.2832, R = y.R + m.yon * se; o.x = Math.cos(a) * R; o.z = Math.sin(a) * R; o.ry = -a + (m.yon > 0 ? 0 : Math.PI); return; }
  const k = 2 / y.L; if (m.d > 1 - k) { m.d = 1 - k; m.yon = -1; } else if (m.d < k) { m.d = k; m.yon = 1; }
  const ux = (y.x1 - y.x0) / y.L, uz = (y.z1 - y.z0) / y.L; o.x = y.x0 + ux * y.L * m.d - uz * se * m.yon; o.z = y.z0 + uz * y.L * m.d + ux * se * m.yon; o.ry = Math.atan2(ux * m.yon, uz * m.yon);
}
// zemin örgüsü: katmanlı çokgenler, tek çizim
export function zeminGeo(sh) {
  const b = new B(1, sh.tema), P = sh.tema, kim = c => c === P.yol ? 1 : c === P.cizgi ? 3 : c === P.water ? 4 : c === P.wood ? 6 : c === P.kal ? 2 : 0; // zemin türü shader'a gider
  // üstteki katman önce çizilir: altında kalan yer derinlik testinde elenir, boşuna boyanmaz
  for (const z of [...sh.zem].sort((a, b) => b.y - a.y)) { const n = z.p.length, q = z.k ? z.p.map(a => [a[0] * z.k, a[1] * z.k]) : z.p, v = a => [a[0], z.y, a[1]];
    const up = (a, c, d) => { const s = (c[1] - a[1]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[1] - a[1]); s > 0 ? b.tri(v(a), v(c), v(d), z.c, kim(z.c)) : b.tri(v(a), v(d), v(c), z.c, kim(z.c)); };
    if (z.halka) { const h = z.halka; for (let i = 0; i < h - 1; i++) { const a = q[i], c = q[i + 1], d = q[n - 1 - i], e = q[n - 2 - i]; up(a, c, e); up(a, e, d); } }
    else { let cx = 0, cz = 0; for (const a of q) { cx += a[0] / n; cz += a[1] / n; } for (let i = 0; i < n; i++) up([cx, cz], q[i], q[(i + 1) % n]); }
    if (z.yan) for (let i = 0; i < n; i++) { const a = q[i], c = q[(i + 1) % n], S = (A, C, y0, y1, k) => { b.quad([A[0], y0, A[1]], [A[0], y1, A[1]], [C[0], y1, C[1]], [C[0], y0, C[1]], k, 5); }; S(a, c, -1.1, 0, P.kal); S(a, c, -6, -1.1, P.yan); }
  }
  return b.geo();
}
