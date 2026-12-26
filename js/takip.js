// Canlı takip çekirdeği: adım + yön → koridor ağında konum. Ekran, sensör ve three.js bilmez; tek başına denenir (test/takip.test.js).
// Açı her yerde haritanınki gibidir: yon = atan2(dx, dz).
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
export const AYAR = { ayni: .5, donus: .75, cikis: .35, erisim: 2.6, telafi: .6, keskin: .25, yolda: .2, sapma: 1.2, taban: .6, artis: .08, sinir: 5 };

export class Takip {
  /** G: agKur çıktısı. Yalnız kat içi yürüme bağları kullanılır; asansör ve merdiven kat değişimidir. */
  constructor(G) {
    this.N = G.N; this.E = new Map(); for (const [a, L] of G.E) { const k = G.N.get(a).k; if (k !== 'D' && !a.endsWith(':ben')) this.E.set(a, L.filter(e => e.tip === 'yuru' && G.N.get(e.b).k === k && e.m > 1e-4 && !e.b.endsWith(':ben'))); }
    this.yon = 0; this.sifirla();
  }
  sifirla() { this.yol = 0; this.borc = 0; this.don = null; this.kuyruk = []; }
  /** Kesin konum (başlangıç, QR): düğüme koyar, belirsizliği sıfırlar. */
  koy(id) {
    const n = this.N.get(id), e = this.E.get(id)?.[0]; if (!n || !e) return false;
    this.k = n.k; this.a = id; this.b = e.b; this.t = 0; this.sifirla(); this.g = { x: n.x, z: n.z }; return true;
  }
  get L() { const p = this.N.get(this.a), q = this.N.get(this.b); return Math.hypot(q.x - p.x, q.z - p.z); }
  get yer() { const p = this.N.get(this.a), q = this.N.get(this.b), u = this.t / this.L; return { k: this.k, x: p.x + (q.x - p.x) * u, y: p.y, z: p.z + (q.z - p.z) * u }; }
  /** Son kesin konumdan beri büyüyen yanılma payı (metre) */
  get belirsiz() { return AYAR.taban + AYAR.artis * this.yol; }
  /** a → b bağının yöne uyumu: 1 aynı yön, −1 ters */
  uyum(a, b) { const p = this.N.get(a), q = this.N.get(b), dx = q.x - p.x, dz = q.z - p.z; return (dx * Math.sin(this.yon) + dz * Math.cos(this.yon)) / Math.hypot(dx, dz); }
  /** Düğümden yöne en uygun çıkış; rota üstündeki bağ az farkla öne geçer */
  cikis(n, haric) { let y = null, en = -9; for (const e of this.E.get(n)) { if (e.b === haric) continue; const c = this.uyum(n, e.b), p = c + (this.rotada?.(n, e.b) ? .12 : 0); if (p > en) { en = p; y = { b: e.b, c }; } } return y; }
  /** Bir adım. yon: yürünen yön. Gerçekten gidilen uzunluğu döner (duvara yürünürse 0). */
  adim(boy, yon = this.yon) {
    this.yon = yon; if (!this.k || this.dur) return 0; const ek = Math.min(this.borc, boy * AYAR.telafi); let k = boy + ek, git = 0; this.borc -= ek;
    for (let i = 0; i < 24 && k > 1e-4; i++) {
      const L = this.L;
      if (this.t < 1e-4 || this.t > L - 1e-4) { // düğümde: yöne uyan koridora gir
        const n = this.t < 1e-4 ? this.a : this.b, c = this.cikis(n); if (!c || c.c < AYAR.cikis) break; this.a = n; this.b = c.b; this.t = 0; this.don = null; const m = Math.min(k, this.L); this.t = m; k -= m; git += m; this.izle(); continue;
      }
      const c = this.uyum(this.a, this.b), duz = Math.abs(c) >= AYAR.ayni; let s = duz ? Math.sign(c) : 0;
      // yakındaki köşeden dönülmüş olabilir (sayım biraz geride ya da ileride kalmıştır): koridora dik yönde ya da o köşedeki çıkış yöne belirgin biçimde daha çok uyuyorsa
      const er = Math.min(4, AYAR.erisim + this.belirsiz * .2); let en = 9, hd = null, ys = 0; for (const [n, d, y] of [[this.a, this.t, -1], [this.b, L - this.t, 1]]) { if (duz && y === s) continue; const q = this.cikis(n, n === this.a ? this.b : this.a); if (q && q.c >= AYAR.donus && d <= er && d < en && (!duz || q.c + (this.rotada?.(n, q.b) ? AYAR.yolda : 0) > Math.abs(c) + AYAR.keskin)) { en = d; ys = y; hd = n; } }
      if (hd) { s = ys; if (this.don !== hd) { this.don = hd; this.borc = en; } } else if (!s) break; else if (this.don) { this.don = null; this.borc = 0; }
      const m = Math.min(k, s > 0 ? L - this.t : this.t); this.t += s * m; k -= m; git += m; this.izle();
    }
    if (git) this.yol += boy; return git;
  }
  /** Son adımda yürünen koridorun yönü ile telefonun yönü arasındaki fark (pusula sapmasını öğrenmek için); düğüm yakınında null */
  get fark() { const L = this.L; if (this.don || this.t < .9 || this.t > L - .1) return null; const p = this.N.get(this.a), q = this.N.get(this.b); let f = Math.atan2(q.x - p.x, q.z - p.z) - this.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); return Math.abs(f) > Math.PI / 2 ? Math.atan2(Math.sin(f + Math.PI), Math.cos(f + Math.PI)) : f; }
  izle() { const p = this.yer; this.kuyruk.push(p); }
  /** Görünen figür: gidilen çizgiyi köşe kesmeden izler, adım bitince durur. */
  kare(dt) {
    let kal = 0, o = this.g; for (const p of this.kuyruk) { kal += Math.hypot(p.x - o.x, p.z - o.z); o = p; }
    let m = Math.max(kal * (1 - Math.exp(-dt * 7)), Math.min(kal, dt * .25));
    while (this.kuyruk.length) { const p = this.kuyruk[0], d = Math.hypot(p.x - this.g.x, p.z - this.g.z); if (d > m) { this.g.x += (p.x - this.g.x) * m / d; this.g.z += (p.z - this.g.z) * m / d; break; } m -= d; this.g.x = p.x; this.g.z = p.z; this.kuyruk.shift(); }
    return this.g;
  }
}
/** Noktanın rotadaki yeri: { s, d } (d: rotaya uzaklık). Yakın iki kol varsa son yere yakın olan seçilir. */
export function rotadaYer(R, k, x, z, once = 0) {
  let en = 1e9, y = { s: once, d: 1e9 }; const Q = R.Q;
  for (const q of Q) if (q.k === k) { const d = Math.hypot(q.p[0] - x, q.p[2] - z), p = d + Math.abs(q.s - once) * .04; if (p < en) { en = p; y = { s: q.s, d }; } } // asansörün önünde bu katta yürünecek parça kalmamış olabilir
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i]; if (b.k !== k || b.tip !== 'yuru') continue; const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], u = kis(((x - a.p[0]) * dx + (z - a.p[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(a.p[0] + dx * u - x, a.p[2] + dz * u - z), s = a.s + (b.s - a.s) * u, p = d + Math.abs(s - once) * .04; if (p < en) { en = p; y = { s, d }; } }
  return y;
}
