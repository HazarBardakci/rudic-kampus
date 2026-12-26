// Adım sayma ve pusula hesabı. Saf hesap: tarayıcı olaylarını js/canli.js getirir, denemesi test/adim.test.js.

/**
 * Bir ayak basışı = bir adım. Dikey ivmede her basış bir tepe ve ardından bir çukur bırakır; adım çukura inerken sayılır.
 * Tek adımdan sonra gövde ve el bir süre sallanır: sönen sallantı (öncekinden belirgin küçük tepe) adım değildir.
 * Hiçbir zaman toplu adım eklenmez, geriye dönük sayılmaz.
 */
export class AdimSayar {
  constructor() { this.g = null; this.t = 0; this.y1 = 0; this.y2 = 0; this.cukur = 0; this.tepe = 0; this.tt = 0; this.yon = 0; this.son = -9; this.ref = 0; this.ara = 0; this.seri = 0; this.top = 0; this.don = 0; this.kat = 1; }
  /**
   * a: yerçekimi dâhil ivme [x, y, z] m/s² · t: ölçüm anı (sn) · don: dönme hızı (rad/sn) · dog: yerçekimsiz ivme [x, y, z] (varsa)
   * O anda adım atıldıysa 1, yoksa 0 döner.
   */
  ekle(a, t, don = 0, dog = null) {
    if (this.g && t <= this.t) return 0; const dt = this.g ? t - this.t : 0; this.t = t; if (!this.g || dt > .5) { this.g = dog ? a.map((v, i) => v - dog[i]) : [...a]; this.y1 = this.y2 = 0; this.cukur = this.tepe = 0; this.yon = 0; return 0; }
    const kg = 1 - Math.exp(-dt / (dog ? .15 : .8)); for (let i = 0; i < 3; i++) this.g[i] += ((dog ? a[i] - dog[i] : a[i]) - this.g[i]) * kg;
    const G = Math.hypot(...this.g) || 1, dik = (a[0] * this.g[0] + a[1] * this.g[1] + a[2] * this.g[2]) / G - G; // yalnız yukarı-aşağı bileşen: yana sallama karışmaz, telefonun duruşu fark etmez
    this.don = Math.max(don, this.don * Math.exp(-dt / .25));
    const k = 1 - Math.exp(-dt * 2 * Math.PI * SUZ); this.y1 += (dik - this.y1) * k; this.y2 += (this.y1 - this.y2) * k; const v = this.y2, bos = t - this.son; if (bos > 1.5) { this.ref *= Math.exp(-dt / .5); this.seri = 0; this.ara = 0; }
    if (this.yon <= 0) { if (v < this.cukur) this.cukur = v; else if (v - this.cukur > .25) { this.yon = 1; this.tepe = v; this.tt = t; } return 0; }
    if (v > this.tepe) { this.tepe = v; this.tt = t; return 0; } const boy = this.tepe - this.cukur; if (this.tepe - v < Math.max(.25, boy * .4)) return 0;
    const once = this.cukur; this.yon = -1; this.cukur = v; const aralik = this.tt - this.son, dur = this.seri === 0;
    if (boy < Math.max(dur ? ILK : EN_AZ, this.ref * ORAN) || this.tepe < .3 || aralik < Math.max(.33, this.ara * .6) || this.don > (dur ? 1.3 : 3.2)) return 0;
    if (!dur) { this.ara = this.ara ? this.ara + (Math.min(1, aralik) - this.ara) * .35 : Math.min(1, aralik); } this.ref = this.ref > .3 ? this.ref + (boy - this.ref) * .45 : boy; this.seri++; this.son = this.tt; this.top++;
    this.kat = this.ara ? Math.max(.8, Math.min(1.15, 1 + .32 * (1 / this.ara - 1.75))) : .9; return 1; // hızlı yürüyenin adımı uzar, yavaşınki kısalır
  }
}
const SUZ = 3.2, ILK = .9, EN_AZ = .8, ORAN = .62;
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

/** Hızlı ve titremeyen dönüş duyusu (jiroskop) ile yavaş ama mutlak pusulayı birleştirir. Çıktı harita açısıdır. */
export class Yonelim {
  constructor() { this.f = null; this.g = 0; this.duz = 0; this.T = 0; this.bozuk = 0; }
  /** duru: duruYon() sonucu · pusula: mutlak derece (yoksa null) · guven: 0…1 */
  ekle(duru, pusula, guven, dt) {
    this.g = duru; if (pusula == null) return; const h = sar((pusula - duru) * R); if (this.f === null) { this.f = h; return; } this.T += dt;
    const d = sar(h - this.f); let hiz = this.T < 2 ? 1.5 : .12; if (this.T >= 2 && Math.abs(d) > .5) { this.bozuk += dt; hiz = this.bozuk > 6 ? .5 : .01; } else this.bozuk = 0; // demir kapı, asansör, dolap pusulayı kısa süre şaşırtır: dönüş duyusu taşır; fark kalıcıysa pusula haklıdır
    this.f = sar(this.f + d * (1 - Math.exp(-dt * hiz * guven)));
  }
  /** Dönüş duyusunun kaynağı değişti: pusulayla yeniden hizalanır */
  bastan() { this.f = null; this.T = 0; this.bozuk = 0; }
  get hazir() { return this.f !== null; }
  get yon() { return this.f === null ? 0 : sar(haritaYon(this.g + this.f / R) + this.duz); }
  /** Yönü düzelt: şu an bakılan yön bu açı olsun */
  hizala(yon) { this.duz = 0; this.duz = sar(yon - this.yon); }
  cevir(d) { this.duz = sar(this.duz + d); }
}
