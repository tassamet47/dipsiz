import * as T from 'three';
import { tarif, kur, zeminGeo, suru, rng, HUY, KOMBO } from './city.js?v=1';
import { M, B } from './models.js?v=1';
import { cal, ses, uyan, sarki, vurus, tempo } from './audio.js?v=1';
const $ = s => document.querySelector(s), el = id => document.getElementById(id), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const KEY = 'dipsiz:v1', SURE = 90, HEDEF = .86, SIG = .92;
const UPS = [['boy', 'Boy', 'Daha büyük başla'], ['hiz', 'Hız', 'Daha hızlı kay'], ['istah', 'İştah', 'Her lokmada daha çok büyü'], ['mik', 'Mıknatıs', 'Yakındakileri çek'], ['kaz', 'Kazanç', 'Daha çok altın']];
const RUTBE = ['Nokta', 'Kapak', 'Rögar', 'Kuyu', 'Çukur', 'Göçük', 'Obruk', 'Krater', 'Uçurum', 'Kara Delik'], RR = i => .55 * 1.4 ** i;
export const D = { hiz: 4.8, hu: .4, q: 162, boy: 1.075, istah: .14, hizA: .07, mik: .13, kaz: .18, odul: 420, taban: 25, fiyat: 32, artis: 1.36 };
const bos = () => ({ no: 1, altin: 0, up: { boy: 0, hiz: 0, istah: 0, mik: 0, kaz: 0 }, rekor: 0, tur: 0, top: 0, skin: 0, ses: 1, muz: 1, yut: 0, ser: {}, sinirsiz: 0 });
let S; try { S = Object.assign(bos(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.up = Object.assign(bos().up, S.up); } catch { S = bos(); }
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
// Hediye kodları: küçük harfle yaz. Yeni kod = yeni satır, ne yapacağı işlevde; dönen yazı ekranda görünür.
const KOD = {
  test111: () => { S.sinirsiz = S.sinirsiz ? 0 : 1; return S.sinirsiz ? 'Sınırsız altın açıldı' : 'Sınırsız altın kapandı'; },
};
const ENUST = 40; // sınırsız altında seviye üst sınırı
const fiyat = n => Math.round(D.fiyat * D.artis ** n / 5) * 5;

// ---------- çizim düzeni
const tel = matchMedia('(pointer:coarse)').matches, rd = new T.WebGLRenderer({ canvas: el('cv'), antialias: true, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio || 1, tel ? 1.75 : 2); rd.shadowMap.enabled = true; rd.shadowMap.type = tel ? T.PCFShadowMap : T.PCFSoftShadowMap;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 400), hemi = new T.HemisphereLight('#fff', '#aaa', 1.7), sun = new T.DirectionalLight('#fff', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(tel ? 1024 : 2048); sc.add(hemi, sun, sun.target);
const U = { h: { value: new T.Vector3() }, hs: { value: new T.Vector3() }, hd: { value: 1 }, t: { value: 0 } };
const mZ = new T.MeshLambertMaterial({ vertexColors: true });
mZ.onBeforeCompile = s => { s.uniforms.uH = U.h; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec3 uH;').replace('void main() {', 'void main() {\nif(vW.y>-3.&&distance(vW.xz,uH.xy)<uH.z)discard;'); };
const mN = new T.MeshLambertMaterial({ vertexColors: true });
mN.onBeforeCompile = s => {
  s.uniforms.uH = U.h; s.uniforms.uHS = U.hs; s.uniforms.uHD = U.hd;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fx;varying float vE;varying float vF;varying float vD;uniform vec3 uH;')
    .replace('#include <color_vertex>', 'vColor=color*mix(vec3(1.),instanceColor,fx.x);vE=fx.y;if(instanceColor.r>1.5){float g=dot(color,vec3(.4,.4,.2));vColor=mix(vec3(1.,.42,.02),vec3(1.,.8,.25),g);vE=max(vE,.25);}\nvF=step(uH.z*.98,distance(instanceMatrix[3].xz,uH.xy));')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvD=gl_Position.w;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vE;varying float vF;varying float vD;uniform vec3 uHS;uniform float uHD;')
    .replace('void main() {', 'void main() {\nif(vF>.5&&vD<uHD){float q=distance(gl_FragCoord.xy,uHS.xy)/uHS.z;if(q<1.){vec2 p=floor(mod(gl_FragCoord.xy,4.));float b=mod(p.x*2.+p.y*3.+floor(p.x*.5)*1.+floor(p.y*.5)*5.,8.)/8.;if(b>smoothstep(.55,1.,q))discard;}}')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vE*.75;');
};
// delik: iç duvar, taban, çerçeve
const hole = new T.Group(); sc.add(hole);
const uD = { a: { value: new T.Color('#fff') }, b: { value: new T.Color('#222') }, n: { value: 0 }, tip: { value: 0 }, t: U.t, p: { value: 0 } };
const duv = new T.Mesh(new T.CylinderGeometry(1, .92, 1, 48, 1, true), new T.ShaderMaterial({ side: T.BackSide, uniforms: uD, vertexShader: 'varying float y;varying float x;void main(){y=position.y+.5;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;varying float x;uniform vec3 a;void main(){float k=pow(y,5.);vec3 c=mix(vec3(.018,.012,.03),a*(.3+.12*x),k);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
const tab = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: '#07050b' })); tab.rotation.x = -Math.PI / 2;
const cer = new T.Mesh(new T.RingGeometry(.965, 1.2, 72, 1), new T.ShaderMaterial({ transparent: true, uniforms: uD, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform vec3 a,b;uniform float n,tip,t,p;void main(){float r=length(q),g=atan(q.y,q.x)/6.28318+t*.05,w=1.09+p*.06;vec3 c=a;float m=fract(g*n);
if(tip>.5&&tip<1.5)c=mix(a,b,step(.5,m));else if(tip>1.5&&tip<2.5)c=mix(a,b,1.-smoothstep(.028,.034,length(vec2((m-.5)*6.28*1.03/n,r-1.028))));else if(tip>2.5&&tip<3.5){c=b;w=1.06+p*.05+.11*abs(m-.5)*2.;c=mix(a,b,step(1.045,r));}else if(tip>3.5&&tip<4.5)c=.6+.4*cos(6.283*(g+vec3(0.,.33,.67)));else if(tip>4.5)c=mix(a,b,step(.5,fract(g*n+(r-1.)*5.)));
if(r>w)discard;float k=smoothstep(w,w-.012,r);if(r>w-.018)c=mix(c,vec3(1.),.35);gl_FragColor=vec4(c,k);\n#include <colorspace_fragment>\n}` })); cer.rotation.x = -Math.PI / 2;
hole.add(duv, tab, cer);
// dış yüzey + hava
const dis = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshBasicMaterial({ depthWrite: false })); dis.renderOrder = -10; dis.rotation.x = -Math.PI / 2; dis.position.y = -6; sc.add(dis);
const pt = (n, s) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); g.setAttribute('position', new T.BufferAttribute(a, 3)); return new T.Points(g, s); };
const uW = { t: U.t, c: { value: new T.Color() }, c2: { value: new T.Color() }, o: { value: new T.Vector3() }, k: { value: 10 }, v: { value: new T.Vector3() }, s: { value: 1 }, e: { value: 0 }, z: { value: 1 } };
const hava = pt(240, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uW, vertexShader: 'uniform vec3 o,v;uniform float k,t,s,z;varying float r;varying float bl;void main(){r=fract(position.x*91.7);vec3 b=vec3(1.7,1.,1.9);vec3 q=position+v*t*(.7+.6*r)/b;q.x+=sin(t*(.6+r)+r*40.)*.02;q=fract(q-o/(k*b))-.5;vec3 w=q*k*b+o;w.y=(q.y+.5)*k*.9;bl=.5+.5*sin(t*3.+r*60.);vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*z*(.6+.8*r);}', fragmentShader: 'uniform vec3 c,c2;uniform float e;varying float r;varying float bl;void main(){vec2 q=gl_PointCoord-.5;if(e>2.5&&r<.62)discard;float d=e>2.5?abs(q.x+q.y*.7)*1.9+abs(q.y)*.9:e>1.5?abs(q.x)*8.:length(q);if(d>.5)discard;gl_FragColor=vec4(mix(c,c2,step(.5,r)),e>.5&&e<1.5?bl:e>1.5&&e<2.5?.4:.85);\n#include <colorspace_fragment>\n}' })); hava.frustumCulled = false; sc.add(hava);
const nokta = pt(260, new T.PointsMaterial({ size: 2, sizeAttenuation: false, depthWrite: false })); nokta.renderOrder = -9; nokta.position.y = -5.7; sc.add(nokta);
const HV = { kar: ['#fff', '#fff', [.6, -2.4, .3], 7, 0], yagmur: ['#bfe0ff', '#8fc4ff', [1, -26, 0], 16, 2], yaprak: ['#ffb02e', '#ffe08a', [2.4, -1.2, .8], 6, 3], ates: ['#ffe066', '#b4ff8a', [.3, .25, .2], 5, 1], konfeti: ['#ff6fa8', '#5ccff0', [.4, -2, .3], 5, 3], kivilcim: ['#fff', '#c58bff', [.1, .15, .1], 4, 1], toz: ['#ffe9bd', '#fff4d6', [5, -.3, 1], 3, 0] };

// ---------- şehir kurulumu
let sh, zm, inst = [], egri, topV, mevki = [], W = 11, pal, sp, gosterge;
const guc = [];
function kurEgri(objs) { // yarıçap -> gereken kütle; her tohumda yiyecek hep yeter
  const o = objs.map(a => [a.s / SIG, a.v]).sort((a, b) => a[0] - b[0]), mx = o.at(-1)[0] * 1.3, r = [], C = []; let i = 0, c = 0; for (let R = .45; R < mx * 1.06; R *= 1.05) { while (i < o.length && o[i][0] <= R) c += o[i++][1]; r.push(R); C.push(c); }
  // her boyda büyüme süresi yaklaşık sabit: gereken kütle = o boyda saniyede yutulabilecek kütle × D.q
  const n = [], h = 9, Al = sh.bound.r ? Math.PI * sh.bound.r ** 2 : 4 * sh.bound.x * sh.bound.z, dl = Math.log(1.05); let top = 0; for (let k = 0; k < r.length; k++) { let s = 0, w = 0; for (let j = -h; j <= h; j++) { const q = clamp(k + j, 0, r.length - 1); s += Math.log(C[q] + 1); w++; } const ct = Math.exp(s / w); top += D.q * dl * ct / Al * 2 * (r[k] + .35) * D.hiz * (r[k] / .55) ** D.hu; n.push(Math.min(top, C[k] * .72 + .2)); if (k) n[k] = Math.max(n[k], n[k - 1] * 1.01 + .02); }
  return { r, n };
}
const ara = (x, X, Y) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x < X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y.at(-1) + (x - X.at(-1)) / X.at(-1) * Y.at(-1) * .06; };
function yukle(t) {
  for (const m of inst) { sc.remove(m); m.geometry.dispose(); m.dispose(); } inst = []; if (zm) { sc.remove(zm); zm.geometry.dispose(); }
  sp = t; sh = kur(sp); pal = sp.pal; const A = guc.length ? guc : (guc.push(...['g_turbo', 'g_miknatis', 'g_dev'].map(k => { const b = new B(); M[k][2](b, pal); const m = new T.Mesh(b.geo(), new T.MeshLambertMaterial({ vertexColors: true, emissive: '#fff', emissiveIntensity: .12 })); m.visible = false; m.castShadow = true; sc.add(m); return m; })), guc);
  zm = new T.Mesh(zeminGeo(sh), mZ); zm.receiveShadow = true; zm.frustumCulled = false; sc.add(zm);
  const say = new Map(); for (const o of sh.objs) say.set(o.t, (say.get(o.t) || 0) + 1);
  for (const t of sh.types) { const m = new T.InstancedMesh(t.geo, mN, Math.max(1, say.get(t) || 0)); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(m.count * 3), 3); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; t.m = m; inst.push(m); sc.add(m); }
  for (const o of sh.objs) mat(o);
  egri = kurEgri(sh.objs); for (const o of sh.objs) o.w = o.s ** 1.15; topV = sh.objs.reduce((a, o) => a + o.w, 0) * HEDEF;
  hemi.color.set(pal.sky).lerp(new T.Color('#fff'), .45); hemi.groundColor.set(pal.gnd); hemi.intensity = pal.amb * .92; sun.color.set(pal.sun); sun.intensity = pal.sunI * .86;
  sc.background = new T.Color(pal.dis); dis.material.color.set(pal.dis); nokta.material.color.set(pal.dis).lerp(new T.Color('#fff'), .5); const B2 = Math.max(sh.bound.r || 0, sh.bound.x || 0) * 3.4; nokta.scale.set(B2, 1, B2); nokta.position.x = nokta.position.z = -B2 / 2;
  const h = HV[sp.hava]; hava.visible = !!h; if (h) { uW.c.value.set(h[0]); uW.c2.value.set(h[1]); uW.v.value.set(...h[2]); uW.s.value = h[3]; uW.e.value = h[4]; }
  document.documentElement.style.setProperty('--t', pal.tema); document.documentElement.style.setProperty('--d', pal.dis); document.querySelector('meta[name=theme-color]').content = pal.dis; document.body.classList.toggle('gece', pal.night > .5);
  sarki(rng(sp.seed + 5), pal.night > .5); sifirla();
}
const q1 = new T.Quaternion(), q2 = new T.Quaternion(), ax = new T.Vector3(), Yv = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), v3 = new T.Vector3(), v4 = new T.Vector3();
function mat(o) { q1.setFromAxisAngle(Yv, o.ry); if (o.eg) { ax.set(o.ex, 0, o.ez); q2.setFromAxisAngle(ax, o.eg); q1.premultiply(q2); } const k = o.sc * (o.kc ?? 1); m4.compose(v3.set(o.x, o.y, o.z), q1, v4.set(k, k, k)); (o.m ||= new Float32Array(16)).set(m4.elements); }

// ---------- tur
let R; // çalışan tur
const seviye = k => sp.tohum != null ? 7 : S.up[k];
function sifirla() {
  const r0 = .55 * D.boy ** seviye('boy');
  R = { st: 'ev', x: sh.bas[0], z: sh.bas[1], vx: 0, vz: 0, r: r0, rg: r0, r0, m: ara(r0, egri.r, egri.n), ye: 0, n: 0, t: SURE, seri: 0, ss: 0, ek: 0, altin: 0, buyuk: null, rut: rutbe(r0), g: { turbo: 0, mik: 0, dev: 0 }, gi: 0, gg: [], kam: 0, p: 0, say: new Map(), yeni: r0 };
  for (const o of sh.objs) { if (o.st || o.eg || o.y || o.kay) { o.st = 0; o.y = 0; o.eg = 0; o.x = o.x0; o.z = o.z0; o.kc = 1; o.kay = 0; o.cek = 0; o.ol = 0; mat(o); } o.ol = 0; }
  for (const g of guc) g.visible = false;
  mevki = sh.types.map(t => ({ t, s: 0 })); for (const q of mevki) { let a = 1e9; for (const o of sh.objs) if (o.t === q.t && o.s < a) a = o.s; q.s = a / SIG; } mevki.sort((a, b) => a.s - b.s);
}
const rutbe = r => { let i = 0; while (i < RUTBE.length - 1 && r >= RR(i + 1)) i++; return i; };
const yon = { x: 0, z: 0 };
const huy = () => sp.huy;
function yut(o) {
  o.st = 1; o.vy = 0; o.t0 = 0; o.dx = o.x - R.x; o.dz = o.z - R.z; const d = Math.hypot(o.dx, o.dz) || 1; o.ex = -o.dz / d; o.ez = o.dx / d; o.kd = d;
  R.n++; R.ye += o.w; R.m += o.v * (1 + D.istah * seviye('istah')); R.seri = R.ss > 0 ? R.seri + 1 : 0; R.ss = .55; R.say.set(o.t, (R.say.get(o.t) || 0) + 1); if (o.altin) { R.ek += 2 + Math.round(o.s * 3); yazi('+' + (2 + Math.round(o.s * 3)), 'al'); }
  if (!R.buyuk || o.s > R.buyuk.s) R.buyuk = o; if (o.s > R.rg * .62 && !R.sim) yazi(o.t.label + '!'); R.p = Math.min(1, R.p + .25 + o.s / R.rg * .5); if (!R.sim) { cal.yut(o.s, R.seri); if (o.s > R.rg * .55) navigator.vibrate?.(o.s > 2 ? 22 : 9); }
}
function adim(dt) {
  U.t.value += dt; const g = R.g; for (const k in g) g[k] = Math.max(0, g[k] - dt); R.ss -= dt; R.p = Math.max(0, R.p - dt * 3);
  if (R.st === 'oyna') { R.t -= dt; }
  // hız
  const oy = R.st === 'oyna', sp0 = D.hiz * (R.r / .55) ** D.hu * (1 + D.hizA * seviye('hiz')) * (g.turbo ? 1.6 : 1) * (huy() === 'kaygan' ? 1.15 : 1), k = 1 - Math.exp(-dt * (huy() === 'kaygan' ? 2.6 : 15));
  R.vx = lerp(R.vx, oy ? yon.x * sp0 : 0, k); R.vz = lerp(R.vz, oy ? yon.z * sp0 : 0, k); R.x += R.vx * dt; R.z += R.vz * dt;
  const b = sh.bound, pay = R.r * .55; if (b.t === 'c') { const d = Math.hypot(R.x, R.z), m = b.r - pay; if (d > m) { R.x *= m / d; R.z *= m / d; } } else { R.x = clamp(R.x, -b.x + pay, b.x - pay); R.z = clamp(R.z, -b.z + pay, b.z - pay); }
  // boy
  const hd = Math.min(ara(R.m, egri.n, egri.r), egri.r.at(-1) * 1.1); R.r = Math.max(R.r, lerp(R.r, hd, 1 - Math.exp(-dt * 7))); R.rg = lerp(R.rg, R.r * (g.dev ? 1.45 : 1) * (R.st === 'final' ? 1 + R.f * .35 : 1), 1 - Math.exp(-dt * 8));
  const r = R.rg, mk = (D.mik * seviye('mik') + (g.mik ? 1.5 : 0)) * (r + .5) + (huy() === 'ruzgar' ? r * .35 : 0), mr = r + mk, sig = r * SIG;
  for (const o of sh.objs) {
    if (o.ol) continue;
    if (o.st === 0) {
      let ox = R.x - o.x, oz = R.z - o.z, d2 = ox * ox + oz * oz, hr = 0;
      if (o.mv && !o.cek && R.st !== 'bitti') { hr = 1; const m = o.mv; if (m.t === 'a') suru(o, dt); else { const ka = oy && d2 < (r + 2.6) ** 2 && o.s < sig; if (ka) { const d = Math.sqrt(d2) || 1; m.a = Math.atan2(-ox, -oz); const hz = 1.5 + r * .55; o.x += Math.sin(m.a) * hz * dt; o.z += Math.cos(m.a) * hz * dt; o.kay = 1; } else { m.w -= dt; if (m.w < 0) { m.w = 1 + Math.random() * 2.5; m.a = Math.hypot(o.x - o.x0, o.z - o.z0) > 2 ? Math.atan2(o.x0 - o.x, o.z0 - o.z) : Math.random() * 6.28; } o.x += Math.sin(m.a) * .7 * dt; o.z += Math.cos(m.a) * .7 * dt; o.kay = 1; } o.ry = m.a; o.y = Math.abs(Math.sin(U.t.value * (ka ? 16 : 8) + o.x0)) * .07; } ox = R.x - o.x; oz = R.z - o.z; d2 = ox * ox + oz * oz; }
      if (R.st === 'final') { if (d2 < (R.f * R.fr) ** 2) { o.st = 2; o.t0 = 0; o.fx = o.x; o.fz = o.z; } }
      else if (oy && d2 < (mr + o.s + 1) ** 2) { const d = Math.sqrt(d2);
        if (o.s <= sig) { if (d < Math.max(r * .45, r - o.s * .5)) { yut(o); hr = 1; } else if (mk > 0 && d < mr) { const c = Math.min(d, (2 + r * 2.4) * (1 - Math.max(0, d - r) / (mk + .01) * .7) * dt); o.x += ox / d * c; o.z += oz / d * c; o.kay = 1; o.cek = 1; hr = 1; } }
        else if (d < r * .9 + o.s * .5) { o.eg = Math.sin(U.t.value * 12) * .01; o.ex = 0; o.ez = 1; o.sal = 1; hr = 1; } else if (o.sal) { o.eg = 0; o.sal = 0; hr = 1; } }
      else if (o.sal) { o.eg = 0; o.sal = 0; hr = 1; }
      if (hr) mat(o);
    } else if (o.st === 1) {
      o.t0 += dt; const gz = 16 * Math.sqrt(Math.max(o.s, .4)) + r * 3.2; o.vy += gz * dt; o.y -= o.vy * dt; const hdf = Math.max(0, Math.min(o.kd, r - o.s * 1.02)), u = Math.hypot(o.dx, o.dz) || 1, yn = lerp(u, hdf * .8, 1 - Math.exp(-dt * 9)); o.dx *= yn / u; o.dz *= yn / u; o.x = R.x + o.dx; o.z = R.z + o.dz; o.eg = -Math.min(.75, o.t0 * 2.6) * Math.min(1, o.kd / r); mat(o);
      if (o.y < -(o.t.h * o.sc + 1.2 + r * .6) || o.y < -r * 2.6 - 3 - o.t.h * o.sc * .4) o.ol = 1;
    } else { o.t0 += dt * 1.5; const u = Math.min(1, o.t0), e = u * u; o.x = lerp(o.fx, R.x, e); o.z = lerp(o.fz, R.z, e); o.y = Math.sin(u * Math.PI) * (4 + o.s * 2) - e * e * 6; o.ry += dt * 7; o.kc = 1 - e * .75; mat(o); if (u >= 1) { o.ol = 1; R.n++; R.ye += o.w; R.p = 1; if (!R.sim) cal.yut(o.s, R.n); } }
  }
  if (!oy) return;
  // güç kapsülleri
  const ara_ = huy() === 'bolluk' ? 8 : 16, gec = SURE - R.t; if (gec > 7 + R.gi * ara_) { R.gi++; for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28, d = r * 5 + 6, x = R.x + Math.cos(a) * d, z = R.z + Math.sin(a) * d; if (!sh.icinde(x, z, 3)) continue; R.gg.push({ x, z, k: ['turbo', 'mik', 'dev'][Math.random() * 3 | 0], t: 12 }); break; } }
  for (const q of R.gg) { q.t -= dt; const d = Math.hypot(q.x - R.x, q.z - R.z); if (d < r * 2.2 + 1) { q.x = lerp(q.x, R.x, dt * 6); q.z = lerp(q.z, R.z, dt * 6); } if (d < r) { q.t = -1; g[q.k] = q.k === 'dev' ? 6 : 7; if (!R.sim) { cal.guc(); toast({ turbo: 'Turbo!', mik: 'Dev mıknatıs!', dev: 'Bir süreliğine dev oldun!' }[q.k]); } } } R.gg = R.gg.filter(q => q.t > 0);
  const nr = rutbe(R.r); if (nr > R.rut) { R.rut = nr; R.p = 1; if (!R.sim) { cal.boy(); rutGoster(); } }
  if (!R.sim) for (const q of mevki) if (q.s > R.yeni && q.s <= R.r) { R.yeni = q.s; if (q.s > R.r0 * 1.12 && U.t.value - (R.ts || 0) > 3.2) { R.ts = U.t.value; toast('Artık sığıyor: ' + q.t.label); } }
  if (R.ye >= topV) { R.st = 'final'; R.f = 0; R.kaz = 1; R.fr = Math.max(b.r || 0, Math.hypot(b.x || 0, b.z || 0)) * 2.1; if (!R.sim) { cal.zafer(); navigator.vibrate?.([30, 40, 30, 40, 80]); toast('Şehirden geriye bir şey kalmadı!'); } }
  else if (R.t <= 0) { R.t = 0; R.st = 'bitti'; R.bt = 0; }
}

// ---------- kamera ve kare
// Sakin kamera: hedef 'pay' kadar uzaklaşmadan kamera kıpırdamaz, sonra yumuşak yayla izler (mide bulantısına karşı; sarsıntı ve ani zoom ekleme)
const yay = (K, e, h, pay, w, dt) => { const g = 'h' + e, v = 'v' + e, f = h - (K[g] ??= h); if (Math.abs(f) > pay) K[g] += f - Math.sign(f) * pay; K[v] = (K[v] || 0) + ((K[g] - K[e]) * w * w - 2 * w * (K[v] || 0)) * dt; K[e] += K[v] * dt; };
let asp = 1, K = { x: 0, z: 0, w: 40 }; const TA = Math.tan(15 * Math.PI / 180), EG = 57 * Math.PI / 180;
function boyut() { const w = innerWidth, h = innerHeight; asp = w / h; rd.setPixelRatio(dpr); rd.setSize(w, h, false); cam.aspect = asp; cam.updateProjectionMatrix(); }
addEventListener('resize', boyut);
const genis = () => { const b = sh.bound, w = (b.r || b.x) * 2; return asp < 1 ? w * .86 : w * .62; };
function kamera(dt) {
  let tx, tz, w; if (R.st === 'ev') { const t = U.t.value * .12; tx = Math.sin(t) * 9; tz = Math.cos(t * .8) * 7 + genis() * (asp < 1 ? .2 : .07); w = genis(); } else if (R.st === 'bitti' && R.bt > .5 || R.sonuc) { tx = 0; tz = genis() * (asp < 1 ? .46 : .3); w = genis() * 1.22; } else { tx = R.x; tz = R.z; w = 14.5 * (R.r / .55) ** .68 * (R.st === 'final' ? 1.3 : 1); }
  const oy = R.st === 'oyna' || R.st === 'hazir'; R.kam = Math.min(1, R.kam + dt * .5); const py = oy ? W * .06 : 0, yw = oy ? 3 + 3 * R.kam : 1.8; yay(K, 'x', tx, py, yw, dt); yay(K, 'z', tz, py, yw, dt); K.w = lerp(K.w, w, 1 - Math.exp(-dt * (oy && R.kam > .95 ? .8 : 2.2))); W = K.w;
  const d = Math.max(W / (2 * TA * asp), W * 1.2 / (2 * TA)); cam.position.set(K.x, Math.sin(EG) * d, K.z + Math.cos(EG) * d); cam.lookAt(K.x, 0, K.z); cam.near = d * .12; cam.far = d * 3 + 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const gz = 1.3 ** Math.ceil(Math.log(Math.max(W, asp > 1 ? W * 1.2 * asp : 0) * .95) / Math.log(1.3)), L = sun.shadow.camera, tk = gz * .12, /* gölge ağı basamaklı kayar, kenarlar kaynamaz */ sx = Math.round(K.x / tk) * tk, sz = Math.round(K.z / tk) * tk; const ky = asp < 1 ? 1.35 : 1; L.left = -gz * ky; L.right = gz * ky; L.top = gz * ky * 1.1; L.bottom = -gz * ky * 1.1; L.near = 1; L.far = gz * 6 + 120; L.updateProjectionMatrix(); sun.target.position.set(sx, 0, sz); sun.position.set(sx - gz * .9 - 20, gz * 1.9 + 45, sz + gz * .55 + 12); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02 + gz * .0016;
  const r = R.rg; hole.position.set(R.x, 0, R.z); const de = r * 2.4 + 1; duv.scale.set(r, de, r); duv.position.y = -de / 2; tab.scale.setScalar(r); tab.position.y = -de; cer.scale.setScalar(r); cer.position.y = .07 + r * .004; uD.p.value = R.p; U.h.value.set(R.x, R.z, r);
  v3.set(R.x, 0, R.z).project(cam); const pw = rd.domElement.width, ph = rd.domElement.height; U.hs.value.set((v3.x + 1) / 2 * pw, (v3.y + 1) / 2 * ph, r * 1.9 / (2 * TA * d) * ph); U.hd.value = R.st === 'oyna' || R.st === 'final' ? v3.set(R.x, 0, R.z).distanceTo(cam.position) - r * .8 : 0;
  uW.o.value.set(K.x, 0, K.z); uW.k.value = Math.max(W, 14); uW.z.value = dpr * (asp < 1 ? 1 : 1.2);
}
function doldur() {
  const d = Math.max(W / (2 * TA * asp), W * 1.2 / (2 * TA)), hy = d * TA, hx = hy * asp; const X = hx * 1.55 + 4, zu = hy * 2.1 + 4, za = hy * 1.35 + 8, mn = W * .0032; for (const t of sh.types) t.n = 0;
  for (const o of sh.objs) { if (o.ol || o.s < mn) continue; const x = o.x - K.x, z = o.z - K.z; if (x > X + o.s || x < -X - o.s || z < -zu - o.s || z > za + o.s) continue; const t = o.t, m = t.m, i = t.n++; m.instanceMatrix.array.set(o.m, i * 16); m.instanceColor.array.set(o.c, i * 3); }
  for (const t of sh.types) { const m = t.m; m.count = t.n; m.visible = t.n > 0; if (!t.n) continue; for (const [a, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, t.n * k); a.needsUpdate = true; } }
  guc.forEach(g => g.visible = false); for (const q of R.gg) { const g = guc[['turbo', 'mik', 'dev'].indexOf(q.k)], s = R.rg * .8 + .5; g.visible = q.t > 3 || Math.sin(q.t * 6) > -.6; g.scale.setScalar(s); g.position.set(q.x, (Math.sin(U.t.value * 4) * .15 + .2) * s, q.z); g.rotation.y = U.t.value * 2; }
}
// kasma koruması
let ort = 16, kad = 0, say = 0; function koru(ms) { ort = lerp(ort, ms, .03); if (++say < 150 || document.hidden) return; if (ort > 24 && kad < 4) { kad++; say = 0; ort = 16; if (kad === 1) dpr = Math.min(dpr, 1.35); if (kad === 2) { sun.shadow.mapSize.setScalar(512); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (kad === 3) dpr = 1; if (kad === 4) { sun.castShadow = false; } boyut(); } }
let son = 0, dur = false;
function kare(t) {
  requestAnimationFrame(kare); const ms = t - son; son = t; if (dur || document.hidden) return; const dt = Math.min(.05, ms / 1000); if (ms < 200) koru(ms);
  if (R.st === 'final') { R.f = Math.min(1, R.f + dt / 2.6); R.fb = (R.fb || 0) + dt; if (R.fb > 3.9 && !R.sonuc) sonuc(); }
  if (R.st === 'bitti') { R.bt += dt; if (R.bt > .9 && !R.sonuc) sonuc(); }
  adim(dt); kamera(dt); doldur(); rd.render(sc, cam); arayuz(dt); vurus();
}

// ---------- arayüz
let tsn, sonP = -1, sonS = -1;
function toast(s) { const e = el('toast'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function yazi(s, c = '') { const e = document.createElement('i'); e.className = 'yz ' + c; e.textContent = s; v3.set(R.x, R.rg * .5, R.z - R.rg).project(cam); e.style.left = (v3.x + 1) * 50 + (Math.random() * 10 - 5) + '%'; e.style.top = (1 - v3.y) * 50 + '%'; const k = el('yzl'); if (k.childElementCount > 7) k.firstChild.remove(); k.append(e); setTimeout(() => e.remove(), 900); }
function rutGoster() { const e = el('rut'); e.innerHTML = `<small>Boyun büyüdü</small><b>${RUTBE[R.rut]}</b>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function arayuz() {
  if (R.st === 'oyna' || R.st === 'final') {
    const s = Math.ceil(R.t); if (s !== sonS) { sonS = s; el('sure').textContent = s; el('saat').classList.toggle('az', s <= 10); if (s <= 10 && s > 0 && R.st === 'oyna') cal.tik(); tempo(s <= 15 ? 1.25 : 1); } el('saat').style.setProperty('--p', R.t / SURE);
    const p = Math.min(100, Math.floor(R.ye / topV * 100)); if (p !== sonP) { sonP = p; el('yuzde').textContent = '%' + p; el('pb').style.transform = `scaleX(${Math.min(1, R.ye / topV)})`; }
    const a = RR(R.rut), b = RR(R.rut + 1); el('rn').textContent = RUTBE[R.rut]; el('rb').style.transform = `scaleX(${clamp((R.r - a) / (b - a), 0, 1)})`;
    const g = R.g; for (const k in g) { const e = el('g-' + k); e.hidden = !g[k]; if (g[k]) e.style.setProperty('--p', g[k] / (k === 'dev' ? 6 : 7)); }
  }
}
const IC = { boy: '<circle cx="12" cy="12" r="3.4"/><path d="M4 9V4h5M20 15v5h-5M4 4l4.5 4.5M20 20l-4.500-4.500"/>', hiz: '<path d="M13 2 5 13.500h6L10 22l8.500-12H12.500z"/>', istah: '<path d="M20 7.500A9 9 0 1 0 20 16.500L12 12z"/><circle cx="12.500" cy="7" r=".8"/>', mik: '<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>', kaz: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v9M9 10h4.500a1.800 1.800 0 0 1 0 3.600H9.500"/>' };
const svg = k => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`, ek = n => n.toLocaleString('tr-TR');
function ekran(s) { document.body.dataset.e = s; }
function evCiz() {
  const ser = sp.tohum != null; el('ev').classList.toggle('ser', ser);
  el('no').textContent = ser ? 'Serbest şehir ' + sp.tohum : sp.no + '. şehir'; el('ad').textContent = sp.ad; el('alt').textContent = sp.alt; el('huy').innerHTML = `<b>${HUY[sp.huy][0]}</b> ${HUY[sp.huy][1]}`;
  const rk = ser ? S.ser[sp.tohum] || 0 : S.rekor; el('ilr').style.transform = `scaleX(${Math.min(1, rk)})`; el('ilt').textContent = rk ? `En iyi turun %${Math.floor(rk * 100)}. ${ser ? 'Geçebilir misin?' : '%100 olunca şehir biter.'}` : ser ? '90 saniyede bu şehrin ne kadarını yutabilirsin?' : 'Şehrin tamamını yut, sıradaki şehre geç.';
  el('para').textContent = S.sinirsiz ? '∞' : ek(S.altin); el('para').parentNode.setAttribute('aria-label', S.sinirsiz ? 'Sınırsız altın' : ek(S.altin) + ' altın'); el('ups').innerHTML = UPS.map(([k, a, t]) => { const n = S.up[k], f = fiyat(n); return `<button data-u="${k}" class="${S.sinirsiz ? n < ENUST ? 'var' : '' : S.altin >= f ? 'var' : ''}" aria-label="${a}: ${t}. Seviye ${n + 1}, ${S.sinirsiz ? 'bedava' : f + ' altın'}"><span class="dl">${svg(k)}</span><b>${a}</b><small>Sv ${n + 1}</small><em>${S.sinirsiz ? n < ENUST ? '∞' : 'Son' : ek(f)}</em></button>`; }).join('');
}
function basla() { uyan(); cal.dugme(); sifirla(); R.st = 'hazir'; sonP = sonS = -1; el('sure').textContent = SURE; el('saat').style.setProperty('--p', 1); el('saat').classList.remove('az'); el('yuzde').textContent = '%0'; el('pb').style.transform = 'scaleX(0)'; el('rb').style.transform = 'scaleX(0)'; el('rn').textContent = RUTBE[R.rut]; ekran('oyun'); el('ipu').hidden = false; tempo(1); }
function hareket() { if (R.st === 'hazir') { R.st = 'oyna'; el('ipu').hidden = true; } }
function sonuc() {
  R.sonuc = 1; const p = Math.min(1, R.kaz ? 1 : R.ye / topV), ser = sp.tohum != null; let al = 0, rek = false; S.tur++; S.yut += R.n;
  if (ser) { const es = S.ser[sp.tohum] || 0; rek = p > es && es > 0; if (p > es) S.ser[sp.tohum] = +p.toFixed(4); const ks = Object.keys(S.ser); if (ks.length > 40) delete S.ser[ks[0]]; } else { al = Math.round((D.taban + D.odul * p ** .9) * (1 + D.kaz * S.up.kaz)) + R.ek; rek = p > S.rekor && S.rekor > 0; S.rekor = Math.max(S.rekor, p); }
  R.al = al; if (!R.kaz) cal.bitti(); const top = [...R.say].sort((a, b) => b[1] - a[1]).slice(0, 4);
  el('s-bas').textContent = R.kaz ? sp.ad + ' bitti!' : 'Süre doldu'; el('s-p').textContent = '%' + Math.floor(p * 100); el('s-rek').hidden = !rek; el('s-boy').textContent = RUTBE[R.rut]; el('s-n').textContent = ek(R.n); el('s-b').textContent = R.buyuk ? R.buyuk.t.label : 'Yok'; el('s-l').innerHTML = top.map(([t, n]) => `<li><b>${n}</b> ${t.label}</li>`).join('');
  el('s-al').hidden = ser; el('s-al').textContent = '+' + ek(al) + ' altın'; el('s-yeni').hidden = true;
  if (R.kaz && !ser) { // şehir bitti: sıradaki şehre geç, gelişim sıfırlanır
    const kapanan = sp.no, bagis = 60 + Math.min(240, kapanan * 20); S.no = kapanan + 1; S.up = bos().up; S.altin = bagis; S.rekor = 0; S.skin = kapanan; const y = tarif(S.no); el('s-al').textContent = `Yeni çerçeve kazandın. ${bagis} altınla yola çıkıyorsun.`; el('s-yeni').hidden = false; el('s-yeni').innerHTML = `<span class="onk">${onizle(kapanan)}</span><span>Sıradaki durak<b>${y.ad}</b><small>${y.alt}. Gelişimin sıfırlandı, yeni şehirde baştan büyüyorsun.</small></span>`; el('s-go').textContent = 'Yola çık'; }
  else { S.altin += al; el('s-go').textContent = ser ? 'Tekrar oyna' : 'Devam'; }
  el('s-baska').hidden = !ser; kaydet(); ekran('son');
}
function perde(f) { const p = el('perde'); p.classList.add('kap'); setTimeout(() => { f(); setTimeout(() => p.classList.remove('kap'), 60); }, 480); }
function eve(t) { perde(() => { yukle(t || (sp.tohum != null ? sp : tarif(S.no))); giy(); evCiz(); ekran('ev'); K.w = genis() * .8; }); }

// ---------- çerçeveler
export function cerceve(n) { if (!n) return { a: '#ffffff', b: '#1c1826', n: 0, tip: 0 }; const t = tarif(n), r = rng(t.seed + 99), p = t.pal, c = [p.tema, p.acc, p.accs[r() * p.accs.length | 0], '#ffffff']; return { a: c[r() * 3 | 0], b: r() < .5 ? '#ffffff' : c[(r() * 3 | 0)] === c[0] ? '#ffd23f' : '#1c1826', n: 8 + (r() * 4 | 0) * 4, tip: n <= 5 ? [1, 2, 5, 3, 4][n - 1] : 1 + (r() * 5 | 0), ad: t.ad }; }
function onizle(n) { const s = cerceve(n), N = s.tip === 4 ? 24 : s.tip ? s.n * 2 : 1, g = []; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283 + .01, f = s.tip === 4 ? `hsl(${i * 15} 80% 65%)` : i % 2 ? s.b : s.a, R1 = s.tip === 3 ? (i % 2 ? 20 : 23) : 22; if (N === 1) { g.push(`<circle cx="24" cy="24" r="22" fill="${f}"/>`); break; } g.push(`<path fill="${f}" d="M24 24L${24 + Math.cos(a) * R1} ${24 + Math.sin(a) * R1}A${R1} ${R1} 0 0 1 ${24 + Math.cos(b) * R1} ${24 + Math.sin(b) * R1}z"/>`); } return `<svg viewBox="0 0 48 48">${g.join('')}<circle cx="24" cy="24" r="16.500" fill="#0b0810"/></svg>`; }
function giy() { const s = cerceve(S.skin); uD.a.value.set(s.a); uD.b.value.set(s.b); uD.n.value = s.n; uD.tip.value = s.tip; }

// ---------- pencereler
function pencere(k) { cal.dugme(); el('pen').dataset.k = k; for (const e of document.querySelectorAll('.pk')) e.hidden = e.id !== 'p-' + k; el('pen').classList.add('on');
  if (k === 'yol') { const L = []; for (let i = 1; i < S.no + 4; i++) { const t = tarif(i), d = i < S.no ? 'ok' : i === S.no ? 'su' : 'yk'; L.push(`<li class="${d}" style="--c:${t.pal.tema}"><span>${i}</span><div><b>${d === 'yk' && i > 10 ? 'Bilinmeyen şehir' : t.ad}</b><small>${d === 'ok' ? 'Yutuldu' : d === 'su' ? `Buradasın${S.rekor ? ', en iyi %' + Math.floor(S.rekor * 100) : ''}` : i > 10 ? 'Varınca göreceksin' : t.alt}</small></div></li>`); } el('y-l').innerHTML = L.join('') + '<li class="yk son"><span>∞</span><div><b>Yol bitmiyor</b><small>10. şehirden sonra her durak yeni bir karışım.</small></div></li>'; el('y-l').querySelector('.su').scrollIntoView({ block: 'center' }); }
  if (k === 'cer') cerCiz(); if (k === 'kupon') { el('kd-d').hidden = true; el('kupon').value = ''; }
}
function cerCiz() { let h = ''; for (let i = 0; i < Math.min(S.no, 61); i++) h += `<button data-c="${i}" class="${S.skin === i ? 'se' : ''}">${onizle(i)}<small>${i ? tarif(i).ad : 'Sade'}</small></button>`; el('c-l').innerHTML = h + `<div class="bosc"><span>?</span><small>${tarif(S.no).ad}</small></div>`; }
function kodGir() { const i = el('kupon'), d = el('kd-d'), k = i.value.trim().replace(/İ/g, 'i').toLowerCase(); if (!k) { i.focus(); return; } const f = Object.hasOwn(KOD, k) && KOD[k]; d.hidden = false; d.classList.toggle('kotu', !f); if (!f) { cal.yok(); d.textContent = 'Bu kod geçerli değil.'; return; } d.textContent = f(); i.value = ''; i.blur(); cal.al(); kaydet(); evCiz(); }
const kapat = () => el('pen').classList.remove('on');
function serbest(n) { n = Math.max(1, Math.min(999999999, n | 0)); kapat(); eve(tarif(0, n)); }
function resim() { // paylaşım görseli: son kare + sonuç
  kamera(0); doldur(); rd.render(sc, cam); const c = document.createElement('canvas'), s = rd.domElement; c.width = 1080; c.height = 1350; const x = c.getContext('2d'), k = Math.max(1080 / s.width, 1350 / s.height); x.drawImage(s, (1080 - s.width * k) / 2, (1350 - s.height * k) * .1, s.width * k, s.height * k);
  const g = x.createLinearGradient(0, 700, 0, 1350); g.addColorStop(0, 'rgba(11,8,16,0)'); g.addColorStop(.55, 'rgba(11,8,16,.86)'); g.addColorStop(1, 'rgba(11,8,16,.96)'); x.fillStyle = g; x.fillRect(0, 700, 1080, 650); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '900 190px Unbounded'; x.fillText('%' + Math.floor(Math.min(1, R.kaz ? 1 : R.ye / topV) * 100), 60, 1150); x.font = '700 46px Rubik'; x.fillText(sp.ad + ' şehrinden bu kadarını 90 saniyede yuttum.', 66, 1222, 950); x.globalAlpha = .75; x.font = '500 36px Rubik'; x.fillText('Dipsiz · tassamet47.github.io/dipsiz', 66, 1284); return new Promise(f => c.toBlob(f, 'image/jpeg', .9));
}
function paylas() { const s = R.sonuc, ser = sp.tohum != null, u = location.origin + location.pathname + (ser ? '#s=' + sp.tohum : ''), p = s ? Math.floor(Math.min(1, R.kaz ? 1 : R.ye / topV) * 100) : 0, tx = s ? (ser ? `${sp.ad} şehrinin %${p} kadarını 90 saniyede yuttum. Aynı şehirde sen ne kadarını yutarsın?` : `${sp.no}. şehirde (${sp.ad}) her şeyin %${p} kadarını yuttum. Sen kaçıncı şehre kadar gidersin?`) : 'Küçücük bir delikle başla, 90 saniyede şehri yut.'; if (window.HG1X?.share) HG1X.share({ heading: s ? 'Sonucunu paylaş' : 'Dipsiz\'i paylaş', title: 'Dipsiz', text: tx, url: u, ...(s ? { image: resim(), filename: 'dipsiz.jpg' } : {}) }); else navigator.clipboard?.writeText(tx + ' ' + u); }

document.addEventListener('click', e => { const b = e.target.closest('button,[data-a]'); if (!b) return; uyan(); const a = b.dataset.a;
  if (b.dataset.u) { const k = b.dataset.u, f = fiyat(S.up[k]); if (S.sinirsiz ? S.up[k] >= ENUST : S.altin < f) { cal.yok(); b.classList.remove('yok'); void b.offsetWidth; b.classList.add('yok'); return; } if (!S.sinirsiz) S.altin -= f; S.up[k]++; cal.al(); kaydet(); sifirla(); evCiz(); el('ups').querySelector(`[data-u=${k}]`).classList.add('oldu'); return; }
  if (b.dataset.c) { S.skin = +b.dataset.c; kaydet(); giy(); cerCiz(); cal.al(); return; }
  if (a === 'basla') basla(); else if (a === 'kapat') { cal.dugme(); kapat(); } else if (a === 'bit') { if (R.st === 'hazir') { sifirla(); evCiz(); ekran('ev'); } else if (R.st === 'oyna') R.t = 0; }
  else if (a === 'devam') { cal.dugme(); if (sp.tohum != null) { perde(() => { sifirla(); basla(); }); } else eve(tarif(S.no)); } else if (a === 'baska' || a === 'rast') serbest(1 + Math.random() * 999999);
  else if (a === 'kodgir') kodGir(); else if (a === 'git') { const n = parseInt(el('kod').value.replace(/\D/g, ''), 10); n ? serbest(n) : el('kod').focus(); } else if (a === 'don') { history.replaceState(0, '', location.pathname); eve(tarif(S.no)); } else if (a === 'paylas') paylas();
  else if (a === 'ses') { S.ses ^= 1; ses(S.ses, S.muz); ayar(); kaydet(); } else if (a === 'muz') { S.muz ^= 1; ses(S.ses, S.muz); ayar(); kaydet(); } else if (a) pencere(a); });
el('pen').addEventListener('click', e => { if (e.target === el('pen')) kapat(); });
const ayar = () => { el('b-ses').textContent = 'Sesler: ' + (S.ses ? 'açık' : 'kapalı'); el('b-muz').textContent = 'Müzik: ' + (S.muz ? 'açık' : 'kapalı'); };
// girdi: ekranın herhangi bir yerinde sürükle, ya da klavye
let pp = null; const cv = el('oyun'), kol = el('kol'); // kol ekranın altında sabit durur, parmağın yönü hep kolun ortasına göre ölçülür
const kolOku = e => { const r = kol.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y), mx = 46; if (d > mx) { x *= mx / d; y *= mx / d; } const g = d < 8 ? 0 : Math.min(1, d / 34); if (g) hareket(); yon.x = d ? x / Math.min(d, mx) * g : 0; yon.z = d ? y / Math.min(d, mx) * g : 0; kol.firstElementChild.style.transform = `translate(${x}px,${y}px)`; };
cv.addEventListener('pointerdown', e => { if (pp || e.target.closest('button')) return; uyan(); if (e.pointerType === 'mouse') document.body.classList.add('fare'); else document.body.classList.remove('fare'); pp = { id: e.pointerId }; cv.setPointerCapture(e.pointerId); kol.classList.add('on'); kolOku(e); });
cv.addEventListener('pointermove', e => { if (pp && e.pointerId === pp.id) kolOku(e); });
const birak = e => { if (pp && e.pointerId === pp.id) { pp = null; yon.x = yon.z = 0; kol.classList.remove('on'); kol.firstElementChild.style.transform = ''; } }; cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
const tus = new Set(), TU = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
const tusla = () => { let x = 0, z = 0; for (const k of tus) { x += TU[k][0]; z += TU[k][1]; } const d = Math.hypot(x, z) || 1; yon.x = x / d; yon.z = z / d; if (x || z) hareket(); };
addEventListener('keydown', e => { if (e.target.matches?.('input')) { if (e.key === 'Enter') $(e.target.id === 'kupon' ? '[data-a=kodgir]' : '[data-a=git]').click(); else if (e.key === 'Escape') kapat(); return; } const k = e.key.toLowerCase(); if (TU[k]) { e.preventDefault(); if (document.body.dataset.e === 'oyun') { tus.add(k); tusla(); } } else if (k === 'escape') kapat(); });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (tus.delete(k)) tusla(); }); addEventListener('blur', () => { tus.clear(); if (!pp) yon.x = yon.z = 0; });

// ---------- denge ölçümü: bot oynar, çizim yapılmaz
function bot(up, bec = .7, tohum) { const y = S.up, ps = sp; S.up = { ...bos().up, ...up }; sifirla(); R.sim = 1; R.st = 'oyna'; let he = null, dus = 0; const dt = 1 / 30, iz = [];
  while (R.st === 'oyna') { dus -= dt; if (!he || he.st || dus < 0) { dus = 1.1 - bec * .6; let en = -1; he = null; const v = D.hiz * (R.r / .55) ** D.hu * (1 + D.hizA * S.up.hiz), kes = R.rg * SIG; for (const o of sh.objs) { if (o.st || o.s > kes) continue; const d = Math.hypot(o.x - R.x, o.z - R.z), q = Math.pow(o.v, .9) / (Math.max(0, d - R.rg) / v + .25) * (1 + Math.random() * (1 - bec) * 3); if (q > en) { en = q; he = o; } } } if (he) { const x = he.x - R.x, z = he.z - R.z, d = Math.hypot(x, z) || 1, g = Math.min(1, d / (R.rg * .5 + .3)) * (.75 + .25 * bec); yon.x = x / d * g; yon.z = z / d * g; } else yon.x = yon.z = 0; adim(dt); if (iz.length < (SURE - R.t) / 15) iz.push(+R.r.toFixed(1)); }
  const s = { p: +(R.ye / topV).toFixed(3), r: +R.r.toFixed(2), t: +R.t.toFixed(0), n: R.n, ek: R.ek, son: [R.x, R.z, he?.t.ad, he?.s, he?.x, he?.z].map(x => x?.toFixed ? +x.toFixed(1) : x).join(','), iz: iz.join(' ') }; yon.x = yon.z = 0; S.up = y; sifirla(); return s; }
function ekonomi(no, bec = .6, enc = 20) { // kaç turda biter?
  yukle(tarif(no)); const u = bos().up; let al = no > 1 ? 60 + Math.min(240, (no - 1) * 20) : 0; const L = []; for (let i = 1; i <= enc; i++) { const s = bot(u, bec); L.push(Math.round(s.p * 100)); if (s.p >= 1) break; al += Math.round((D.taban + D.odul * s.p ** .9) * (1 + D.kaz * u.kaz)) + s.ek; for (; ;) { const k = ['boy', 'hiz', 'istah', 'mik', 'kaz'].sort((a, b) => u[a] - u[b])[0]; if (al < fiyat(u[k])) break; al -= fiyat(u[k]); u[k]++; } } return { no, ad: sp.ad, obj: sh.objs.length, tur: L.length, yol: L.join(' '), up: Object.values(u).join('/') }; }

ses(S.ses, S.muz); ayar(); boyut(); el('kombo').textContent = KOMBO.toLocaleString('tr-TR');
const hs = location.hash.match(/s=(\d+)/); yukle(hs ? tarif(0, +hs[1]) : tarif(S.no)); giy(); evCiz(); ekran('ev'); K.w = genis() * .8; requestAnimationFrame(kare);
addEventListener('hashchange', () => { const m = location.hash.match(/s=(\d+)/); if (m) serbest(+m[1]); });
window.G = { ready: true, sahne: [sc, cam], D, bot, ekonomi, yukle, tarif, adim, kamera, doldur, get R() { return R; }, get S() { return S; }, get sh() { return sh; }, get K() { return K; }, dur: x => dur = x, ciz() { kamera(1); doldur(); rd.render(sc, cam); }, rd, yon, basla, sonuc, evCiz, eve, topV: () => topV, ort: () => [ort, kad] };
