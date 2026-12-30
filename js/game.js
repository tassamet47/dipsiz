import * as T from 'three';
import * as I from './ilerleme.js?v=17'; import { tanit } from './ek.js?v=17';
import { tarif, kur, zeminGeo, suru, rng, HUY, KOMBO } from './city.js?v=17';
import { M, B, TEMA } from './models.js?v=17';
import { Gorsel, Parcacik, hafifHepsi, ortamIsik, TUR, ortam, parcala, gurultu, koruyucu } from './gorsel.js?v=17';
import { cal, ses, uyan, sarki, vurus, tempo } from './audio.js?v=17';
const $ = s => document.querySelector(s), el = id => document.getElementById(id), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const KEY = 'dipsiz:v1', HEDEF = .86, SIG = .92; let SURE = 90, MU = null; // moddayken süre ve geliştirmeler geçici
const UPS = [['boy', 'Boy', 'Daha büyük başla'], ['hiz', 'Hız', 'Daha hızlı kay'], ['istah', 'İştah', 'Her lokmada daha çok büyü'], ['gaz', 'Püskürtme', 'Daha sert fırlat'], ['mik', 'Mıknatıs', 'Yakındakileri çek'], ['kaz', 'Kazanç', 'Daha çok altın']];
const RUTBE = ['Nokta', 'Kapak', 'Rögar', 'Kuyu', 'Çukur', 'Göçük', 'Obruk', 'Krater', 'Uçurum', 'Kara Delik'], RR = i => .55 * 1.4 ** i;
export const D = { hiz: 4.8, hu: .4, q: 162, boy: 1.075, istah: .14, hizA: .07, mik: .13, kaz: .18, odul: 420, taban: 25, fiyat: 32, artis: 1.36, guc: 3.2, gucA: .1, mol: .55 };
const bos = () => ({ no: 1, altin: 0, up: { boy: 0, hiz: 0, istah: 0, gaz: 0, mik: 0, kaz: 0 }, rekor: 0, tur: 0, top: 0, skin: 0, ses: 1, muz: 1, yut: 0, ser: {}, sinirsiz: 0, kol: 0, og: 0, yik: 0 });
let S; try { S = Object.assign(bos(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.up = Object.assign(bos().up, S.up); } catch { S = bos(); }
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
// Hediye kodları: küçük harfle yaz. Yeni kod = yeni satır, ne yapacağı işlevde; dönen yazı ekranda görünür.
const KOD = {
  test111: () => { S.sinirsiz = S.sinirsiz ? 0 : 1; return S.sinirsiz ? 'Sınırsız altın açıldı' : 'Sınırsız altın kapandı'; },
};
const ENUST = 40; // sınırsız altında seviye üst sınırı
const fiyat = n => Math.round(D.fiyat * D.artis ** n / 5) * 5;

// ---------- çizim düzeni
const tel = matchMedia('(pointer:coarse)').matches, rd = new T.WebGLRenderer({ canvas: el('cv'), antialias: false, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio || 1, 2); rd.shadowMap.enabled = true; rd.shadowMap.type = tel ? T.PCFShadowMap : T.PCFSoftShadowMap;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 400), hemi = new T.HemisphereLight('#fff', '#aaa', 1.7), sun = new T.DirectionalLight('#fff', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sc.add(hemi, sun, sun.target);
const U = { h: { value: new T.Vector3() }, hs: { value: new T.Vector3() }, hd: { value: 1 }, t: { value: 0 } };
Object.assign(U, { gece: { value: 0 }, islak: { value: 0 }, tur: { value: 0 }, sinir: { value: new T.Vector3() }, kopuk: { value: 1 } });
hafifHepsi(); let oR; const gor = new Gorsel(rd, tel ? 2 : 3), prt = new Parcacik(tel ? 700 : 1100), nz = { value: gurultu(rd) }; sc.add(prt.m);
// zemin: türüne göre dokulu PBR (0 çim/kum/kar, 1 yol, 2 kaldırım, 3 çizgi, 4 su, 5 yan yüz, 6 tahta)
const mZ = tel ? new T.MeshLambertMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
mZ.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uH: U.h, tN: nz, uT: U.t, uI: U.islak, uK: U.tur });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 fx;varying vec3 vW;varying float vK;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vK=fx.x;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vK;uniform vec3 uH;uniform sampler2D tN;uniform float uT,uI,uK;float zR;vec2 zN;').replace('void main() {', 'void main() {\nvec2 az=mix(cameraPosition,vW,cameraPosition.y/(cameraPosition.y-vW.y)).xz;if(distance(az,uH.xy)<uH.z)discard;zR=.9;zN=vec2(0.);')
    .replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p=vW.xz;vec2 pr=mat2(.8,.6,-.6,.8)*p;vec4 a=texture2D(tN,p*.0123),b=texture2D(tN,pr*.043+.3),c=texture2D(tN,mat2(.28,.96,-.96,.28)*p*.171);vec2 A=a.xy*2.-1.,Bn=b.xy*2.-1.,Cn=c.xy*2.-1.;vec3 k=diffuseColor.rgb;float K=floor(vK+.5);
if(K<.5){float g=a.b*.6+b.b*.4;
 if(uK<.5){k*=mix(vec3(.5,.7,.5),vec3(1.12,1.05,.72),smoothstep(.2,.8,g));k*=.82+.3*c.b;zN=Bn*.25+Cn*.35;zR=.95;}
 else if(uK<1.5){k*=mix(.74,1.06,g);float w=sin(p.x*3.+p.y*1.4+a.b*16.);k*=1.+.06*w;zN=Bn*.2+Cn*.15+vec2(cos(p.x*3.+p.y*1.4+a.b*16.))*.1;}
 else if(uK<2.5){k*=mix(vec3(.88,.93,1.),vec3(1.04),g);zN=Bn*.3+Cn*.06;zR=.55+.3*c.b;}
 else if(uK<3.5){k*=mix(.94,1.05,g);zR=.4;zN=Bn*.08;}
 else{vec2 q=p/2.4,f=abs(fract(q)-.5);float l=smoothstep(.485,.497,max(f.x,f.y));k*=mix(.9+.16*fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5),.55,l);zR=.42;}}
else if(K<1.5){k*=.84+.16*c.b+.22*(a.b-.5)+.08*(c.a-.5);k*=1.-.1*smoothstep(.62,.75,b.b);zN=Cn*.16;zR=mix(.86,mix(.62,.09,smoothstep(.45,.62,a.b*.6+b.b*.4)),uI);k*=1.-.35*uI;}
else if(K<2.5){vec2 q=p/.86;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5,g=abs(f);float l=smoothstep(.44,.49,max(g.x,g.y));k*=mix(.8+.14*fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5),.58,l);zN=sign(f)*smoothstep(.4,.47,g)*.35*(1.-l)+Cn*.08;zR=mix(.78,.35,uI);}
else if(K<3.5){k*=.92+.12*c.a;zR=.6;}
else if(K<4.5){vec2 w=texture2D(tN,p*.07+vec2(uT*.012,uT*.008)).xy+texture2D(tN,p*.13-vec2(uT*.01,-uT*.013)).xy-1.;zN=w*.4;zR=.06;k*=.6+.35*a.b;}
else if(K<5.5){float q=vW.y+a.b*.8;k*=.82+.18*sin(q*5.+b.b*4.)+.12*(c.b-.5);zR=.95;}
else{float q=fract(p.x*1.6);k*=.86+.2*fract(sin(floor(p.x*1.6)*91.7)*47.)-.35*smoothstep(.93,.98,q);zR=.8;}
diffuseColor.rgb=k;}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=zR;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vK<4.8||vK>5.2)normal=normalize((viewMatrix*vec4(normalize(vec3(zN.x,1.,zN.y)),0.)).xyz);');
};
const mN = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, shadowSide: T.DoubleSide });
mN.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uH: U.h, uHS: U.hs, uHD: U.hd, uG: U.gece, uT: U.t });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 fx;varying vec4 vM;varying float vF;varying float vD;varying float vP;uniform vec3 uH;uniform float uG,uT;')
    .replace('#include <color_vertex>', 'vColor=color*mix(vec3(1.),instanceColor,fx.x);float ve=fx.y;vP=0.;if(ve>1.9){ve-=2.;vP=1.;}vM=vec4(ve*mix(.55,3.2,uG),fx.z,fx.w,smoothstep(-.1,1.1,position.y));if(instanceColor.r>1.5){float g=dot(color,vec3(.4,.4,.2));vColor=mix(vec3(.95,.5,.08),vec3(1.,.78,.3),g);vM=vec4(.06,.24,1.,vM.w);vP=0.;}\nvF=step(uH.z*.98,distance(instanceMatrix[3].xz,uH.xy));')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nif(fx.z>.905&&fx.x>.5){vec3 o=instanceMatrix[3].xyz;float k=smoothstep(.4,2.2,position.y);transformed.xz+=vec2(sin(uT*1.3+o.x+position.y),cos(uT*1.1+o.z))*.05*k;}')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvD=gl_Position.w;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vM;varying float vF;varying float vD;varying float vP;uniform vec3 uHS;uniform float uHD,uG;')
    .replace('void main() {', 'void main() {\nif(vF>.5&&vD<uHD){float q=distance(gl_FragCoord.xy,uHS.xy)/uHS.z;if(q<1.){vec2 p=floor(mod(gl_FragCoord.xy,4.));float b=mod(p.x*2.+p.y*3.+floor(p.x*.5)*1.+floor(p.y*.5)*5.,8.)/8.;if(b>smoothstep(.55,1.,q))discard;}}')
    .replace('#include <color_fragment>', '#include <color_fragment>\nif(vP>.5)diffuseColor.rgb=mix(vec3(.2,.34,.46),diffuseColor.rgb,.12+.88*uG);diffuseColor.rgb*=.72+.28*vM.w;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.z;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vM.x*mix(1.,.12+.88*uG,vP);');
};
// deliğin önünü kapatmayan nesneler 'discard' içermeyen eşini kullanır: telefon GPU'su görünmeyen pikselleri baştan eler
const mNs = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, shadowSide: T.DoubleSide }); mNs.onBeforeCompile = s => { mN.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace(/if\(vF>\.5&&vD<uHD\)\{.*?discard;\}\}/, ''); }; mNs.customProgramCacheKey = () => 'sade';
const mK = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: T.DoubleSide }); mK.onBeforeCompile = s => { mN.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('if(vF>.5&&vD<uHD)', 'if(false)'); }; mK.customProgramCacheKey = () => 'kirik';
// gece ışık havuzları (lamba altı, far önü)
const ISIK = { lamba: [3.1, 0], fener: [2.4, 0], tabela: [2.2, 1], otomat: [1.9, 1], ramen: [3, 1], bufe: [2.4, 0], neonev: [4.2, 1], kristalagac: [1.8, 1], holo: [2, 1], kazan: [1.8, 2] }, mI_ = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { g: U.gece, h: U.h }, vertexShader: 'attribute vec3 ic;varying vec2 q;varying vec3 c;varying vec2 w;void main(){q=position.xz;c=ic;vec4 p=instanceMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec2 q;varying vec3 c;varying vec2 w;uniform float g;uniform vec3 h;void main(){float r=length(q);if(r>1.||distance(w,h.xy)<h.z)discard;float k=1.-r;gl_FragColor=vec4(c*k*k*.85*g,1.);}' });
const isk = (() => { const g = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), m = new T.InstancedMesh(g, mI_, 400); g.setAttribute('ic', new T.InstancedBufferAttribute(new Float32Array(1200), 3)); m.frustumCulled = false; m.count = 0; m.renderOrder = 5; sc.add(m); return m; })();
// ot demetleri
const otG = (() => { const p = [], c = []; for (let i = 0; i < 4; i++) { const a = i * 1.7, x = Math.cos(a) * .1, z = Math.sin(a) * .1, h = .2 + i * .035, ux = Math.sin(a) * .035, uz = -Math.cos(a) * .035; p.push(x - ux, 0, z - uz, x + ux, 0, z + uz, x * 2.4, h, z * 2.4); c.push(.7, .7, .7, 1.25); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g; })(), mO = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .95 });
mO.onBeforeCompile = s => { Object.assign(s.uniforms, { uH: U.h, uT: U.t }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uH;uniform float uT;varying float vh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 o=instanceMatrix[3].xz;vh=position.y*4.;transformed.x+=sin(uT*1.6+o.x*.6+o.y*.4)*position.y*.25;if(distance(o,uH.xy)<uH.z+.12)transformed*=0.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vh;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.62+.6*vh;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); };
let ot = null; function otKur() { // en üstteki çokgen çim ise demet dik
  if (ot) { sc.remove(ot); for (const m of ot.children) m.dispose(); ot = null; } if (U.tur.value > .5) return; const L = sh.zem.filter(z => z.c !== pal.cizgi).map(z => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of z.p) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return { z, a, b, c, d }; }).sort((a, b) => b.z.y - a.z.y), n = 7000, X = sh.bound.r || sh.bound.x, Z = sh.bound.r || sh.bound.z, r = rng(sp.seed + 3), KR = 11, H = new Map(); let k = 0; const C = new T.Color(), a4 = new T.Matrix4();
  for (let t = 0; t < n * 3 && k < n; t++) { const x = (r() * 2 - 1) * X, y = (r() * 2 - 1) * Z; let z = null; for (const q of L) { if (x < q.a || x > q.b || y < q.c || y > q.d) continue; let ic = false; const p = q.z.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) ic = !ic; if (ic) { z = q.z; break; } } if (!z || (z.c !== pal.zemin && z.c !== pal.zemin2)) continue; const s = .8 + r() * .9; a4.makeRotationY(r() * 6.28).scale(v3.set(s, s, s)).setPosition(x, z.y, y); k++; const hk = Math.floor(x / KR) + ',' + Math.floor(y / KR); if (!H.has(hk)) H.set(hk, []); H.get(hk).push([a4.clone(), C.set(z.c).multiplyScalar(.72 + r() * .3).clone()]); }
  // çim karelere bölünür, kameranın görmediği kare hiç çizilmez
  ot = new T.Group(); for (const L of H.values()) { const m = new T.InstancedMesh(otG, mO, L.length); L.forEach(([a, c], i) => { m.setMatrixAt(i, a); m.setColorAt(i, c); }); m.computeBoundingSphere(); m.receiveShadow = true; ot.add(m); } sc.add(ot);
}
// delik: iç duvar, taban, çerçeve
const hole = new T.Group(); sc.add(hole);
const uD = { a: { value: new T.Color('#fff') }, b: { value: new T.Color('#222') }, n: { value: 0 }, tip: { value: 0 }, t: U.t, p: { value: 0 }, ic: { value: new T.Color() }, yr: { value: new T.Color() }, tN: nz, uH: U.h };
// deliğin içi yalnız ağzından görünür (kenarda dibi denizin üstüne taşmasın)
const AGIZ = 'vec2 az=mix(cameraPosition,dw,cameraPosition.y/(cameraPosition.y-dw.y)).xz;if(distance(az,uH.xy)>uH.z*1.04)discard;';
const duv = new T.Mesh(new T.CylinderGeometry(1, .92, 1, 48, 1, true), new T.ShaderMaterial({ side: T.BackSide, uniforms: uD, vertexShader: 'varying float y;varying float x;varying float g;varying vec3 dw;void main(){dw=(modelMatrix*vec4(position,1.)).xyz;y=position.y+.5;x=-position.x;g=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;varying float x;varying float g;varying vec3 dw;uniform vec3 ic,yr,uH;uniform sampler2D tN;void main(){' + AGIZ + 'vec4 n=texture2D(tN,vec2(g*3.,y*.9));float q=(1.-y)*7.+n.b*1.4,m=fract(q);vec3 c=yr*(.55+.45*fract(sin(floor(q)*7.3)*43.))*(.8+.4*n.b)*(.8+.2*smoothstep(0.,.12,m));c*=pow(clamp(y,0.,1.),3.2)*(.75+.3*x);c+=ic*.3*pow(max(0.,1.-y),3.)*(.6+.4*n.b);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
const tab = new T.Mesh(new T.CircleGeometry(1, 40), new T.ShaderMaterial({ uniforms: uD, vertexShader: 'varying vec2 q;varying vec3 dw;void main(){dw=(modelMatrix*vec4(position,1.)).xyz;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;varying vec3 dw;uniform vec3 ic,uH;uniform float t;uniform sampler2D tN;void main(){' + AGIZ + 'float r=length(q),g=atan(q.y,q.x);float n=texture2D(tN,vec2(g/6.2832*2.+t*.03+(1.-r)*.7,r*.35-t*.04)).b;gl_FragColor=vec4(ic*(smoothstep(.35,.95,n)*.5*smoothstep(0.,.5,r)+.03)*(.4+.6*r),1.);\n#include <colorspace_fragment>\n}' })); tab.rotation.x = -Math.PI / 2;
const cer = new T.Mesh(new T.RingGeometry(.965, 1.2, 72, 1), new T.ShaderMaterial({ transparent: true, uniforms: uD, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform vec3 a,b;uniform float n,tip,t,p;void main(){float r=length(q),g=atan(q.y,q.x)/6.28318+t*.05,w=1.09+p*.06;vec3 c=a;float m=fract(g*n);
if(tip>.5&&tip<1.5)c=mix(a,b,step(.5,m));else if(tip>1.5&&tip<2.5)c=mix(a,b,1.-smoothstep(.028,.034,length(vec2((m-.5)*6.28*1.03/n,r-1.028))));else if(tip>2.5&&tip<3.5){c=b;w=1.06+p*.05+.11*abs(m-.5)*2.;c=mix(a,b,step(1.045,r));}else if(tip>3.5&&tip<4.5)c=.6+.4*cos(6.283*(g+vec3(0.,.33,.67)));else if(tip>4.5)c=mix(a,b,step(.5,fract(g*n+(r-1.)*5.)));
if(r>w)discard;float k=smoothstep(w,w-.012,r);if(r>w-.018)c=mix(c,vec3(1.),.35);gl_FragColor=vec4(c,k);\n#include <colorspace_fragment>\n}` })); cer.rotation.x = -Math.PI / 2;
hole.add(duv, tab, cer);
// gidilen yönü gösteren küçük ok, çerçevenin dışında
const ok = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([2.08, 0, 0, 1.28, 0, -.5, 1.28, 0, .5, 1.92, 0, 0, 1.36, 0, -.34, 1.36, 0, .34], 3)).setAttribute('color', new T.Float32BufferAttribute([0, 1].flatMap(c => Array(9).fill(c ? 1 : .01)), 3)), new T.MeshBasicMaterial({ vertexColors: true, depthFunc: T.LessEqualDepth, side: T.DoubleSide, transparent: true, opacity: 0, depthWrite: false })); ok.renderOrder = 6; hole.add(ok);
// dokunulan yeri gösteren halka
const isr = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: T.DoubleSide })); { const P = [], C = [], hk = (a, b, y, c) => { for (let i = 0; i < 40; i++) { const u = i / 20 * Math.PI, v = (i + 1) / 20 * Math.PI, q = (r, t) => { P.push(Math.cos(t) * r, y, Math.sin(t) * r); C.push(c, c, c); }; q(a, u); q(b, u); q(b, v); q(a, u); q(b, v); q(a, v); } }; hk(.7, 1.08, 0, .02); hk(.78, 1, .001, 1); isr.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); isr.geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3)); } isr.renderOrder = 7; isr.frustumCulled = false; isr.visible = false; sc.add(isr);
// dış yüzey + hava
const dis = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshStandardMaterial({ depthWrite: false, roughness: .1, metalness: 0 })); dis.material.onBeforeCompile = s => { Object.assign(s.uniforms, { tN: nz, uT: U.t, uS: U.sinir, uKo: U.kopuk }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform sampler2D tN;uniform float uT,uKo;uniform vec3 uS;').replace('#include <color_fragment>', `#include <color_fragment>
vec4 d1=texture2D(tN,vW*.018+vec2(uT*.004,uT*.003)),d2=texture2D(tN,vW*.05-vec2(uT*.006,-uT*.005));float kn=uS.z>.5?length(vW)-uS.x:max(abs(vW.x)-uS.x,abs(vW.y)-uS.y);diffuseColor.rgb*=.68+.4*d1.b+.35*exp(-max(kn,0.)*.09);float kf=kn-2.2+d2.b*2.6+sin(uT*.5+d1.b*9.)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),smoothstep(1.5,.3,abs(kf))*.4*uKo);`).replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(vec3((d1.x+d2.x-1.)*.35,1.,(d1.y+d2.y-1.)*.35)),0.)).xyz);'); }; 
// telefonda denizin şehir altında kalan görünmez kısmı hiç çizilmez
const denizKes = b => { if (!tel) return; const s = new T.Shape([[-450, -450], [450, -450], [450, 450], [-450, 450]].map(p => new T.Vector2(...p))), h = new T.Path(), r = b.r * .93; if (b.r) h.absarc(0, 0, r, 0, Math.PI * 2); else { const x = b.x * .93, z = b.z * .93; h.moveTo(-x, -z); h.lineTo(-x, z); h.lineTo(x, z); h.lineTo(x, -z); h.closePath(); } s.holes.push(h); dis.geometry.dispose(); dis.geometry = new T.ShapeGeometry(s, 24); };
dis.renderOrder = -10; dis.rotation.x = -Math.PI / 2; dis.position.y = -6; sc.add(dis);
const pt = (n, s) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); g.setAttribute('position', new T.BufferAttribute(a, 3)); return new T.Points(g, s); };
const uW = { t: U.t, c: { value: new T.Color() }, c2: { value: new T.Color() }, o: { value: new T.Vector3() }, k: { value: 10 }, v: { value: new T.Vector3() }, s: { value: 1 }, e: { value: 0 }, z: { value: 1 } };
const hava = pt(240, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uW, vertexShader: 'uniform vec3 o,v;uniform float k,t,s,z;varying float r;varying float bl;void main(){r=fract(position.x*91.7);vec3 b=vec3(1.7,1.,1.9);vec3 q=position+v*t*(.7+.6*r)/b;q.x+=sin(t*(.6+r)+r*40.)*.02;q=fract(q-o/(k*b))-.5;vec3 w=q*k*b+o;w.y=(q.y+.5)*k*.9;bl=.5+.5*sin(t*3.+r*60.);vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*z*(.6+.8*r);}', fragmentShader: 'uniform vec3 c,c2;uniform float e;varying float r;varying float bl;void main(){vec2 q=gl_PointCoord-.5;if(e>2.5&&r<.62)discard;float d=e>2.5?abs(q.x+q.y*.7)*1.9+abs(q.y)*.9:e>1.5?abs(q.x)*8.:length(q);if(d>.5)discard;gl_FragColor=vec4(mix(c,c2,step(.5,r)),e>.5&&e<1.5?bl:e>1.5&&e<2.5?.4:.85);\n#include <colorspace_fragment>\n}' })); hava.frustumCulled = false; sc.add(hava);
const nokta = pt(260, new T.PointsMaterial({ size: 2, sizeAttenuation: false, depthWrite: false })); nokta.renderOrder = -9; nokta.position.y = -5.7; sc.add(nokta);
const HV = { kar: ['#fff', '#fff', [.6, -2.4, .3], 7, 0], yagmur: ['#bfe0ff', '#8fc4ff', [1, -26, 0], 16, 2], yaprak: ['#ffb02e', '#ffe08a', [2.4, -1.2, .8], 6, 3], ates: ['#ffe066', '#b4ff8a', [.3, .25, .2], 5, 1], konfeti: ['#ff6fa8', '#5ccff0', [.4, -2, .3], 5, 3], kivilcim: ['#fff', '#c58bff', [.1, .15, .1], 4, 1], toz: ['#ffe9bd', '#fff4d6', [5, -.3, 1], 3, 0] };

// ---------- şehir kurulumu
let sh, zm, isikli = [], inst = [], egri, topV, W = 11, pal, sp, gosterge;
const guc = [];
function kurEgri(objs) { // yarıçap -> gereken kütle; her tohumda yiyecek hep yeter
  const o = objs.map(a => [a.s / SIG, a.v]).sort((a, b) => a[0] - b[0]), mx = o.at(-1)[0] * 1.3, r = [], C = []; let i = 0, c = 0; for (let R = .45; R < mx * 1.06; R *= 1.05) { while (i < o.length && o[i][0] <= R) c += o[i++][1]; r.push(R); C.push(c); }
  // her boyda büyüme süresi yaklaşık sabit: gereken kütle = o boyda saniyede yutulabilecek kütle × D.q
  const n = [], h = 9, Al = sh.bound.r ? Math.PI * sh.bound.r ** 2 : 4 * sh.bound.x * sh.bound.z, dl = Math.log(1.05); let top = 0; for (let k = 0; k < r.length; k++) { let s = 0, w = 0; for (let j = -h; j <= h; j++) { const q = clamp(k + j, 0, r.length - 1); s += Math.log(C[q] + 1); w++; } const ct = Math.exp(s / w); top += D.q * dl * ct / Al * 2 * (r[k] + .35) * D.hiz * (r[k] / .55) ** D.hu; n.push(Math.min(top, C[k] * .72 + .2)); if (k) n[k] = Math.max(n[k], n[k - 1] * 1.01 + .02); }
  return { r, n };
}
const ara = (x, X, Y) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x < X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y.at(-1) + (x - X.at(-1)) / X.at(-1) * Y.at(-1) * .06; };
function yukle(t) {
  for (const m of inst) { sc.remove(m); m.dispose(); } inst = []; if (sh) for (const t of sh.types) { t.geo.dispose(); t.yk?.dispose(); t.par?.forEach(p => { sc.remove(p.m); p.geo.dispose(); p.m.dispose(); }); } kirik.length = 0; prt.sifirla(); kuyruk.length = 0; if (zm) { sc.remove(zm); zm.geometry.dispose(); }
  sp = t; sh = kur(sp); pal = sp.pal; const A = guc.length ? guc : (guc.push(...['g_turbo', 'g_miknatis', 'g_dev'].map(k => { const b = new B(2, pal, .3, .2); M[k][2](b, pal); const m = new T.Mesh(b.geo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .2, emissive: '#fff', emissiveIntensity: .12 })); m.visible = false; m.castShadow = true; sc.add(m); return m; })), guc);
  zm = new T.Mesh(zeminGeo(sh), mZ); zm.receiveShadow = true; zm.frustumCulled = false; zm.renderOrder = 1; /* nesneler önce: arkalarında kalan zemin boyanmaz */ sc.add(zm);
  sh.moloz = [0, 1, 2].map(i => { const ya = d => { const b = new B(d, pal, .8, 0); if (i === 0) { b.box(0, 0, 0, 1.1, .8, .5, '#ffffff', { t: 1 }); b.box(.12, .22, .22, .42, .4, .12, pal.trim); b.box(.12, .27, .25, .3, .3, .12, pal.glass); } else if (i === 1) { b.box(-.2, 0, .1, .62, .42, .5, '#ffffff', { t: 1 }); b.box(.32, 0, -.12, .5, .34, .46, pal.stone); b.box(.02, .36, 0, .52, .34, .42, '#ffffff', { t: 1 }); } else { b.box(0, 0, 0, 1.2, .3, .7, pal.roof?.[0] || pal.trim); b.box(-.1, .28, .05, .7, .3, .5, '#ffffff', { t: 1 }); } return b.geo(); }, geo = ya(1), t = { ad: 'moloz' + i, label: 'Moloz', geo, yakin: () => ya(2), s: .85, f: .8, h: .75, c: [[1, 1, 1]], mol: 1 }; sh.types.push(t); return t; });
  const say = new Map(); for (const o of sh.objs) say.set(o.t, (say.get(o.t) || 0) + 1);
  for (const t of sh.types) { const m = new T.InstancedMesh(t.geo, mNs, t.mol ? 260 : Math.max(1, say.get(t) || 0)); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(m.count * 3), 3); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; t.m = m; t.br = Math.hypot(t.f / .9, t.h / 2); inst.push(m); sc.add(m); }
  for (const o of sh.objs) mat(o); isikli = pal.night > .3 ? sh.objs.filter(o => ISIK[o.t.ad] || o.mv?.t === 'a') : [];
  egri = kurEgri(sh.objs); for (const o of sh.objs) o.w = o.s ** 1.15; topV = sh.objs.reduce((a, o) => a + o.w, 0) * HEDEF;
  isikKur(); otKur(); for (const t of sh.types) { kuyruk.push(() => t.yk = t.yakin()); if (YIKIL.has(t.ad)) kuyruk.push(() => parcaKur(t)); }
  dis.material.color.set(pal.dis); denizKes(sh.bound); U.sinir.value.set(sh.bound.r || sh.bound.x, sh.bound.r || sh.bound.z, sh.bound.r ? 1 : 0); nokta.material.color.set(pal.dis).lerp(new T.Color('#fff'), .5); const B2 = Math.max(sh.bound.r || 0, sh.bound.x || 0) * 3.4; nokta.scale.set(B2, 1, B2); nokta.position.x = nokta.position.z = -B2 / 2;
  const h = HV[sp.hava]; hava.visible = !!h; if (h) { uW.c.value.set(h[0]); uW.c2.value.set(h[1]); uW.v.value.set(...h[2]); uW.s.value = h[3]; uW.e.value = h[4]; }
  document.documentElement.style.setProperty('--t', pal.tema); document.documentElement.style.setProperty('--d', pal.dis); document.querySelector('meta[name=theme-color]').content = pal.dis; document.body.classList.toggle('gece', pal.night > .5);
  sarki(rng(sp.seed + 5), pal.night > .5); sifirla();
}
// ışık, gökyüzü yansıması ve renk ayarı: hepsi şehrin paletinden
const YIKIL = new Set(Object.values(TEMA).flatMap(t => [...t.ev, ...t.bu, ...t.or, t.si])), kirik = [], kuyruk = [], ISIT = 2, GY = new T.Vector3(-.9, 1.9, .55).normalize(); let env, isit = ISIT;
function isikKur() {
  const ge = pal.night, c = x => new T.Color(x), w = c('#fff'), hs = {}, z = c(pal.zemin).getHSL(hs), P = sp.parca; U.gece.value = ge; U.kopuk.value = ge < .3 && z.l > .3 && P.sokak !== 'col' ? 1 : 0; U.islak.value = sp.hava === 'yagmur' ? 1 : ge > .7 && P.sokak === 'neon' ? .7 : 0;
  U.tur.value = P.sokak === 'neon' || P.sokak === 'uzay' && ge < .4 && hs.s < .1 ? 4 : z.s > .2 && z.h > .19 && z.h < .47 ? 0 : z.l > .8 && z.h > .5 && z.h < .68 ? 2 : P.sokak === 'seker' ? 3 : 1;
  env?.dispose(); env = ortam(rd, oR = { ust: c(pal.sky).lerp(c(ge > .5 ? '#1b2350' : '#5aa5ee'), .45).multiplyScalar(ge > .5 ? .55 : .8), ufuk: c(pal.sky).lerp(w, ge > .5 ? .06 : .5).multiplyScalar(ge > .5 ? .9 : 1.05), yer: c(pal.gnd).lerp(c(pal.zemin), .5).multiplyScalar(.5), gun: pal.sun, yon: GY, gunG: ge > .5 ? 6 : 16, bulut: ge > .5 ? .12 : .4 }); sc.environment = env.texture; sc.environmentIntensity = ge > .5 ? 1.25 : .5; ortamIsik(sc, oR, sc.environmentIntensity);
  hemi.color.set(pal.sky).lerp(w, .4); hemi.groundColor.set(pal.gnd); hemi.intensity = pal.amb * (ge > .5 ? .42 : .1); sun.color.set(pal.sun); sun.intensity = pal.sunI * (ge > .5 ? .8 : 1.3);
  Object.assign(gor.a, { bloom: ge > .5 ? 1.05 : .5, esik: ge > .5 ? .95 : 1.25, poz: ge > .5 ? 1.12 : .86, doy: ge > .5 ? 1.1 : 1.03, kon: ge > .5 ? .16 : .3, kar: .2, sis: c(pal.sky).lerp(c(pal.dis), ge > .5 ? .5 : .15).multiplyScalar(ge > .5 ? .8 : .95), gun: c(pal.sun).multiplyScalar(ge > .5 ? .35 : .8), vol: .75, dip: c(ge > .5 ? '#241a5c' : '#16305c'), dipK: .22, tepe: c('#ffb45c'), tepeK: ge > .5 ? .02 : .07, dY: -6 }); prt.u.gun.value.copy(sun.color).multiplyScalar(ge > .5 ? .55 : 1); uD.yr.value.set(pal.yan).lerp(c(pal.zemin), .25);
}
function parcaKur(t) { const n = Math.min(tel ? 9 : 14, 6 + Math.round(t.s * 2.2)) + (t.s > 4 ? tel ? 3 : 8 : 0), P = parcala(t.geo, n, rng(t.ad.length * 77 + 5), pal.stone); for (const p of P) { p.m = new T.InstancedMesh(p.geo, mK, 5); p.m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(15), 3); p.m.castShadow = true; p.m.receiveShadow = true; p.m.frustumCulled = false; p.m.visible = false; sc.add(p.m); } t.par = P; }
// yıkım: bina parçalanır, alttan başlayarak deliğe dökülür
function yik(o) {
  const t = o.t; if (!t.par || kirik.filter(k => k.o.t === t).length >= 5 || kirik.length >= (tel ? 7 : 16)) return false; const c = Math.cos(o.ry), s = Math.sin(o.ry), L = t.par.map(p => { const lx = p.x * o.sc, lz = p.z * o.sc; return { p, dx: o.x - R.x + lx * c + lz * s, dz: o.z - R.z - lx * s + lz * c, y: p.y * o.sc, vy: 0, b: p.y / t.h * .42 + Math.random() * .08, rx: 0, rz: 0, wx: (Math.random() - .5) * 3.2, wz: (Math.random() - .5) * 3.2, ry: o.ry, hd: Math.random() }; }); kirik.push({ o, L, t: 0 }); return true;
}
function yikAdim(dt) {
  const r = R.rg; for (const k of kirik) { k.t += dt; let v = 0; const o = k.o; if (k.dis) { for (const q of k.L) { q.vy -= 15 * dt; q.dx += q.vx * dt; q.dz += q.vz * dt; q.y += q.vy * dt; const pr = q.p.r * o.sc * .35; if (q.y < pr) { q.y = pr; q.vy *= -.25; q.vx *= .6; q.vz *= .6; q.wx *= .5; q.wz *= .5; } q.rx += q.wx * dt; q.rz += q.wz * dt; q.k = clamp((1.15 - k.t) / .45, 0, 1); } if (k.t > 1.15) k.son = 1; continue; } for (const q of k.L) { if (q.ol) continue; v = 1; if (k.t < q.b) continue; const pr = q.p.r * o.sc; q.vy += (13 * Math.sqrt(Math.max(o.s, .5)) + r * 1.6) * dt; q.y -= q.vy * dt; const u = Math.hypot(q.dx, q.dz) || 1, h = Math.max(0, r - pr * .8) * (.35 + .6 * q.hd), n = u > h ? lerp(u, h, 1 - Math.exp(-dt * 7)) : u; q.dx *= n / u; q.dz *= n / u; q.rx += q.wx * dt; q.rz += q.wz * dt; if (!q.tz && q.y < pr * .6) { q.tz = 1; if (Math.random() < .5) toz(R.x + q.dx, R.z + q.dz, pr, 1); } if (q.y < -r * 2.4 - 2 - pr) q.ol = 1; } if (!v) k.son = 1; } for (let i = kirik.length - 1; i >= 0; i--) if (kirik[i].son) kirik.splice(i, 1);
}
// parçacıklar
const cT = new T.Color(), cP = new T.Color(), rs = () => Math.random() - .5;
function toz(x, z, b, n) { cT.set(pal.zemin).lerp(cP.set('#fff'), .6).multiplyScalar(.95); for (let i = 0; i < n; i++) prt.at(TUR.duman, x + rs() * b, .15 * b, z + rs() * b, rs() * b * 1.6, (.5 + Math.random()) * b * .9, rs() * b * 1.6, .9 + Math.random() * .8, b * (1.1 + Math.random() * .9), cT, 0, 2.2); }
function yutEfekt(o) {
  const r = R.rg, k = o.s / r, az = tel ? .75 : 1, d = Math.hypot(o.dx, o.dz) || 1, x = R.x + o.dx / d * r * .9, z = R.z + o.dz / d * r * .9; if (k > .3) { const n = Math.ceil((2 + k * 12) * az); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; toz(k > .6 ? R.x + Math.cos(a) * r * 1.05 : x, k > .6 ? R.z + Math.sin(a) * r * 1.05 : z, o.s * .55, 1); } }
  if (k > .2) { const n = Math.ceil((3 + k * 9) * az); cT.setRGB(...o.c); if (o.altin) cT.set('#ffc93c'); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; prt.at(o.altin ? TUR.isik : TUR.parca, x + rs() * o.s, o.t.h * o.sc * Math.random() * .7 + .1, z + rs() * o.s, Math.cos(a) * o.s * 2.4, (1.5 + Math.random() * 2) * Math.sqrt(o.s + .2) * 1.5, Math.sin(a) * o.s * 2.4, .7 + Math.random() * .5, o.s * (.1 + Math.random() * .12) + .04, i % 3 ? cT : cP.set(pal.trim), -12, 1.4); } }
}
function buyuEfekt() { const n = tel ? 28 : 40, r = R.rg; for (let i = 0; i < n; i++) { const a = i / n * 6.283; prt.at(TUR.isik, R.x + Math.cos(a) * r * 1.1, .1, R.z + Math.sin(a) * r * 1.1, Math.cos(a + 1.2) * r * .9, r * (1 + Math.random() * 1.2), Math.sin(a + 1.2) * r * .9, 1 + Math.random() * .6, r * .13, i % 2 ? uD.a.value : cP.set(pal.acc), 0, 1.2); } }
// telefonda gölge haritası iki karede bir yenilenir (matrisi de onunla beklediği için gölge kaymaz)
let gK = 0; const ciz = () => { if (tel) { rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = !(gK++ & 1) || isit > 0; } gor.ciz(sc, cam, sun); };
const eu = new T.Euler(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), ax = new T.Vector3(), Yv = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), v3 = new T.Vector3(), v4 = new T.Vector3();
function mat(o) { q1.setFromAxisAngle(Yv, o.ry); if (o.eg) { ax.set(o.ex, 0, o.ez); q2.setFromAxisAngle(ax, o.eg); q1.premultiply(q2); } const k = o.sc * (o.kc ?? 1); m4.compose(v3.set(o.x, o.y, o.z), q1, v4.set(k, k, k)); (o.m ||= new Float32Array(16)).set(m4.elements); }

// ---------- tur
let R; // çalışan tur
const seviye = k => MU ? MU[k] || 0 : sp.tohum != null ? 4 : S.up[k] + I.yet(k);
function sifirla() {
  const r0 = .55 * D.boy ** seviye('boy');
  R = { st: 'ev', x: sh.bas[0], z: sh.bas[1], vx: 0, vz: 0, r: r0, rg: r0, r0, m: ara(r0, egri.r, egri.n), ye: 0, n: 0, t: SURE, seri: 0, ss: 0, ek: 0, bs: 0, bsT: 0, altin: 0, buyuk: null, rut: rutbe(r0), g: { turbo: 0, mik: 0, dev: 0 }, gi: 0, gg: [], kam: 0, p: 0, kar: [], mer: [], yik: 0, seriY: 0, molY: 0, esn: 0, ev: 0 };
  sh.objs = sh.objs.filter(o => !o.mol); for (const o of sh.objs) { o.hs = o.eb = o.vr = 0; if (o.st || o.eg || o.y || o.kay) { o.st = 0; o.y = 0; o.eg = 0; o.x = o.x0; o.z = o.z0; o.kc = 1; o.kay = 0; o.cek = 0; o.ol = 0; mat(o); } o.ol = 0; }
  for (const g of guc) g.visible = false;
  
}
const rutbe = r => { let i = 0; while (i < RUTBE.length - 1 && r >= RR(i + 1)) i++; return i; };
const yon = { x: 0, z: 0 };
const huy = () => sp.huy;
// Karın: yutulan iri üç parça deliğin içinde döner. Büyük bir şeye dokununca en irisi ona fırlar, bina parçalanır, parçaları yutulur.
const KAR = 3, sert = o => o.s * D.guc * (1 + D.gucA * seviye('gaz')), can = o => .9 * o.s ** .75 - (o.hs || 0);
function karnaAl(o) { if (o.s < R.rg * .36) return false; if (R.kar.length >= KAR) { const k = R.kar.reduce((a, b) => b.s < a.s ? b : a); if (k.s >= o.s) return false; R.kar.splice(R.kar.indexOf(k), 1); k.ol = 1; } R.kar.push(o); return true; }
function firlat(h) {
  if (R.st !== 'oyna' || !h || h.ol || h.st) return false; const m = R.kar.filter(o => o.st === 4 || o.t0 > .12).sort((a, b) => b.s - a.s)[0]; if (!m) return false; R.kar.splice(R.kar.indexOf(m), 1);
  const x = h.x - R.x, z = h.z - R.z, d = Math.hypot(x, z) || 1, ux = x / d, uz = z / d; m.st = 5; m.kc = 1; m.ol = 0; R.mer.push({ o: m, h, t: 0, T: clamp(d / (16 + R.rg * 7), .24, .6), x0: R.x, z0: R.z, y0: -R.rg * .4, y1: Math.max(.2, h.t.h * h.sc * .42), ux, uz, d, g: S.og < 2 && !R.sim ? Math.max(sert(m), can(h) + .01) : sert(m), n: 0, yol: 0 }); R.ev = -1; R.p = 1; R.atis = (R.atis || 0) + 1;
  if (!R.sim) { cal.firlat(m.s); navigator.vibrate?.(14); cP.set(pal.zemin); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; toz(R.x + Math.cos(a) * R.rg, R.z + Math.sin(a) * R.rg, R.rg * .4, 1); } } return true;
}
function merAdim(dt) {
  for (const q of R.mer) { const o = q.o; q.t += dt; o.ry += dt * 9; o.eg = Math.sin(q.t * 11) * .5; o.ex = q.uz; o.ez = -q.ux;
    if (!q.n && !q.bos) { const u = Math.min(1, q.t / q.T); if (q.h.ol) q.bos = 1; o.x = lerp(q.x0, q.h.x, u); o.z = lerp(q.z0, q.h.z, u); o.y = lerp(q.y0, q.y1, u) + Math.sin(u * Math.PI) * (.8 + q.d * .2); if (u >= 1) vur(q, q.h); }
    else { const v = (16 + R.rg * 7) * dt; q.yol += v; o.x += q.ux * v; o.z += q.uz * v; o.y = Math.max(.15, o.y - v * .12); const e = o.s * .5; for (const h of sh.objs) { if (h.st || h.ol || h.mol || h.s < R.rg * .8) continue; const dx = h.x - o.x, dz = h.z - o.z, m = h.f * .8 + e; if (dx * dx + dz * dz < m * m) { vur(q, h); if (q.bit) break; } } if (q.yol > 7 + R.rg * 5 || !sh.icinde(o.x, o.z)) q.bit = 1; }
    if (q.bit) { o.ol = 1; if (!R.sim) toz(o.x, o.z, o.s * .6, 4); if (q.n > 1) { const p = q.n * 2; R.ek += p; if (!R.sim) yazi(`Tek atışta ${q.n}! +${p}`, 'al'); } } else mat(o); }
  R.mer = R.mer.filter(q => !q.bit);
}
function vur(q, h) { const c = can(h); if (q.g >= c) { q.g -= c; q.n++; kir(h, q.ux, q.uz); if (q.g < R.rg * .3) q.bit = 1; } else { const u = Math.min(.9 - (h.vr || 0), q.g / (.9 * h.s ** .75) * .6); if (u > .02) { dok(h, 3, u, -q.ux, -q.uz); h.vr = (h.vr || 0) + u; } h.hs = (h.hs || 0) + q.g; h.eb = .13 * h.hs / h.s ** .75; h.eg = h.eb; h.ex = q.uz; h.ez = -q.ux; mat(h); q.bit = 1; if (!R.sim) { cal.patla(h.s * .5); toz(q.o.x, q.o.z, h.s * .3, 6); parcaSac(h, 8); yazi(q.n ? '' : 'Çatladı!'); } } }
function parcaSac(o, n) { cT.setRGB(...o.c); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = o.s * (1 + Math.random() * 1.6); prt.at(TUR.parca, o.x + rs() * o.s, o.t.h * o.sc * Math.random() * .8 + .1, o.z + rs() * o.s, Math.cos(a) * v, 2 + Math.random() * o.s * 2.2, Math.sin(a) * v, .8 + Math.random() * .6, o.s * (.05 + Math.random() * .08) + .05, i % 3 ? cT : cP.set(pal.trim), -13, 1.2); } }
function kir(o, ux, uz) { // bina yıkılır, kırıntısı çevresine dökülür
  const r = R.rg, var_ = sh.objs.reduce((a, q) => a + (q.mol && !q.ol ? 1 : 0), 0), n = Math.min(clamp(Math.round(5 + 2.2 * o.s / r), 5, 13), Math.max(3, 240 - var_)); o.ol = 1; o.st = 6; R.yik++; R.ek += 1 + Math.round(o.s * .6);
  if (o.altin) R.ek += 2 + Math.round(o.s * 3); dok(o, n, 1 - (o.vr || 0), ux, uz);
  if (R.sim) return; cal.patla(o.s); navigator.vibrate?.(o.s > r * 1.6 ? [20, 20, 34] : 18); toz(o.x, o.z, o.s * .7, tel ? 8 : 14); parcaSac(o, tel ? 14 : 24); if (YIKIL.has(o.t.ad)) dagit(o, ux, uz); yazi(o.t.label + '!', '', o);
}
function dok(o, n, pay, ux, uz) { const r = R.rg; // pay: binanın dökülen oranı
  for (let i = 0; i < n; i++) { const t = sh.moloz[Math.random() * 3 | 0], s = r * (.32 + Math.random() * .34), a = i / n * 6.283 + Math.random() * .5, az = pay < 1 && !o.ol, q = az ? r * 1.6 * Math.random() : Math.min(o.f, r * 5) * (.35 + Math.random() * .9), it = o.f * (az ? 1.15 : .3); let x = o.x + Math.cos(a) * q + ux * it, z = o.z + Math.sin(a) * q + uz * it; for (let k = 0; k < 5 && !sh.icinde(x, z, s); k++) { x *= .92; z *= .92; }
    sh.objs.push({ t, mol: 1, x: o.x + rs() * o.s, z: o.z + rs() * o.s, y: 0, y0: o.t.h * o.sc * (.15 + Math.random() * .6), ry: Math.random() * 6.28, sc: s / t.s, s, f: s, c: o.c, st: 3, t0: 0, T: .45 + Math.random() * .3, x0: x, z0: z, v: o.v * D.mol * pay / n, w: o.w * pay / n, ex: Math.random(), ez: Math.random(), eg: 0, fx: o.x + rs() * o.s, fz: o.z + rs() * o.s }); }
}
function dagit(o, ux, uz) { const t = o.t; if (!t.par || kirik.filter(k => k.o.t === t).length >= 5) return; const c = Math.cos(o.ry), s = Math.sin(o.ry); kirik.push({ o, dis: 1, t: 0, L: t.par.map(p => { const lx = p.x * o.sc, lz = p.z * o.sc, dx = lx * c + lz * s, dz = -lx * s + lz * c, v = 1 + o.s * .5; return { p, dx, dz, y: p.y * o.sc, vx: (dx / o.s * 1.4 + ux * 1.2 + rs()) * v, vz: (dz / o.s * 1.4 + uz * 1.2 + rs()) * v, vy: 1 + Math.random() * 3 * Math.sqrt(o.s), rx: 0, rz: 0, wx: rs() * 7, wz: rs() * 7, ry: o.ry, k: 1 }; }) }); }
const hedefBul = (yx, yz) => { let en = 1e9, h = null; const g = Math.max(0, ...R.kar.map(sert)); for (const o of sh.objs) { if (o.st || o.ol || o.mol || o.s <= R.rg * SIG || o.mv) continue; const x = o.x - R.x, z = o.z - R.z, d = Math.hypot(x, z); if (d > K.w * .55) continue; let q = d + (can(o) > g ? 6 + o.s : 0); if (yx || yz) q *= 2 - (x * yx + z * yz) / d; if (q < en) { en = q; h = o; } } return h; };
function yut(o) {
  o.st = 1; o.vy = 0; o.t0 = 0; o.dx = o.x - R.x; o.dz = o.z - R.z; const d = Math.hypot(o.dx, o.dz) || 1; o.ex = -o.dz / d; o.ez = o.dx / d; o.kd = d;
  R.n++; R.ye += o.w; R.m += o.v * (1 + D.istah * seviye('istah')); R.seri = R.ss > 0 ? R.seri + 1 : 0; R.ss = .55; const kr = karnaAl(o); if (o.mol) R.molY++; if (o.altin) { R.ek += 2 + Math.round(o.s * 3); yazi('+' + (2 + Math.round(o.s * 3)), 'al'); }
  if (!o.mol && (!R.buyuk || o.s > R.buyuk.s)) R.buyuk = o; if (!o.mol && o.s > R.rg * .62) { R.bs = R.bsT > 0 ? Math.min(5, R.bs + 1) : 1; R.bsT = 5; const bo = R.bs >> 1; R.ek += bo; if (!R.sim) yazi(o.t.label + '!' + (bo ? ` +${bo}` : '')); } R.p = Math.min(1, R.p + .25 + o.s / R.rg * .5); if (!R.sim) { yutEfekt(o); if (!kr && YIKIL.has(o.t.ad) && yik(o)) o.ol = 1; cal.yut(o.s, R.seri); if (o.s > R.rg * .55) navigator.vibrate?.(o.s > 2 ? 22 : 9); }
}
function adim(dt) {
  U.t.value += dt; const g = R.g; for (const k in g) g[k] = Math.max(0, g[k] - dt); R.ss -= dt; R.bsT -= dt; R.p = Math.max(0, R.p - dt * 3);
  if (R.st === 'oyna') { R.t -= dt; }
  // hız
  const oy = R.st === 'oyna', sp0 = D.hiz * (R.r / .55) ** D.hu * (1 + D.hizA * seviye('hiz')) * (g.turbo ? 1.6 : 1) * (huy() === 'kaygan' ? 1.15 : 1), k = 1 - Math.exp(-dt * (huy() === 'kaygan' ? 4.5 : 24));
  R.vx = lerp(R.vx, oy ? yon.x * sp0 : 0, k); R.vz = lerp(R.vz, oy ? yon.z * sp0 : 0, k); R.x += R.vx * dt; R.z += R.vz * dt;
  const b = sh.bound, pay = R.r * .55; if (b.t === 'c') { const d = Math.hypot(R.x, R.z), m = b.r - pay; if (d > m) { R.x *= m / d; R.z *= m / d; } } else { R.x = clamp(R.x, -b.x + pay, b.x - pay); R.z = clamp(R.z, -b.z + pay, b.z - pay); }
  // boy
  const hd = Math.min(ara(R.m, egri.n, egri.r), egri.r.at(-1) * 1.1); R.r = Math.max(R.r, lerp(R.r, hd, 1 - Math.exp(-dt * 7))); R.rg = lerp(R.rg, R.r * (g.dev ? 1.45 : 1) * (R.st === 'final' ? 1 + R.f * .35 : 1), 1 - Math.exp(-dt * 8));
  R.ev += (0 - R.ev) * Math.min(1, dt * 9); R.esn += ((-R.ev) * .16 - R.esn) * Math.min(1, dt * 22); if (R.mer.length) merAdim(dt);
  const r = R.rg, mk = (D.mik * seviye('mik') + (g.mik ? 1.5 : 0)) * (r + .5) + (huy() === 'ruzgar' ? r * .35 : 0), mr = r + mk, sig = r * SIG;
  for (const o of sh.objs) {
    if (o.ol) continue;
    if (o.st === 0) {
      let ox = R.x - o.x, oz = R.z - o.z, d2 = ox * ox + oz * oz, hr = 0;
      if (o.mv && !o.cek && R.st !== 'bitti') { hr = 1; const m = o.mv; if (m.t === 'a') suru(o, dt); else { const ka = oy && d2 < (r + 2.6) ** 2 && o.s < sig; if (ka) { const d = Math.sqrt(d2) || 1; m.a = Math.atan2(-ox, -oz); const hz = 1.5 + r * .55; o.x += Math.sin(m.a) * hz * dt; o.z += Math.cos(m.a) * hz * dt; o.kay = 1; } else { m.w -= dt; if (m.w < 0) { m.w = 1 + Math.random() * 2.5; m.a = Math.hypot(o.x - o.x0, o.z - o.z0) > 2 ? Math.atan2(o.x0 - o.x, o.z0 - o.z) : Math.random() * 6.28; } o.x += Math.sin(m.a) * .7 * dt; o.z += Math.cos(m.a) * .7 * dt; o.kay = 1; } o.ry = m.a; o.y = Math.abs(Math.sin(U.t.value * (ka ? 16 : 8) + o.x0)) * .07; } ox = R.x - o.x; oz = R.z - o.z; d2 = ox * ox + oz * oz; }
      if (R.st === 'final') { if (d2 < (R.f * R.fr) ** 2) { o.st = 2; o.t0 = 0; o.fx = o.x; o.fz = o.z; } }
      else if (oy && d2 < (mr + o.s + 1) ** 2) { const d = Math.sqrt(d2);
        if (o.s <= sig) { if (d < Math.max(r * .45, r - o.s * .5)) { yut(o); hr = 1; } else if (mk > 0 && d < mr) { const c = Math.min(d, (2 + r * 2.4) * (1 - Math.max(0, d - r) / (mk + .01) * .7) * dt); o.x += ox / d * c; o.z += oz / d * c; o.kay = 1; o.cek = 1; hr = 1; } }
        else if (d < r * .9 + o.s * .5) { o.eg = (o.eb || 0) + Math.sin(U.t.value * 12) * .01; o.ex = 0; o.ez = 1; o.sal = 1; hr = 1; } else if (o.sal) { o.eg = o.eb || 0; o.sal = 0; hr = 1; } }
      else if (o.sal) { o.eg = o.eb || 0; o.sal = 0; hr = 1; }
      if (hr) mat(o);
    } else if (o.st === 1) {
      o.t0 += dt; const gz = 16 * Math.sqrt(Math.max(o.s, .4)) + r * 3.2; o.vy += gz * dt; o.y -= o.vy * dt; const hdf = Math.max(0, Math.min(o.kd, r - o.s * 1.02)), u = Math.hypot(o.dx, o.dz) || 1, yn = lerp(u, hdf * .8, 1 - Math.exp(-dt * 9)); o.dx *= yn / u; o.dz *= yn / u; o.x = R.x + o.dx; o.z = R.z + o.dz; o.eg = -Math.min(.75, o.t0 * 2.6) * Math.min(1, o.kd / r); mat(o);
      if (o.y < -(o.t.h * o.sc + 1.2 + r * .6) || o.y < -r * 2.6 - 3 - o.t.h * o.sc * .4) { if (R.kar.includes(o)) { o.st = 4; o.t0 = 0; } else o.ol = 1; }
    } else if (o.st === 4) { o.t0 += dt; const i = R.kar.indexOf(o); if (i < 0) { o.ol = 1; continue; } const n = R.kar.length, a = U.t.value * 1.1 + i / n * 6.283, q = n > 1 ? r * .46 : r * .08, h = o.t.h * o.sc, kc = Math.min(1, r * .74 / Math.max(o.s * 2, h)); o.kc = kc * Math.min(1, .3 + o.t0 * 3); o.x = R.x + Math.cos(a) * q; o.z = R.z + Math.sin(a) * q; o.y = -r * .45 - h * o.kc * .5 + Math.sin(U.t.value * 2 + i * 2) * r * .05; o.ry += dt * 1.2; o.eg = .22; o.ex = 1; o.ez = 0; mat(o);
    } else if (o.st === 3) { o.t0 += dt / o.T; const u = Math.min(1, o.t0), b = u < 1 ? 0 : Math.max(0, 1 - (o.t0 - 1) * 3); o.x = lerp(o.fx, o.x0, u); o.z = lerp(o.fz, o.z0, u); o.y = u < 1 ? o.y0 * (1 - u * u) + Math.sin(u * Math.PI) * (.6 + o.s * 1.6) : Math.abs(Math.sin((o.t0 - 1) * 9)) * b * o.s * .35; o.eg = (1 - u) * 2.4; if (o.t0 > 1.33) { o.st = 0; o.y = o.eg = 0; } mat(o);
    } else if (o.st === 5 || o.st === 6) { continue; } else { o.t0 += dt * 1.5; const u = Math.min(1, o.t0), e = u * u; o.x = lerp(o.fx, R.x, e); o.z = lerp(o.fz, R.z, e); o.y = Math.sin(u * Math.PI) * (4 + o.s * 2) - e * e * 6; o.ry += dt * 7; o.kc = 1 - e * .75; mat(o); if (u >= 1) { o.ol = 1; R.n++; R.ye += o.w; R.p = 1; if (!R.sim) cal.yut(o.s, R.n); } }
  }
  if (!oy) return;
  // güç kapsülleri
  const ara_ = huy() === 'bolluk' ? 8 : 16, gec = SURE - R.t; if (gec > 7 + R.gi * ara_) { R.gi++; for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28, d = r * 5 + 6, x = R.x + Math.cos(a) * d, z = R.z + Math.sin(a) * d; if (!sh.icinde(x, z, 3)) continue; R.gg.push({ x, z, k: ['turbo', 'mik', 'dev'][Math.random() * 3 | 0], t: 12 }); break; } }
  for (const q of R.gg) { q.t -= dt; const d = Math.hypot(q.x - R.x, q.z - R.z); if (d < r * 2.2 + 1) { q.x = lerp(q.x, R.x, dt * 6); q.z = lerp(q.z, R.z, dt * 6); } if (d < r) { q.t = -1; g[q.k] = q.k === 'dev' ? 6 : 7; if (!R.sim) { cal.guc(); toast({ turbo: 'Turbo!', mik: 'Dev mıknatıs!', dev: 'Bir süreliğine dev oldun!' }[q.k]); } } } R.gg = R.gg.filter(q => q.t > 0);
  const nr = rutbe(R.r); if (nr > R.rut) { R.rut = nr; R.p = 1; if (!R.sim) { cal.boy(); toast(RUTBE[nr] + ' oldun!'); buyuEfekt(); } }
  if (R.ye >= topV) { R.st = 'final'; R.f = 0; R.kaz = 1; R.fr = Math.max(b.r || 0, Math.hypot(b.x || 0, b.z || 0)) * 2.1; if (!R.sim) { cal.zafer(); navigator.vibrate?.([30, 40, 30, 40, 80]); toast('Şehirden geriye bir şey kalmadı!'); } }
  else if (R.t <= 0) { R.t = 0; R.st = 'bitti'; R.bt = 0; }
}

// ---------- kamera ve kare
// Sakin kamera: hedef 'pay' kadar uzaklaşmadan kamera kıpırdamaz, sonra yumuşak yayla izler (mide bulantısına karşı; sarsıntı ve ani zoom ekleme)
const yay = (K, e, h, pay, w, dt) => { const g = 'h' + e, v = 'v' + e, f = h - (K[g] ??= h); if (Math.abs(f) > pay) K[g] += f - Math.sign(f) * pay; K[v] = (K[v] || 0) + ((K[g] - K[e]) * w * w - 2 * w * (K[v] || 0)) * dt; K[e] += K[v] * dt; };
let asp = 1, K = { x: 0, z: 0, w: 40 }; const TA = Math.tan(15 * Math.PI / 180), EG = 57 * Math.PI / 180;
function boyut() { const w = innerWidth, h = innerHeight; asp = w / h; rd.setPixelRatio(dpr); rd.setSize(w, h, false); gor.boyut(rd.domElement.width, rd.domElement.height); cam.aspect = asp; cam.updateProjectionMatrix(); }
addEventListener('resize', boyut);
const genis = () => { const b = sh.bound, w = (b.r || b.x) * 2; return asp < 1 ? w * .98 : w * .62; };
function kamera(dt) {
  let tx, tz, w; if (R.st === 'ev') { const t = U.t.value * .12; tx = Math.sin(t) * 9; tz = Math.cos(t * .8) * 7 + genis() * (asp < 1 ? .2 : .07); w = genis(); } else if (R.st === 'bitti' && R.bt > .5 || R.sonuc) { tx = 0; tz = genis() * (asp < 1 ? .46 : .3); w = genis() * 1.22; } else { tx = R.x; tz = R.z; w = 12.4 * (R.r / .55) ** .68 * (R.st === 'final' ? 1.3 : 1); }
  const oy = R.st === 'oyna' || R.st === 'hazir'; R.kam = Math.min(1, R.kam + dt * .5); const py = oy ? W * .06 : 0, yw = oy ? 3 + 3 * R.kam : 1.8; yay(K, 'x', tx, py, yw, dt); yay(K, 'z', tz, py, yw, dt); K.w = lerp(K.w, w, 1 - Math.exp(-dt * (oy && R.kam > .95 ? .8 : 2.2))); W = K.w;
  const d = Math.max(W / (2 * TA * asp), W * 1.2 / (2 * TA)); cam.position.set(K.x, Math.sin(EG) * d, K.z + Math.cos(EG) * d); cam.lookAt(K.x, 0, K.z); cam.near = d * .12; cam.far = d * 3 + 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const gz = 1.3 ** Math.ceil(Math.log(Math.max(W, asp > 1 ? W * 1.2 * asp : 0) * .95) / Math.log(1.3)), L = sun.shadow.camera, tk = gz * .12, /* gölge ağı basamaklı kayar, kenarlar kaynamaz */ sx = Math.round(K.x / tk) * tk, sz = Math.round(K.z / tk) * tk; const ky = asp < 1 ? 1.35 : 1; L.left = -gz * ky; L.right = gz * ky; L.top = gz * ky * 1.1; L.bottom = -gz * ky * 1.1; L.near = 1; L.far = gz * 6 + 120; L.updateProjectionMatrix(); sun.target.position.set(sx, 0, sz); sun.position.set(sx - gz * .9 - 20, gz * 1.9 + 45, sz + gz * .55 + 12); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02 + gz * .0016;
  const r = R.rg * (1 + R.esn); hole.position.set(R.x, 0, R.z); const de = r * 2.4 + 1; duv.scale.set(r, de, r); duv.position.y = -de / 2; tab.scale.setScalar(r); tab.position.y = -de; cer.scale.setScalar(r); cer.position.y = .07 + r * .004; { const g = R.st === 'oyna' && (yon.x || yon.z); ok.material.opacity += ((g ? .9 : 0) - ok.material.opacity) * .2; if (g) ok.rotation.y = -Math.atan2(yon.z, yon.x); ok.scale.setScalar(r); ok.position.y = .09 + r * .004; } uD.p.value = R.p; U.h.value.set(R.x, R.z, r);
  v3.set(R.x, 0, R.z).project(cam); const pw = rd.domElement.width, ph = rd.domElement.height; U.hs.value.set((v3.x + 1) / 2 * pw, (v3.y + 1) / 2 * ph, r * 1.9 / (2 * TA * d) * ph); U.hd.value = R.st === 'oyna' || R.st === 'final' ? v3.set(R.x, 0, R.z).distanceTo(cam.position) - r * .8 : 0;
  const hh = 1.2 + W * .07; gor.a.aoR = .35 + W * .022; gor.a.H = hh; gor.a.yog = (pal.night > .5 ? .2 : .07) / hh; gor.a.uz = (pal.night > .5 ? .22 : .12) / d;
  uW.o.value.set(K.x, 0, K.z); uW.k.value = Math.max(W, 14); uW.z.value = dpr * (asp < 1 ? 1 : 1.2);
}
const FR = new T.Frustum(), KU = new T.Sphere(); // görüş hacmi: nesnenin kendisi ya da gölgesi içindeyse çizilir
function doldur() {
  const d = Math.max(W / (2 * TA * asp), W * 1.2 / (2 * TA)), hy = d * TA, hx = hy * asp; const X = hx * 1.55 + 4, zu = hy * 2.1 + 4, za = hy * 1.35 + 8, mn = W * .0032, r = R.rg, oy = U.hd.value > 0; for (const t of sh.types) t.n = t.on = 0; if (isit > 0) sh.types[0].on = 1; FR.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const o of sh.objs) { if (o.ol || o.s < mn) continue; const x = o.x - K.x, z = o.z - K.z; if (x > X + o.s || x < -X - o.s || z < -zu - o.s || z > za + o.s) continue; const t = o.t, h = t.h * o.sc; KU.radius = t.br * o.sc * 1.05; KU.center.set(o.x, o.y + h * .5, o.z); if (!FR.intersectsSphere(KU)) { KU.center.set(o.x + h * .3, 0, o.z - h * .2); if (!FR.intersectsSphere(KU)) continue; }
    if (oy && !t.on && o.z > R.z - r * 2.2 && o.z - R.z < r * 2.6 + h && Math.abs(o.x - R.x) < r * 2.4 + t.br * o.sc) t.on = 1; const m = t.m, i = t.n++; m.instanceMatrix.array.set(o.m, i * 16); m.instanceColor.array.set(o.c, i * 3); }
  for (const t of sh.types) { const m = t.m, g = t.yk && t.s > W * .013 ? t.yk : t.geo; if (m.geometry !== g) m.geometry = g; m.material = t.on ? mN : mNs; m.count = t.n; m.visible = t.n > 0; m.castShadow = t.s > W * .009; if (!t.n) continue; for (const [a, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, t.n * k); a.needsUpdate = true; } }
  for (const t of sh.types) if (t.par) for (const p of t.par) p.n = 0; for (const k of kirik) { const o = k.o, s = o.sc; for (const q of k.L) { if (q.ol) continue; const p = q.p, i = p.n++; q1.setFromEuler(eu.set(q.rx, q.ry, q.rz)); { const e = s * (q.k ?? 1); m4.compose(v3.set((k.dis ? o.x : R.x) + q.dx, q.y, (k.dis ? o.z : R.z) + q.dz), q1, v4.set(e, e, e)); } p.m.setMatrixAt(i, m4); p.m.instanceColor.array.set(o.c, i * 3); } } if (isit) { const p = sh.types.find(t => t.par)?.par[0]; if (p) { isit--; if (!p.n) { p.n = 1; p.m.setMatrixAt(0, m4.makeScale(0, 0, 0)); } } } /* gölgelendirici önceden derlensin, ilk yıkım takılmasın */ for (const t of sh.types) if (t.par) for (const p of t.par) { p.m.visible = p.n > 0; if (p.n) { p.m.count = p.n; p.m.instanceMatrix.needsUpdate = p.m.instanceColor.needsUpdate = true; } }
  if (U.gece.value > .3) { let n = 0; const A = isk.geometry.attributes.ic, ek = (x, z, a, b, ry, c, k) => { if (n >= 400) return; q1.setFromAxisAngle(Yv, ry); m4.compose(v3.set(x, .1, z), q1, v4.set(a, 1, b)); isk.setMatrixAt(n, m4); A.array[n * 3] = c.r * k; A.array[n * 3 + 1] = c.g * k; A.array[n++ * 3 + 2] = c.b * k; }; cT.set(pal.lit); for (const o of isikli) { if (o.ol || o.st || Math.abs(o.x - K.x) > X || o.z - K.z < -zu || o.z - K.z > za) continue; const L = ISIK[o.t.ad]; if (L) { const c = L[1] === 1 ? cP.setRGB(Math.min(1, o.c[0]), Math.min(1, o.c[1]), Math.min(1, o.c[2])) : L[1] ? cP.set('#7dff5a') : cT; ek(o.x, o.z, L[0] * o.sc, L[0] * o.sc, 0, c, .9); } else ek(o.x + Math.sin(o.ry) * 3, o.z + Math.cos(o.ry) * 3, 1, 2.2, o.ry, cT, .55); } isk.count = n; isk.instanceMatrix.needsUpdate = A.needsUpdate = true; } else isk.count = 0;
  if (ot) ot.visible = W < 46;
  guc.forEach(g => g.visible = false); for (const q of R.gg) { const g = guc[['turbo', 'mik', 'dev'].indexOf(q.k)], s = R.rg * .8 + .5; g.visible = q.t > 3 || Math.sin(q.t * 6) > -.6; g.scale.setScalar(s); g.position.set(q.x, (Math.sin(U.t.value * 4) * .15 + .2) * s, q.z); g.rotation.y = U.t.value * 2; }
}
// kasma koruması
// telefon: önce ortam gölgesi, sonra çözünürlük biraz iner; 1,5 katın altına ve gölgesize asla düşmez. Kısmak işe yaramazsa geri alınır (güç tasarrufunda ekran zaten 30 karedir)
const TK = [[2, 2], [1, 2], [1, 1.75], [1, 1.5]], TA_ = 'dipsiz:kalite'; let tk = 0, tO = 16, tS = 0, tN = 0, tE = 0, tKil = 0;
const tkGec = i => { tk = i; gor.kal = Math.min(gor.kal, 1) && TK[i][0]; dpr = Math.min(devicePixelRatio || 1, TK[i][1]); boyut(); };
if (tel) { try { const v = JSON.parse(localStorage.getItem(TA_) || 'null'); if (v && Date.now() - v.z < 6048e5) tkGec(clamp(v.k | 0, 0, TK.length - 1)); localStorage.removeItem('hg1-gk:dipsiz'); } catch { } }
function telKoru(ms) {
  if (tKil || ms > 250 || kuyruk.length || isit > 0) { tS = tN = 0; return; } tN++; if ((tS += ms) < 2600) return; tO = tS / tN; tS = tN = 0; // pencere ortalaması: tek takılma kaliteyi düşürmez
  const yaz = () => { try { localStorage.setItem(TA_, JSON.stringify({ k: tk, z: Date.now() })); } catch { } };
  if (tk >= TK.length - 1) { tKil = 1; if (tE && tO > tE * .93) { tkGec(1); yaz(); } return; } // hiçbir kısma işe yaramadıysa sebep çizim değil: kaliteyi geri ver
  if (tO < (tk ? 22 : 19.5)) return; tE ||= tO; tkGec(tk + 1); yaz();
}
const koru = tel ? Object.assign(telKoru, { durum: () => [tO, tk, tKil, dpr, gor.kal] }) : koruyucu([() => { gor.seviye(Math.min(gor.kal, 2)); dpr = Math.min(dpr, 1.5); boyut(); }, () => { dpr = Math.min(dpr, 1.2); boyut(); if (ot) ot.children.forEach(m => m.count >>= 1); }, () => { gor.seviye(1); boyut(); }, () => { sun.shadow.mapSize.setScalar(512); sun.shadow.map?.dispose(); sun.shadow.map = null; dpr = 1; boyut(); }, () => { gor.seviye(0); boyut(); sun.castShadow = false; }], 24);
let son = 0, dur = false;
function kare(t) {
  requestAnimationFrame(kare); const ms = t - son; son = t; if (dur || document.hidden) return; const dt = Math.min(.05, ms / 1000); koru(ms); if (kuyruk.length) kuyruk.shift()();
  if (R.st === 'final') { R.f = Math.min(1, R.f + dt / 2.6); R.fb = (R.fb || 0) + dt; if (R.fb > 3.9 && !R.sonuc) sonuc(); }
  if (R.st === 'bitti') { R.bt += dt; if (R.bt > .9 && !R.sonuc) sonuc(); }
  git(dt); adim(dt); yikAdim(dt); prt.adim(dt); kamera(dt); doldur(); ciz(); arayuz(dt); vurus();
}

// ---------- arayüz
let sonS = -1;
function toast(s) { const e = el('toast'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function yazi(s, c = '', o) { if (!s) return; const e = document.createElement('i'); e.className = 'yz ' + c; e.textContent = s; o ? v3.set(o.x, o.t.h * o.sc * .6, o.z) : v3.set(R.x, R.rg * .5, R.z - R.rg); v3.project(cam); e.style.left = clamp((v3.x + 1) * 50, 16, 84) + '%'; e.style.top = clamp((1 - v3.y) * 50, 17, 90) + '%'; const k = el('yzl'); while (k.childElementCount > 1) k.firstChild.remove(); k.append(e); setTimeout(() => e.remove(), 900); }
// öğretici: yut, fırlat, dökülenleri yut
const OGR = ['Küçük şeylere dokun, yut', 'Karnın doldu! Binaya dokun, fırlat', 'Dökülen parçaları yut']; let ogT = 0;
function ogren(dt) {
  const oy = R.st === 'oyna' || R.st === 'hazir', i = S.og, e = el('ipu'), is = el('isaret'); if (oy && i < 3) { if (i === 0 && R.kar.some(o => o.st === 4)) S.og = 1; else if (i === 1 && R.yik > 0) S.og = 2; else if (i === 1 && !R.kar.length && !R.mer.length) S.og = 0; else if (i === 2 && R.molY > 3) { S.og = 3; kaydet(); } }
  const y = oy && S.og < 3 ? OGR[S.og] : ''; if (e.textContent !== y) e.textContent = y; document.body.classList.toggle('derste', !!y);
  ogT = R.kar.length === KAR ? ogT + dt : 0; const h = R.st === 'oyna' && (S.og === 1 || S.og > 2 && ogT > 5) ? hedefBul() : null; is.hidden = !h; if (h) { v3.set(h.x, h.t.h * h.sc, h.z).project(cam); is.style.left = clamp((v3.x + 1) * 50, 8, 92) + '%'; is.style.top = clamp((1 - v3.y) * 50, 22, 92) + '%'; }
}
function arayuz(dt) {
  ogren(dt); if (R.st === 'oyna' || R.st === 'final') { const s = Math.ceil(R.t); if (s !== sonS) { sonS = s; el('sure').textContent = s; el('saat').classList.toggle('az', s <= 10); if (s <= 10 && s > 0 && R.st === 'oyna') cal.tik(); tempo(s <= 15 ? 1.25 : 1); } el('saat').style.setProperty('--p', Math.min(1, R.ye / topV)); }
}
const IC = { boy: '<circle cx="12" cy="12" r="3.4"/><path d="M4 9V4h5M20 15v5h-5M4 4l4.5 4.5M20 20l-4.500-4.500"/>', hiz: '<path d="M13 2 5 13.500h6L10 22l8.500-12H12.500z"/>', istah: '<path d="M20 7.500A9 9 0 1 0 20 16.500L12 12z"/><circle cx="12.500" cy="7" r=".8"/>', gaz: '<path d="M5 20h14M8 20c0-5 1-7 4-7s4 2 4 7M12 9V3M7.500 9.500 4 6M16.500 9.500 20 6"/>', mik: '<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>', kaz: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v9M9 10h4.500a1.800 1.800 0 0 1 0 3.600H9.500"/>' };
const svg = k => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`, ek = n => n.toLocaleString('tr-TR');
function ekran(s) { document.body.dataset.e = s; }
function evCiz() {
  const ser = sp.tohum != null; el('ev').classList.toggle('ser', ser);
  el('ad').textContent = sp.ad; el('huy').textContent = HUY[sp.huy][0] + ': ' + HUY[sp.huy][1]; const rk = ser ? S.ser[sp.tohum] || 0 : S.rekor; el('ilr').style.transform = `scaleX(${Math.min(1, rk)})`; el('ilt').textContent = (ser ? '' : sp.no + '. şehir · ') + (rk ? 'En iyi %' + Math.floor(rk * 100) : ser ? '90 saniyede hepsini yut' : 'Hepsini yut, sıradakine geç');
  el('para').textContent = S.sinirsiz ? '∞' : ek(S.altin); el('ups').innerHTML = ser ? '' : UPS.map(([k, a, t]) => { const n = S.up[k], f = fiyat(n), v = S.sinirsiz ? n < ENUST : S.altin >= f; return `<button data-u="${k}" class="${v ? 'var' : ''}" aria-label="${a}: ${t}. Seviye ${n + 1}, ${S.sinirsiz ? 'bedava' : f + ' altın'}"><span class="dl">${svg(k)}<i>${n + 1}</i></span><b>${a}</b><em>${S.sinirsiz ? n < ENUST ? '∞' : 'Son' : ek(f)}</em></button>`; }).join('');
  el('b-yol').lastChild.textContent = ser ? 'Yolculuk' : 'Serbest'; el('b-yol').dataset.a = ser ? 'don' : 'rast'; el('b-zar').hidden = !ser;
}
let YOL = 0, sonT = 0; const rast = () => sonT = 1 + Math.random() * 999999 | 0, ana = () => YOL ? tarif(S.no) : tarif(0, sonT || rast()); // ana mod rastgele şehir, Yolculuk ikinci
function modBas(m) { perde(() => { MU = m.up; SURE = m.sure || 90; yukle(tarif(0, m.tohum)); giy(); kapat(); basla(); }); }
function modKapa() { MU = null; SURE = 90; yukle(ana()); giy(); evCiz(); ekran('ev'); K.w = genis() * .8; }
function modSon(v) { S.yut += R.n; kaydet(); cal.bitti(); perde(() => { modKapa(); I.modBit(v); }); }
function basla() { hedef = null; yon.x = yon.z = 0; uyan(); cal.dugme(); sifirla(); R.st = 'hazir'; sonS = -1; ogT = 0; if (S.og < 3) S.og = 0; el('sure').textContent = SURE; el('saat').style.setProperty('--p', 0); el('saat').classList.remove('az'); ekran('oyun'); toast(S.og < 3 ? '' : sp.ad); tempo(1); }
function hareket() { if (R.st === 'hazir') { R.st = 'oyna'; } }
function sonuc() {
  R.sonuc = 1; const p = Math.min(1, R.kaz ? 1 : R.ye / topV), ser = sp.tohum != null; S.yik += R.yik; I.say('yut', R.n); I.say('yik', R.yik); I.enc('boy', R.rut + 1); if (I.mod()) return modSon(I.mod().son({ p, n: R.n, y: R.yik, t: SURE - R.t, bit: R.kaz })); if (R.kaz) I.say('sehir'); I.oyna(18); let al = 0, rek = false; S.tur++; S.yut += R.n;
  if (ser) { const es = S.ser[sp.tohum] || 0; rek = p > es && es > 0; if (p > es) S.ser[sp.tohum] = +p.toFixed(4); const ks = Object.keys(S.ser); if (ks.length > 40) delete S.ser[ks[0]]; } else { al = Math.round((D.taban + D.odul * p ** .9) * (1 + D.kaz * S.up.kaz) * I.kaz()) + R.ek; rek = p > S.rekor && S.rekor > 0; S.rekor = Math.max(S.rekor, p); }
  R.al = al; if (!R.kaz) cal.bitti();
  el('s-bas').textContent = R.kaz ? sp.ad + ' bitti!' : 'Süre doldu'; el('s-p').textContent = '%' + Math.floor(p * 100); el('s-rek').hidden = !rek; el('s-n').textContent = R.yik ? `${R.yik} bina yıktın` : R.buyuk ? `En büyük lokman: ${R.buyuk.t.label}` : '';
  el('s-al').hidden = ser; el('s-al').textContent = '+' + ek(al); el('s-yeni').hidden = true;
  if (R.kaz && !ser) { // şehir bitti: sıradaki şehre geç, gelişim sıfırlanır
    const kapanan = sp.no, bagis = 60 + Math.min(240, kapanan * 20); S.no = kapanan + 1; S.up = bos().up; S.altin = bagis; S.rekor = 0; S.skin = kapanan; const y = tarif(S.no); el('s-al').textContent = '+' + bagis; el('s-yeni').hidden = false; el('s-yeni').innerHTML = `<span class="onk">${onizle(kapanan)}</span><span>Yeni çerçeve<b>Sırada ${y.ad}</b><small>Orada baştan büyürsün.</small></span>`; el('s-go').textContent = 'Yola çık'; }
  else { S.altin += al; el('s-go').textContent = ser ? 'Yeni şehir' : 'Devam et'; }
  el('s-baska').hidden = !ser; kaydet(); ekran('son');
}
function perde(f) { const p = el('perde'); p.classList.add('kap'); setTimeout(() => { f(); setTimeout(() => p.classList.remove('kap'), 60); }, 480); }
function eve(t) { perde(() => { yukle(t || ana()); giy(); evCiz(); ekran('ev'); K.w = genis() * .8; }); }

// ---------- çerçeveler
export function cerceve(n) { if (!n) return { a: '#ffffff', b: '#1c1826', n: 0, tip: 0 }; const t = tarif(n), r = rng(t.seed + 99), p = t.pal, c = [p.tema, p.acc, p.accs[r() * p.accs.length | 0], '#ffffff']; return { a: c[r() * 3 | 0], b: r() < .5 ? '#ffffff' : c[(r() * 3 | 0)] === c[0] ? '#ffd23f' : '#1c1826', n: 8 + (r() * 4 | 0) * 4, tip: n <= 5 ? [1, 2, 5, 3, 4][n - 1] : 1 + (r() * 5 | 0), ad: t.ad }; }
function onizle(n) { const s = cerceve(n), N = s.tip === 4 ? 24 : s.tip ? s.n * 2 : 1, g = []; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283 + .01, f = s.tip === 4 ? `hsl(${i * 15} 80% 65%)` : i % 2 ? s.b : s.a, R1 = s.tip === 3 ? (i % 2 ? 20 : 23) : 22; if (N === 1) { g.push(`<circle cx="24" cy="24" r="22" fill="${f}"/>`); break; } g.push(`<path fill="${f}" d="M24 24L${24 + Math.cos(a) * R1} ${24 + Math.sin(a) * R1}A${R1} ${R1} 0 0 1 ${24 + Math.cos(b) * R1} ${24 + Math.sin(b) * R1}z"/>`); } return `<svg viewBox="0 0 48 48">${g.join('')}<circle cx="24" cy="24" r="16.500" fill="#0b0810"/></svg>`; }
function giy() { const s = cerceve(S.skin); uD.a.value.set(s.a); uD.ic.value.set(s.tip ? s.a : pal.tema); uD.b.value.set(s.b); uD.n.value = s.n; uD.tip.value = s.tip; }

// ---------- pencereler
function pencere(k) { cal.dugme(); menud = k !== 'menu' && k !== 'dur' && el('pen').classList.contains('on') && el('pen').dataset.k === 'menu'; el('pen').dataset.k = k; for (const e of document.querySelectorAll('.pk')) e.hidden = e.id !== 'p-' + k; el('pen').classList.add('on');
  if (k === 'yol') { const L = []; for (let i = 1; i < S.no + 4; i++) { const t = tarif(i), d = i < S.no ? 'ok' : i === S.no ? 'su' : 'yk'; L.push(`<li class="${d}" style="--c:${t.pal.tema};--z:${t.pal.zemin}"><span>${d === 'yk' ? '?' : i}</span><b>${d === 'yk' && i > 10 ? 'Sürpriz' : t.ad}</b><small>${d === 'ok' ? 'Yutuldu' : d === 'su' ? S.rekor ? 'En iyi %' + Math.floor(S.rekor * 100) : 'Buradasın' : ''}</small></li>`); } el('y-l').innerHTML = L.join(''); el('y-l').querySelector('.su').scrollIntoView({ block: 'center' }); }
  if (k === 'cer') cerCiz(); if (k === 'kupon') { el('kd-d').hidden = true; el('kupon').value = ''; }
}
function cerCiz() { let h = ''; for (let i = 0; i < Math.min(S.no, 61); i++) h += `<button data-c="${i}" class="${S.skin === i ? 'se' : ''}">${onizle(i)}<small>${i ? tarif(i).ad : 'Sade'}</small></button>`; el('c-l').innerHTML = h + `<div class="bosc"><span>?</span><small>${tarif(S.no).ad}</small></div>`; }
function kodGir() { const i = el('kupon'), d = el('kd-d'), k = i.value.trim().replace(/İ/g, 'i').toLowerCase(); if (!k) { i.focus(); return; } const f = Object.hasOwn(KOD, k) && KOD[k]; d.hidden = false; d.classList.toggle('kotu', !f); if (!f) { cal.yok(); d.textContent = 'Bu kod geçerli değil.'; return; } d.textContent = f(); i.value = ''; i.blur(); cal.al(); kaydet(); evCiz(); }
let menud = false; const kapat = () => { el('pen').classList.remove('on'); if (el('pen').dataset.k === 'dur') dur = false; }, geri = () => menud ? (menud = false, pencere('menu')) : kapat();
function duraklat() { if (dur || R.st !== 'oyna' && R.st !== 'hazir') return; dur = true; tus.clear(); yon.x = yon.z = 0; hedef = null; pencere('dur'); el('d-p').textContent = '%' + Math.floor(Math.min(1, R.ye / topV) * 100) + ' yutuldu, ' + Math.ceil(R.t) + ' saniye kaldı'; }
function serbest(n) { n = Math.max(1, Math.min(999999999, n | 0)); kapat(); YOL = 0; sonT = n; eve(tarif(0, n)); }
function resim() { // paylaşım görseli: son kare + sonuç
  kamera(0); doldur(); ciz(); const c = document.createElement('canvas'), s = rd.domElement; c.width = 1080; c.height = 1350; const x = c.getContext('2d'), k = Math.max(1080 / s.width, 1350 / s.height); x.drawImage(s, (1080 - s.width * k) / 2, (1350 - s.height * k) * .1, s.width * k, s.height * k);
  const g = x.createLinearGradient(0, 700, 0, 1350); g.addColorStop(0, 'rgba(11,8,16,0)'); g.addColorStop(.55, 'rgba(11,8,16,.86)'); g.addColorStop(1, 'rgba(11,8,16,.96)'); x.fillStyle = g; x.fillRect(0, 700, 1080, 650); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '900 190px Unbounded'; x.fillText('%' + Math.floor(Math.min(1, R.kaz ? 1 : R.ye / topV) * 100), 60, 1150); x.font = '700 46px Rubik'; x.fillText(sp.ad + ' şehrinden bu kadarını 90 saniyede yuttum.', 66, 1222, 950); x.globalAlpha = .75; x.font = '500 36px Rubik'; x.fillText('Dipsiz · tassamet47.github.io/dipsiz', 66, 1284); return new Promise(f => c.toBlob(f, 'image/jpeg', .9));
}
function paylas() { const s = R.sonuc, ser = sp.tohum != null, u = location.origin + location.pathname + (ser ? '#s=' + sp.tohum : ''), p = s ? Math.floor(Math.min(1, R.kaz ? 1 : R.ye / topV) * 100) : 0, tx = s ? (ser ? `${sp.ad} şehrinin %${p} kadarını 90 saniyede yuttum. Aynı şehirde sen ne kadarını yutarsın?` : `${sp.no}. şehirde (${sp.ad}) her şeyin %${p} kadarını yuttum. Sen kaçıncı şehre kadar gidersin?`) : 'Küçücük bir delikle başla, 90 saniyede şehri yut.'; if (window.HG1X?.share) HG1X.share({ heading: s ? 'Sonucunu paylaş' : 'Dipsiz\'i paylaş', title: 'Dipsiz', text: tx, url: u, ...(s ? { image: resim(), filename: 'dipsiz.jpg' } : {}) }); else navigator.clipboard?.writeText(tx + ' ' + u); }

document.addEventListener('click', e => { const b = e.target.closest('button,[data-a]'); if (!b) return; uyan(); const a = b.dataset.a;
  if (b.dataset.u) { const k = b.dataset.u, f = fiyat(S.up[k]); if (S.sinirsiz ? S.up[k] >= ENUST : S.altin < f) { cal.yok(); b.classList.remove('yok'); void b.offsetWidth; b.classList.add('yok'); return; } if (!S.sinirsiz) S.altin -= f; S.up[k]++; cal.al(); kaydet(); sifirla(); evCiz(); el('ups').querySelector(`[data-u=${k}]`).classList.add('oldu'); return; }
  if (b.dataset.c) { S.skin = +b.dataset.c; kaydet(); giy(); cerCiz(); cal.al(); return; }
  if (a === 'basla') basla(); else if (a === 'kapat') { cal.dugme(); kapat(); } else if (a === 'geri') { cal.dugme(); geri(); } else if (a === 'dur') duraklat(); else if (a === 'bit') { kapat(); if (R.st === 'hazir') { if (I.mod()) { I.modCik(); perde(modKapa); return; } sifirla(); evCiz(); ekran('ev'); } else if (R.st === 'oyna') R.t = 0; }
  else if (a === 'devam') { cal.dugme(); if (sp.tohum != null) { perde(() => { yukle(tarif(0, rast())); giy(); basla(); }); } else eve(tarif(S.no)); } else if (a === 'baska') perde(() => { sifirla(); basla(); }); else if (a === 'rast') serbest(1 + Math.random() * 999999);
  else if (a === 'kodgir') kodGir(); else if (a === 'git') { const n = parseInt(el('kod').value.replace(/\D/g, ''), 10); n ? serbest(n) : el('kod').focus(); } else if (a === 'don') { history.replaceState(0, '', location.pathname); YOL = 1; eve(tarif(S.no)); } else if (a === 'paylas') paylas();
  else if (a === 'ses') { S.ses ^= 1; ses(S.ses, S.muz); ayar(); kaydet(); } else if (a === 'muz') { S.muz ^= 1; ses(S.ses, S.muz); ayar(); kaydet(); } else if (a === 'kol') { S.kol = ((S.kol | 0) + 1) % 3; hedef = null; ayar(); kaydet(); cal.dugme(); } else if (a) pencere(a); });
el('pen').addEventListener('click', e => { if (e.target === el('pen')) geri(); });
const KOL = [['dokun, gitsin', 'Nereye dokunursan delik oraya gider'], ['sabit kol', 'Ekranın altındaki kolu it'], ['kaydırma', 'Parmağını nereye kaydırırsan delik oraya döner']];
if (S.kv !== 2) { S.kv = 2; S.kol = 0; } // yeni kontrol herkese bir kez açılır, sonraki seçim korunur
const ayar = () => { document.body.classList.toggle('kayd', S.kol !== 1); const [a, b] = KOL[S.kol] || KOL[0]; el('b-kol').innerHTML = `<b>Kontrol: ${a}</b><small>${b}</small>`; for (const [q, v] of [['ses', S.ses], ['muz', S.muz]]) for (const e of document.querySelectorAll(`[data-a=${q}]`)) { e.classList.toggle('kp', !v); e.setAttribute('aria-pressed', !!v); } };
// girdi: ekranın herhangi bir yerinde sürükle, ya da klavye
let pp = null; const cv = el('dokun'), kol = el('kol'); // kol ekranın altında sabit durur, parmağın yönü hep kolun ortasına göre ölçülür
const kolOku = e => { const r = kol.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y), mx = 46; if (d > mx) { x *= mx / d; y *= mx / d; } const g = d < 8 ? 0 : Math.min(1, d / 34); if (g) hareket(); yon.x = d ? x / Math.min(d, mx) * g : 0; yon.z = d ? y / Math.min(d, mx) * g : 0; kol.firstElementChild.style.transform = `translate(${x}px,${y}px)`; };
// kaydırma: yön, parmağın son ~14 pikseldeki gidişidir; ters yöne 10 piksel kaydırmak deliği döndürür. Parmak dururken delik gitmeye devam eder, kalkınca durur
const KY = { x: 0, y: 0, u: 0, v: 0 }, kayBas = e => { KY.x = e.clientX; KY.y = e.clientY; KY.u = KY.v = 0; };
const kayOku = e => { const x = e.clientX - KY.x, y = e.clientY - KY.y, d = Math.hypot(x, y); if (d < 2.5) return; KY.x = e.clientX; KY.y = e.clientY; const k = Math.exp(-d / 14); KY.u = KY.u * k + x / d * (1 - k); KY.v = KY.v * k + y / d * (1 - k); const g = Math.hypot(KY.u, KY.v); if (g < .12) return; hareket(); const q = Math.min(1, g * 2.5) / g; yon.x = KY.u * q; yon.z = KY.v * q; };
// dokun, gitsin: hedef yerdeki bir nokta ya da dokunulan eşya. Kısa dokunuşta delik oraya kendi gider ve durur; basılı tutunca parmağı izler
let hedef = null; const HX = new T.Vector3(), HY = new T.Vector3();
const yere = (x, y) => { HX.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(cam.position); const k = -cam.position.y / HX.y; let a = cam.position.x + HX.x * k, c = cam.position.z + HX.z * k; const b = sh.bound, p = R.r * .55; if (b.t === 'c') { const d = Math.hypot(a, c), m = b.r - p; if (d > m) { a *= m / d; c *= m / d; } } else { a = clamp(a, -b.x + p, b.x - p); c = clamp(c, -b.z + p, b.z - p); } return [a, c]; };
const esya = (x, y) => { let en = 30, h = null; const kes = R.rg * SIG, px = innerHeight / (2 * TA); for (const o of sh.objs) { if (o.st || o.ol || o.s > kes) continue; HY.set(o.x, o.t.h * o.sc * .45, o.z); const u = HY.distanceTo(cam.position); HY.project(cam); if (Math.abs(HY.x) > 1.05 || Math.abs(HY.y) > 1.05) continue; const d = Math.hypot((HY.x + 1) / 2 * innerWidth - x, (1 - HY.y) / 2 * innerHeight - y) - o.s * px / u; if (d < en) { en = d; h = o; } } esya.d = en; return h; };
// binanın ekrandaki gölgesine dokunuldu mu? önde duran kazanır
const iri = (x, y) => { let h = null, en = -1e9; const kes = R.rg * SIG, px = innerHeight / (2 * TA); for (const o of sh.objs) { if (o.st || o.ol || o.mol || o.s <= kes) continue; HY.set(o.x, 0, o.z); const u = HY.distanceTo(cam.position); HY.project(cam); const a = (HY.x + 1) / 2 * innerWidth, b = (1 - HY.y) / 2 * innerHeight, w = Math.max(16, o.s * .95 * px / u); if (Math.abs(a - x) > w || y > b + w * .7) continue; HY.set(o.x, o.t.h * o.sc, o.z).project(cam); if (y < (1 - HY.y) / 2 * innerHeight - w * .3) continue; if (o.z > en) { en = o.z; h = o; } } return h; };
function atis(h) { if (!h) return; if (!firlat(h) && !R.kar.length && R.st === 'oyna') { yazi('Önce iri bir şey yut'); cal.yok(); } }
let once = null;
const dokBas = e => { hareket(); const [x, z] = yere(e.clientX, e.clientY), b = iri(e.clientX, e.clientY); let o = esya(e.clientX, e.clientY); if (b && (!o || esya.d > -1)) o = null; once = b && !o ? hedef : null; if (once) once.bas = 0; hedef = { x, z, o, at: o ? null : b, px: e.clientX, py: e.clientY, bx: e.clientX, by: e.clientY, t: 0, bas: 1, iz: 0 }; };
const dokOku = e => { if (!hedef?.bas) return; hedef.px = e.clientX; hedef.py = e.clientY; if (Math.hypot(e.clientX - hedef.bx, e.clientY - hedef.by) > 12) hedef.iz = 1; };
function git(dt) {
  const h = hedef, m = isr.material; if (!h || R.st !== 'oyna') { if (R.st !== 'hazir' && h) { hedef = null; yon.x = yon.z = 0; } m.opacity *= Math.exp(-dt * 12); isr.visible = m.opacity > .02; return; }
  h.t += dt; if (h.bas && h.t > .22) h.iz = 1; if (h.at && !h.iz) { yon.x = yon.z = 0; if (!h.bas) { atis(h.at); hedef = once; once = null; } return; }  if (h.iz) { h.o = null; if (h.bas) [h.x, h.z] = yere(h.px, h.py); }
  if (h.o) { if (h.o.st || h.o.ol) { if (h.bas) h.o = null; else { hedef = null; yon.x = yon.z = 0; return; } } else { h.x = h.o.x; h.z = h.o.z; } }
  // durma yolu hesaba katılır: hedefin üstünden taşıp geri dönmez
  const kg = huy() === 'kaygan' ? 4.5 : 24, x = h.x - R.x - R.vx / kg, z = h.z - R.z - R.vz / kg, d = Math.hypot(x, z), g = Math.min(1, d / (R.rg * .35 + .1)); if (!h.bas && !h.o && Math.hypot(h.x - R.x, h.z - R.z) < R.rg * .15 + .05) { hedef = null; yon.x = yon.z = 0; return; }
  yon.x = d ? x / d * g : 0; yon.z = d ? z / d * g : 0;
  const b = Math.max(K.w * .028, h.o ? h.o.s * 1.25 : 0) * (1 + .7 * Math.exp(-h.t * 14)); isr.visible = true; isr.position.set(h.x, .1, h.z); isr.scale.setScalar(b); m.opacity = Math.min(.95, m.opacity + dt * 10);
}
const basla_ = [dokBas, kolOku, kayBas], oku_ = [dokOku, kolOku, kayOku];
// dokunma modunda yeni parmak eskisinin yerine geçer: iki başparmakla sırayla dokunulabilir
cv.addEventListener('pointerdown', e => { if (e.target.closest('button') || pp && S.kol) return; uyan(); if (e.pointerType === 'mouse') document.body.classList.add('fare'); else document.body.classList.remove('fare'); pp = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); kol.classList.add('on'); basla_[S.kol](e); });
cv.addEventListener('pointermove', e => { if (pp && e.pointerId === pp.id) oku_[S.kol](e); });
const birak = e => { if (pp && e.pointerId === pp.id) { const kis = performance.now() - pp.t < 240 && Math.hypot(e.clientX - pp.x, e.clientY - pp.y) < 12; pp = null; if (S.kol) { yon.x = yon.z = 0; if (kis) atis(iri(e.clientX, e.clientY)); } else if (hedef) hedef.bas = 0; kol.classList.remove('on'); kol.firstElementChild.style.transform = ''; } }; cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
const tus = new Set(), TU = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
const tusla = () => { let x = 0, z = 0; for (const k of tus) { x += TU[k][0]; z += TU[k][1]; } const d = Math.hypot(x, z) || 1; yon.x = x / d; yon.z = z / d; if (x || z) hareket(); };
addEventListener('keydown', e => { if (e.target.matches?.('input')) { if (e.key === 'Enter') $(e.target.id === 'kupon' ? '[data-a=kodgir]' : '[data-a=git]').click(); else if (e.key === 'Escape') geri(); return; } const k = e.key.toLowerCase(); if (TU[k]) { e.preventDefault(); if (document.body.dataset.e === 'oyun') { hedef = null; tus.add(k); tusla(); } } else if (k === ' ' && document.body.dataset.e === 'oyun' && !dur) { e.preventDefault(); if (e.repeat) return; hareket(); atis(hedefBul(yon.x, yon.z)); } else if (k === 'escape') { if (el('pen').classList.contains('on')) geri(); else duraklat(); } });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (tus.delete(k)) tusla(); }); addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); }); addEventListener('blur', () => { tus.clear(); if (!pp && !hedef) yon.x = yon.z = 0; });

// ---------- denge ölçümü: bot oynar, çizim yapılmaz
function bot(up, bec = .7, at = 1) { const y = S.up, ps = sp; S.up = { ...bos().up, ...up }; sifirla(); R.sim = 1; R.st = 'oyna'; let he = null, dus = 0, atD = 0; const dt = 1 / 30, iz = [];
  while (R.st === 'oyna') { dus -= dt; if (!he || he.st || dus < 0) { dus = 1.1 - bec * .6; let en = -1; he = null; const v = D.hiz * (R.r / .55) ** D.hu * (1 + D.hizA * S.up.hiz), kes = R.rg * SIG; for (const o of sh.objs) { if (o.st || o.s > kes) continue; const d = Math.hypot(o.x - R.x, o.z - R.z), q = Math.pow(o.v, .9) / (Math.max(0, d - R.rg) / v + .25) * (1 + Math.random() * (1 - bec) * 3); if (q > en) { en = q; he = o; } } } if (he) { const x = he.x - R.x, z = he.z - R.z, d = Math.hypot(x, z) || 1, g = Math.min(1, d / (R.rg * .5 + .3)) * (.75 + .25 * bec); yon.x = x / d * g; yon.z = z / d * g; } else yon.x = yon.z = 0; if (at && (atD -= dt) < 0 && R.kar.length) { atD = 2.2 - bec * 1.6; const h = hedefBul(); if (h) firlat(h); } adim(dt); if (iz.length < (SURE - R.t) / 15) iz.push(+R.r.toFixed(1)); }
  const s = { p: +(R.ye / topV).toFixed(3), r: +R.r.toFixed(2), t: +R.t.toFixed(0), n: R.n, ek: R.ek, yik: R.yik, son: [R.x, R.z, he?.t.ad, he?.s, he?.x, he?.z].map(x => x?.toFixed ? +x.toFixed(1) : x).join(','), iz: iz.join(' ') }; yon.x = yon.z = 0; S.up = y; sifirla(); return s; }
function ekonomi(no, bec = .6, enc = 20) { // kaç turda biter?
  yukle(tarif(no)); const u = bos().up; let al = no > 1 ? 60 + Math.min(240, (no - 1) * 20) : 0; const L = []; for (let i = 1; i <= enc; i++) { const s = bot(u, bec); L.push(Math.round(s.p * 100)); if (s.p >= 1) break; al += Math.round((D.taban + D.odul * s.p ** .9) * (1 + D.kaz * u.kaz)) + s.ek; for (; ;) { const k = ['boy', 'hiz', 'istah', 'gaz', 'mik', 'kaz'].sort((a, b) => u[a] - u[b])[0]; if (al < fiyat(u[k])) break; al -= fiyat(u[k]); u[k]++; } } return { no, ad: sp.ad, obj: sh.objs.length, tur: L.length, yol: L.join(' '), up: Object.values(u).join('/') }; }

tanit(I, { S, kaydet, gir: modBas, dur: x => dur = !!x, cal, evCiz: () => { if (document.body.dataset.e === 'ev') { sifirla(); evCiz(); } } }); ses(S.ses, S.muz); ayar(); boyut(); el('kombo').textContent = KOMBO.toLocaleString('tr-TR');
const hs = location.hash.match(/s=(\d+)/); if (hs) sonT = +hs[1]; yukle(ana()); giy(); evCiz(); ekran('ev'); K.w = genis() * .8; requestAnimationFrame(kare);
addEventListener('hashchange', () => { const m = location.hash.match(/s=(\d+)/); if (m) serbest(+m[1]); });
window.G = { ready: true, firlat, iri, atis, hedefBul, duraklat, kapat, pencere, sert, can, toast, mu: (x, s) => { MU = x; SURE = s || 90; }, sahne: [sc, cam], D, bot, ekonomi, yukle, tarif, adim, kamera, doldur, get R() { return R; }, get S() { return S; }, get sh() { return sh; }, get K() { return K; }, dur: x => dur = x, ciz() { kamera(1); doldur(); ciz(); }, render: ciz, gor, prt, hazirla() { while (kuyruk.length) kuyruk.shift()(); }, get kirik() { return kirik; }, yikAdim, rd, yon, get hedef() { return hedef; }, cam, basla, sonuc, evCiz, eve, topV: () => topV, ort: () => koru.durum(), koru };
