// Canlı takip çekirdeği: adım + yön → koridor ağında konum. Ekran, sensör ve three.js bilmez; tek başına denenir (test/takip.test.js).
// Açı her yerde haritanınki gibidir: yon = atan2(dx, dz).
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
export const AYAR = { sapma: 1.2, taban: .5, artis: .03, sinir: 5, hiz: 5 };
// olası yerler: sayısı · yön uyumu (radyan) · "duvara yürüyor" eşiği · rotaya öncelik · geri dönme payı · yön kayması ve adım boyu belirsizliği · bırakmama payı · küme yarıçapı
const O = { n: 220, sig: .42, dur: 1.35, yol: 1.6, geri: .3, kay: .02, boy: .1, olc: .1, b0: .3, tab: .002, yap: 1.25, r: 1.3 };
const sar = a => Math.atan2(Math.sin(a), Math.cos(a)), oran = d => Math.exp(-d * d / (2 * O.sig * O.sig)) + O.tab, DUR = oran(O.dur);

/**
 * Tek tahmin yerine koridor ağında yüzlerce olası yer birlikte yürütülür. Her biri kendi pusula kayması ve adım boyuyla ilerler;
 * yürünen yöne uymayanlar elenir. Böylece köşede erken ya da geç dönmek, kayık pusula ve kaçan adım sonradan kendiliğinden düzelir.
 */
export class Takip {
  /** G: agKur çıktısı. Yalnız kat içi yürüme bağları kullanılır; asansör ve merdiven kat değişimidir. */
  constructor(G, rs = Math.random) {
    this.N = G.N; this.rs = rs; this.E = new Map(); for (const [a, L] of G.E) { const p = G.N.get(a); if (p.k === 'D' || a.endsWith(':ben')) continue; this.E.set(a, L.filter(e => e.tip === 'yuru' && G.N.get(e.b).k === p.k && e.m > 1e-4 && !e.b.endsWith(':ben')).map(e => { const q = G.N.get(e.b); return { b: e.b, L: Math.hypot(q.x - p.x, q.z - p.z), y: Math.atan2(q.x - p.x, q.z - p.z) }; })); }
    this.yon = 0; this.sifirla();
  }
  sifirla() { this.yol = 0; this.yay = 0; this.kuyruk = []; }
  ga() { return Math.sqrt(-2 * Math.log(this.rs() + 1e-12)) * Math.cos(6.28318 * this.rs()); }
  /** Kesin konum (başlangıç, QR): düğüme koyar, belirsizliği sıfırlar. Öğrenilen pusula kayması ve adım boyu kalır. */
  koy(id) {
    const n = this.N.get(id), e = this.E.get(id)?.[0]; if (!n || !e) return false; const es = this.Z;
    this.k = n.k; this.a = id; this.b = e.b; this.t = 0; this.disari = null; this.sifirla(); this.g = { x: n.x, z: n.z }; this.Z = Array.from({ length: O.n }, (_, i) => ({ a: id, e, t: 0, o: es ? es[i].o : 1 + this.ga() * O.olc, f: es ? es[i].f : this.ga() * O.b0, w: 1 / O.n })); return true;
  }
  /** "Yönü düzelt" sonrası: yön artık doğru, öğrenilen kayma bırakılır */
  yonKesin() { for (const p of this.Z || []) p.f = this.ga() * .08; }
  /** Pusulanın öğrenilen kayması (radyan) */
  get kayma() { let s = 0; for (const p of this.Z || []) s += p.w * p.f; return s; }
  get L() { return this.E.get(this.a).find(e => e.b === this.b).L; }
  get yer() { const p = this.N.get(this.a), q = this.N.get(this.b), u = this.t / this.L; return { k: this.k, x: p.x + (q.x - p.x) * u, y: p.y, z: p.z + (q.z - p.z) * u }; }
  /** Yanılma payı (metre): olası yerlerin yayılımı ve son kesin konumdan beri yürünen yol */
  get belirsiz() { return AYAR.taban + this.yay + AYAR.artis * this.yol; }
  /** Bir adım. yon: yürünen yön. Figürün gittiği uzunluğu döner (duvara yürünürse 0). */
  adim(boy, yon = this.yon) {
    if (this.disari) return this.disari(boy, yon); if (!this.k || this.dur) return 0; const rt = new Map(), yolda = (n, b) => { const u = n + '>' + b; let v = rt.get(u); if (v === undefined) rt.set(u, v = this.rotada?.(n, b) ? O.yol : 1); return v; }; let W = 0;
    for (const p of this.Z) {
      p.f += this.ga() * O.kay; const h = yon + p.f; let k = boy * p.o * (1 + this.ga() * O.boy);
      for (let i = 0; i < 16 && k > 1e-3; i++) {
        const A = [], bas = p.t < 1e-3; let T = 0;
        if (bas || p.t > p.e.L - 1e-3) { const n = bas ? p.a : p.e.b; for (const e of this.E.get(n)) A.push([n, e, 0, 1, oran(sar(h - e.y)) * yolda(n, e.b) * (!bas && e.b === p.a ? O.geri : 1)]); }
        else { const c = sar(h - p.e.y); A.push([p.a, p.e, p.t, 1, oran(c)], [p.a, p.e, p.t, -1, oran(sar(c + Math.PI)) * O.geri]); }
        for (const q of A) T += q[4]; if (!i) { p.w *= T + DUR; if (this.rs() * (T + DUR) < DUR) break; } let u = this.rs() * T, s = A[A.length - 1]; for (const q of A) if ((u -= q[4]) < 0) { s = q; break; } if (i && s[4] < DUR) break;
        [p.a, p.e] = s; const m = Math.min(k, s[3] > 0 ? p.e.L - s[2] : s[2]); p.t = s[2] + s[3] * m; k -= m; if (m < 1e-6) break;
      } W += p.w;
    }
    let E = 0; for (const p of this.Z) { p.w /= W; E += p.w * p.w; } const git = this.sec(boy); if (1 / E < O.n * .5) this.ele(); this.yol += boy; return git;
  }
  /** Olası yerlerin en yoğun olduğu nokta; yakındaki küme belirgin biçimde zayıflamadan başka yere geçilmez */
  sec(boy) {
    const Z = this.Z, n = Z.length, r2 = O.r * O.r, X = Z.map(p => { const q = this.N.get(p.a); return [q.x + Math.sin(p.e.y) * p.t, q.z + Math.cos(p.e.y) * p.t]; }), y0 = this.yer; let en = 0, iy = 0, eb = 0, ib = -1;
    for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < n; j++) { const a = X[i][0] - X[j][0], b = X[i][1] - X[j][1], d = a * a + b * b; if (d < r2) w += Z[j].w * (1 - d / r2); } if (w > en) { en = w; iy = i; } if (w > eb && Math.hypot(X[i][0] - y0.x, X[i][1] - y0.z) < boy * 1.4 + .6) { eb = w; ib = i; } }
    if (ib >= 0 && eb * O.yap > en) iy = ib; let v = 0; for (let j = 0; j < n; j++) v += Z[j].w * ((X[iy][0] - X[j][0]) ** 2 + (X[iy][1] - X[j][1]) ** 2); this.yay = Math.sqrt(v); return this.git(Z[iy].a, Z[iy].e.b, Z[iy].t);
  }
  /** Tahmini yeni yere taşır; figürün izleyeceği yol her zaman koridordan geçer (duvardan atlamaz). */
  git(a, b, t) {
    if (a === this.b && b === this.a) { a = this.a; b = this.b; t = this.L - t; } const o = this.yer; let m;
    if (a === this.a && b === this.b) { m = Math.abs(t - this.t); this.t = t; }
    else {
      const LL = this.E.get(a).find(e => e.b === b).L, D = new Map([[this.a, [this.t, null]], [this.b, [this.L - this.t, null]]]), Q = [this.a, this.b], S = new Set(); // kısa Dijkstra: bir kat en çok birkaç düzine düğüm
      while (Q.length) { let i = 0; for (let j = 1; j < Q.length; j++) if (D.get(Q[j])[0] < D.get(Q[i])[0]) i = j; const u = Q.splice(i, 1)[0]; if (S.has(u)) continue; S.add(u); for (const e of this.E.get(u) || []) { const d = D.get(u)[0] + e.L; if (d < (D.get(e.b)?.[0] ?? 1e9)) { D.set(e.b, [d, u]); Q.push(e.b); } } }
      const A = (D.get(a)?.[0] ?? 1e9) + t, B = (D.get(b)?.[0] ?? 1e9) + LL - t, P = []; m = Math.min(A, B); for (let u = A <= B ? a : b; u; u = D.get(u)?.[1]) P.unshift(this.N.get(u)); for (const p of P) this.kuyruk.push({ x: p.x, z: p.z }); this.a = a; this.b = b; this.t = t;
    }
    const y = this.yer; if (Math.hypot(y.x - o.x, y.z - o.z) > 1e-9) this.kuyruk.push(y); return m;
  }
  ele() { const Y = [], Z = this.Z, n = Z.length; let u = this.rs() / n, c = 0, i = -1; for (let j = 0; j < n; j++) { while (c < u && i < n - 1) c += Z[++i].w; Y.push({ ...Z[Math.max(0, i)], w: 1 / n }); u += 1 / n; } this.Z = Y; }
  /** Görünen figür: gidilen çizgiyi köşe kesmeden izler, adım bitince durur. */
  kare(dt) {
    let kal = 0, o = this.g; for (const p of this.kuyruk) { kal += Math.hypot(p.x - o.x, p.z - o.z); o = p; }
    let m = Math.min(dt * AYAR.hiz, Math.max(kal * (1 - Math.exp(-dt * 6)), Math.min(kal, dt * .25)));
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
