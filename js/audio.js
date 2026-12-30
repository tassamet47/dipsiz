// Bütün sesler anında üretilir. Yalnız kısa notalar; sürekli uğultu yok.
let c, out, mus, on = true, muz = true, song = null, next = 0, step = 0, hiz = 1;
const PENTA = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10], f = m => 440 * 2 ** ((m - 69) / 12);
export function ses(a, b) { on = a; muz = b; if (out) out.gain.value = on ? .9 : 0; if (mus) mus.gain.value = muz ? .16 : 0; }
export function uyan() { if (!c) { try { c = new (window.AudioContext || window.webkitAudioContext)(); out = c.createGain(); mus = c.createGain(); const k = c.createDynamicsCompressor(); out.connect(k); mus.connect(k); k.connect(c.destination); ses(on, muz); } catch { return; } } if (c.state === 'suspended') c.resume(); }
function nota(fr, t, d, v, tip = 'sine', to, dst = out) { const o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .02); }
let gu; function hisir(t, d, v, f0, f1) { if (!gu) { gu = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = gu.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = gu; q.type = 'lowpass'; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(g); g.connect(out); s.start(t, Math.random() * .5, d + .02); }
let son = 0;
export const cal = {
  yut(s, k) { if (!c || !on) return; const t = c.currentTime; if (t - son < .028) return; son = t; const b = Math.min(1, s / 5), m = 84 - b * 40 + PENTA[k % 5] + Math.min(2, k / 5 | 0) * 12 * (1 - b); nota(f(m) * 1.4, t, .09 + b * .3, .16 + b * .25, 'sine', f(m) * .55); if (b > .3) nota(70, t, .35, .4 * b, 'triangle', 34); },
  firlat(s) { if (!c || !on) return; const t = c.currentTime; nota(150, t, .16, .4, 'sine', 620); nota(90, t, .1, .3, 'triangle', 190); hisir(t, .16, .12, 900, 2600); },
  patla(s) { if (!c || !on) return; const t = c.currentTime, b = Math.min(1, s / 6); nota(110 - b * 45, t, .28 + b * .3, .5, 'sine', 32); hisir(t, .3 + b * .45, .34 + b * .2, 1500 - b * 700, 160); for (let i = 0; i < 4; i++) hisir(t + .12 + i * .07 + Math.random() * .05, .07, .1, 1400 + Math.random() * 900, 500); },
  boy() { if (!c || !on) return; const t = c.currentTime;[0, 4, 7, 12].forEach((n, i) => nota(f(67 + n), t + i * .055, .22, .16, 'triangle')); },
  guc() { if (!c || !on) return; const t = c.currentTime;[0, 7, 12, 19].forEach((n, i) => nota(f(64 + n), t + i * .04, .2, .14, 'square')); },
  tik() { if (!c || !on) return; nota(980, c.currentTime, .06, .14, 'square'); },
  bitti() { if (!c || !on) return; const t = c.currentTime;[12, 7, 4, 0].forEach((n, i) => nota(f(60 + n), t + i * .12, .35, .2, 'triangle')); },
  zafer() { if (!c || !on) return; const t = c.currentTime;[0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((n, i) => nota(f(60 + n), t + i * .1, .5, .18, 'triangle')); },
  al() { if (!c || !on) return; const t = c.currentTime; nota(f(76), t, .1, .16, 'square'); nota(f(83), t + .07, .2, .16, 'square'); },
  yok() { if (!c || !on) return; nota(170, c.currentTime, .14, .16, 'triangle', 120); },
  dugme() { if (!c || !on) return; nota(420, c.currentTime, .07, .14, 'sine', 210); },
};
export function sarki(r, gece) { // tohumdan ezgi
  const dizi = gece ? MIN : PENTA, kok = 52 + (r() * 8 | 0), ak = [0, [3, 4, 2][r() * 3 | 0], [1, 5, 3][r() * 3 | 0], 4].map(x => x % 5), oz = Array.from({ length: 16 }, () => r() < .52 ? r() * 7 | 0 : -1); oz[0] = 2; song = { dizi, kok, ak, oz, bpm: 92 + r() * 34, tip: ['triangle', 'sine', 'triangle'][r() * 3 | 0] }; step = 0;
}
export const tempo = x => hiz = x;
export function vurus() { if (!c || !song || !muz || c.state !== 'running') return; const s = 60 / (song.bpm * hiz) / 4; if (next < c.currentTime - .3) next = c.currentTime + .05; while (next < c.currentTime + .12) { const b = step >> 4 & 3, i = step & 15, g = n => f(song.kok + song.dizi[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)); if (i % 8 === 0) nota(g(song.ak[b]) / 1, next, .5, .7, 'triangle', 0, mus); if (i % 8 === 4) { nota(g(song.ak[b] + 5), next, .2, .3, 'sine', 0, mus); nota(g(song.ak[b] + 7), next, .2, .3, 'sine', 0, mus); } const m = song.oz[(i + (b === 3 ? 5 : 0)) & 15]; if (m >= 0) nota(g(m + song.ak[b] % 3 + 10), next, .26, .42, song.tip, 0, mus); step++; next += s; } }
