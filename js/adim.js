// Adım sayma ve pusula hesabı. Saf hesap: tarayıcı olaylarını js/canli.js getirir, denemesi test/adim.test.js.

/** İvmenin büyüklüğünden adım sayar (telefonun duruşundan bağımsız). ekle() o anda sayılan adım sayısını döner. */
export class AdimSayar {
  constructor() { this.yer = null; this.y = 0; this.y2 = 0; this.t = 0; this.tepe = 0; this.ust = false; this.son = -9; this.ort = 1.6; this.seri = 0; this.top = 0; }
  /** m: ivme büyüklüğü (m/s²) · t: saniye */
  ekle(m, t) {
    if (this.yer === null) { this.yer = m; this.t = t; return 0; } const dt = Math.min(.1, Math.max(.001, t - this.t)); if (t - this.t > 1) this.seri = 0; this.t = t;
    this.yer += (m - this.yer) * (1 - Math.exp(-dt / .9)); const a = 1 - Math.exp(-dt * 2 * Math.PI * 4.2); this.y += (m - this.yer - this.y) * a; this.y2 += (this.y - this.y2) * a; const v = this.y2; // yerçekimi çıkar, yüksek titreşim süzülür
    if (t - this.son > 1.6) { this.seri = 0; this.ort += (1.2 - this.ort) * dt; }
    const esik = Math.max(.38, this.ort * .42);
    if (v > esik) { this.ust = true; if (v > this.tepe) this.tepe = v; return 0; }
    if (!this.ust || v > 0) return 0; const tp = this.tepe, ara = t - this.son; this.ust = false; this.tepe = 0; if (ara < .28) return 0;
    this.ort += (Math.min(tp, 6) - this.ort) * .2; this.seri = ara < 1.2 ? this.seri + 1 : 1; this.son = t;
    const n = this.seri < 3 ? 0 : this.seri === 3 ? 3 : 1; this.top += n; return n; // tek sarsıntı adım değildir: üç düzenli vuruşta başlar, ilk ikisini de ekler
  }
}
const R = Math.PI / 180, sar = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Telefon yatık da dik de tutulsa baktığı yön: üst kenar ile arka kameranın yatay toplamı. Kuzeyden saat yönüne derece döner. */
export function duruYon(alpha, beta, gamma, ekran = 0) { // ekran: screen.orientation.angle
  const a = alpha * R, b = beta * R, g = gamma * R, cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
  const cE = Math.cos(ekran * R), sE = Math.sin(ekran * R), dogu = cE * -cB * sA + sE * (cA * cG - sA * sB * sG) - (cG * sA * sB + cA * sG), kuzey = cE * cA * cB + sE * (cG * sA + cA * sB * sG) - (sA * sG - cA * cG * sB); return (Math.atan2(dogu, kuzey) / R + 360) % 360;
}
/** Haritada z ekseni (sokak cephesi) kuzeyden 123,7° saat yönündedir: plan.py osm() ve üst çubuktaki pusula iğnesiyle aynı. */
export const HARITA_KUZEY = 123.7;
/** Manyetik kuzey İstanbul'da gerçek kuzeyin yaklaşık 6° doğusundadır (dünya manyetik modeli; yerinde "Yönü düzelt" ile hizalanır). */
export const MANYETIK = 6;
/** Pusula derecesi (manyetik) → harita açısı atan2(dx, dz) */
export const haritaYon = d => sar((HARITA_KUZEY - d - MANYETIK) * R);

/** Hızlı ama kayan dönüş duyusu ile yavaş ama mutlak pusulayı birleştirir. Çıktı harita açısıdır. */
export class Yonelim {
  constructor() { this.f = null; this.g = null; this.duz = 0; this.oto = 0; }
  /** duru: duruYon() sonucu · pusula: mutlak derece (yoksa null) · guven: 0…1 */
  ekle(duru, pusula, guven, dt) { this.g = duru; if (pusula == null) return; const h = sar((pusula - duru) * R); if (this.f === null) this.f = h; else this.f = sar(this.f + sar(h - this.f) * (1 - Math.exp(-dt * .8 * guven))); }
  get hazir() { return this.f !== null; }
  get yon() { return this.f === null ? 0 : sar(haritaYon(this.g + this.f / R) + this.duz + this.oto); }
  /** Yönü düzelt: şu an bakılan yön bu açı olsun */
  hizala(yon) { this.oto = 0; this.duz = 0; this.duz = sar(yon - this.yon); }
  cevir(d) { this.duz = sar(this.duz + d); }
  /** Koridorda düz yürürken küçük sapma kendiliğinden azalır (en çok 20°) */
  ogren(fark) { if (Math.abs(fark) < .55) this.oto = Math.max(-.35, Math.min(.35, this.oto + fark * .06)); }
}
