// Canlı yürüyüşün girdi kaynakları. Haritayı bilmez: yalnız Takip'e adım ve yön verir. Sensör ve kamera verisi yalnız bellekte kullanılır; kaydedilmez, hiçbir yere gönderilmez.
import { AdimSayar, Yonelim, duruYon } from './adim.js';
const TUS = { ArrowUp: 'ileri', w: 'ileri', ArrowDown: 'geri', s: 'geri', ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag' };

/** Deneme modu: klavyeyle yürüyen kişi. ← → döner, ↑ yürür, ↓ geri gider. */
export class Deneme {
  constructor(tk, { boy = .7, sure = .5 } = {}) {
    this.tk = tk; this.boy = boy; this.sure = sure; this.bas_ = new Set(); this.t = 0;
    this.f = e => {
      const k = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (e.metaKey || e.ctrlKey || e.altKey || /INPUT/.test(document.activeElement?.tagName)) return;
      if (k) { if (e.type === 'keydown') { this.bas_.add(k); if (!e.repeat && (k === 'ileri' || k === 'geri')) this.tek = k; } else this.bas_.delete(k); } else if (e.key !== ' ') return;
      e.preventDefault(); e.stopImmediatePropagation(); // harita kaydırma ve otomatik yürüyüş tuşları karışmasın
    };
    this.b = () => this.bas_.clear(); for (const o of ['keydown', 'keyup']) addEventListener(o, this.f, true); addEventListener('blur', this.b);
  }
  kare(dt) {
    const T = this.bas_, tk = this.tk; tk.yon += ((T.has('sol') ? 1 : 0) - (T.has('sag') ? 1 : 0)) * dt * 2.3; const z = performance.now() / 1000;
    const v = k => T.has(k) || this.tek === k ? 1 : 0, y = v('ileri') - v('geri'); if (!y || z < this.t) return; this.t = z + this.sure; this.tek = null; /* kısa basış da bir adımdır */ const bak = tk.yon; tk.adim(this.boy, y > 0 ? bak : bak + Math.PI); tk.yon = bak;
  }
  hizala(yon) { this.tk.yon = yon; }
  cevir(d) { this.tk.yon += d; }
  birak() { for (const o of ['keydown', 'keyup']) removeEventListener(o, this.f, true); removeEventListener('blur', this.b); }
}

export const sensorVar = () => window.isSecureContext && 'DeviceMotionEvent' in window && 'DeviceOrientationEvent' in window;
/** iPhone izni yalnız dokunuşun içinde istenebilir: bu işlev dokunma olayında, beklemeden çağrılmalı. */
export function izinIste() {
  if (!sensorVar()) return Promise.resolve(false); let L; try { L = [DeviceMotionEvent, DeviceOrientationEvent].filter(D => typeof D.requestPermission === 'function').map(D => D.requestPermission()); } catch { return Promise.resolve(false); }
  return Promise.all(L).then(r => r.every(q => q === 'granted'), () => false);
}
/** Telefon: ivmeölçerden adım, jiroskop ve pusuladan yön. Adımın zamanı telefonun ölçtüğü andır; ekran yavaşlasa da sayı bozulmaz. */
export class Sensor {
  constructor(tk, { boy = .7, bekle = 3500 } = {}) {
    this.tk = tk; this.boy = boy; this.say = new AdimSayar(); this.y = new Yonelim(); this.t = 0; this.v = null; this.gor = -9;
    this.fi = e => {
      const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; this.ivme = true; const d = e.acceleration, w = e.rotationRate, dog = d && d.x != null && (d.x || d.y || d.z) ? [d.x, d.y, d.z] : null;
      if (this.say.ekle([a.x, a.y, a.z], e.timeStamp / 1000, w && w.alpha != null ? Math.hypot(w.alpha, w.beta, w.gamma) * Math.PI / 180 : 0, dog) && this.y.hazir) tk.adim(this.boy * this.say.kat, this.v ? Math.atan2(this.v[0], this.v[1]) : this.y.yon);
    };
    this.fy = e => {
      if (e.alpha == null) return; const s = screen.orientation?.angle ?? window.orientation ?? 0, z = e.timeStamp / 1000, d = duruYon(e.alpha, e.beta, e.gamma, s), ios = e.webkitCompassHeading != null, mut = e.type === 'deviceorientationabsolute' || e.absolute === true;
      if (!ios && !mut) { if (z - this.gor > 1) this.y.bastan(); this.gor = z; this.gd = d; this.y.ekle(d, null, 0, 0); return this.vek(z); } // Android: manyetik alandan etkilenmeyen dönüş duyusu
      const dt = Math.min(.2, Math.max(0, z - this.t)); this.t = z; if (!ios) { if (z - this.gor < .5) this.y.ekle(this.gd, d, 1, dt); else this.y.ekle(d, d, 1, 9); return this.vek(z); }
      // iPhone pusulası dik tutulunca şaşar: o sırada dönüş duyusu taşır
      if (e.webkitCompassAccuracy < 0) this.y.ekle(d, null, 0, dt); else this.y.ekle(d, e.webkitCompassHeading + s, (Math.abs(e.beta) < 55 && Math.abs(e.gamma) < 40 ? 1 : .1) * Math.min(1, 20 / Math.max(1, e.webkitCompassAccuracy || 20)), dt); this.vek(z);
    };
    addEventListener('devicemotion', this.fi); for (const o of ['deviceorientationabsolute', 'deviceorientation']) addEventListener(o, this.fy);
    this.hazir = new Promise(r => { const t0 = performance.now(), b = () => this.bitti ? r(true) : this.ivme && this.y.hazir ? r(true) : performance.now() - t0 > bekle ? r(false) : setTimeout(b, 100); b(); });
  }
  /** Adım yönü: son çeyrek saniyenin ortalaması (yürürken el sallanır) */
  vek(z) { if (!this.y.hazir) return; const y = this.y.yon, k = this.v ? 1 - Math.exp(-Math.min(.2, Math.max(0, z - this.vt)) / .22) : 1; this.vt = z; this.v ||= [0, 0]; this.v[0] += (Math.sin(y) - this.v[0]) * k; this.v[1] += (Math.cos(y) - this.v[1]) * k; }
  kare(dt) { if (!this.y.hazir) return; const f = this.y.yon + this.tk.kayma - this.tk.yon; this.tk.yon += Math.atan2(Math.sin(f), Math.cos(f)) * (1 - Math.exp(-dt * 10)); }
  hizala(yon) { this.y.hizala(yon); this.v = null; this.tk.yonKesin(); }
  cevir(d) { this.y.cevir(d); this.v = null; }
  birak() { this.bitti = true; removeEventListener('devicemotion', this.fi); for (const o of ['deviceorientationabsolute', 'deviceorientation']) removeEventListener(o, this.fy); }
}

/** QR yazısı (?qr=RUDIC:KAT:NOKTA bağlantısı ya da yalnız kod) → { k, n }; bu haritaya ait değilse null */
export function qrAyir(s, P) { let y = String(s); try { y = decodeURIComponent(y); } catch { } const m = /(?:^|[?&]qr=)RUDIC:([A-Z0-9]{1,2}):([A-Za-z0-9]{1,8})(?:$|[&#])/.exec(y); return m && P.kat[m[1]]?.dugum[m[2]] ? { k: m[1], n: m[2] } : null; }
/** Arka kamerayla QR arar; bul(yazı) true dönerse durur. Kapatma işlevini döner. Görüntü telefonda işlenir. */
export async function qrTara(video, bul) {
  const ak = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); let acik = true; const kapat = () => { acik = false; ak.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  try { video.srcObject = ak; await video.play(); } catch (e) { if (!video.isConnected || !ak.active) { kapat(); throw e; } }
  let D = null; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) D = new BarcodeDetector({ formats: ['qr_code'] }); } catch { } const oku = (await import('./qroku.js')).qrCoz, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), N = c.width = c.height = 560;
  const tur = async () => {
    if (!acik) return; let s = null; if (video.videoWidth) { try { if (D) s = (await D.detect(video))[0]?.rawValue; } catch { D = null; } if (!s && !D) { const w = video.videoWidth, h = video.videoHeight, k = Math.min(w, h); x.drawImage(video, (w - k) / 2, (h - k) / 2, k, k, 0, 0, N, N); const p = x.getImageData(0, 0, N, N).data, g = new Uint8ClampedArray(N * N); for (let i = 0; i < g.length; i++) g[i] = (p[i * 4] * 77 + p[i * 4 + 1] * 151 + p[i * 4 + 2] * 28) >> 8; s = oku(g, N, N); } }
    if (acik && s && bul(s)) return kapat(); if (acik) setTimeout(tur, 90);
  }; tur(); return kapat;
}
/** Bina dışı konum. fix({ lat, lon, dogruluk }) */
export function gpsIzle(fix, yok) { if (!navigator.geolocation) { yok(); return () => { }; } const id = navigator.geolocation.watchPosition(p => fix(p.coords), h => { if (h.code === 1) yok(); }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }); return () => navigator.geolocation.clearWatch(id); }
