// Dış + iç tek yol ağı, en kısa yol, yumuşatma ve adım üretimi. Tarayıcıdan bağımsız (node ile de denenir).
const PX = 1 / 76, RIHT = { B2: 18, B1: 21, Z: 17, A: 18, 2: 21, 3: 21, 4: 21, 5: 21 };
export function agKur(P) {
  const N = new Map(), E = new Map(), sira = P.sira;
  const dugum = (id, k, x, z, y) => { N.set(id, { id, k, x, y, z }); E.set(id, []); };
  const bag = (a, b, o = {}) => {
    const p = N.get(a), q = N.get(b); if (!p || !q) throw new Error('Yol ağı: ' + a + ' ' + b);
    const pts = o.pts || [[p.x, p.y, p.z], [q.x, q.y, q.z]]; let m = 0; for (let i = 1; i < pts.length; i++) m += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const tip = o.tip || 'yuru', w = o.w ?? m; E.get(a).push({ b, w, m, tip, ad: o.ad, pts }); E.get(b).push({ b: a, w, m, tip, ad: o.ad, pts: [...pts].reverse() });
  };
  for (const [ad, [x, z, y]] of Object.entries(P.dis.N)) dugum('D:' + ad, 'D', x, z, y);
  for (const [a, b, ad] of P.dis.Y) bag('D:' + a, 'D:' + b, { ad });
  for (const k of sira) { const K = P.kat[k]; for (const [ad, [x, z]] of Object.entries(K.dugum)) dugum(k + ':' + ad, k, x, z, K.kot); for (const [a, b] of K.yol) bag(k + ':' + a, k + ':' + b); }
  bag('D:giris', 'Z:dis', { ad: 'Ana giriş' });
  // asansör: kabin merkezi her katta aynı düşey
  const as = sira.filter(k => k !== 'C'), cx = (1122 - 1100) * PX, cz = (509 - 700) * PX;
  for (let i = 0; i < as.length; i++) for (let j = i + 1; j < as.length; j++) { const a = N.get(as[i] + ':AS'), b = N.get(as[j] + ':AS'); bag(a.id, b.id, { tip: 'asansor', w: 26 + 3 * (j - i), pts: [[a.x, a.y, a.z], [cx, a.y, cz], [cx, b.y, cz], [b.x, b.y, b.z]] }); }
  for (let i = 0; i < sira.length - 1; i++) {
    const k = sira[i], u = sira[i + 1], K = P.kat[k], y0 = K.kot, H = P.kat[u].kot - y0, n = RIHT[k], s = n === 17 ? 3 : 4, M = K.merdiven, X = d => M.alt[0] - d * PX, f = r => y0 + H * r / n, zu = M.ust[1];
    const a = N.get(k + ':M'), b = N.get(u + ':M');
    bag(a.id, b.id, { tip: 'merdiven', w: 34, pts: [[a.x, y0, a.z], [M.alt[0], y0, M.alt[1]], [X(123), f(6), M.alt[1]], [X(205), f(8.5), M.alt[1]], [X(205), f(n - s - 1.8), zu], [X(s * 20.5), f(n - s), zu], [M.ust[0], f(n), zu], [M.ust[0] + .45, f(n), zu], [b.x, b.y, b.z]] });
  }
  return { N, E, sira };
}
/** Dışarıdaki gerçek konumu en yakın yola bağlar (düğüm: D:ben). Yola uzaklığı metre döner. */
export function konumBagla(G, x, z, enCok) {
  let y = null, en = 1e9; for (const [a, L] of G.E) if (a[0] === 'D' && a !== 'D:ben') for (const e of L) { if (e.b[0] !== 'D' || e.b === 'D:ben') continue; const p = G.N.get(a), q = G.N.get(e.b), dx = q.x - p.x, dz = q.z - p.z, t = Math.max(.02, Math.min(.98, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(p.x + dx * t - x, p.z + dz * t - z); if (d < en) { en = d; y = { a, b: e.b, ad: e.ad, p: [p.x + dx * t, p.y + (q.y - p.y) * t, p.z + dz * t] }; } }
  if (!y || en > enCok) return en; benBagla(G, y); return en;
}
/** Kişinin yerini ağdaki a–b bağının üstüne geçici düğüm olarak koyar (KAT:ben) ve adını döner. Eskisi silinir. */
export function benBagla(G, { a, b, ad, p }) {
  for (const L of G.E.values()) for (let i = L.length - 1; i >= 0; i--) if (L[i].b.endsWith(':ben')) L.splice(i, 1); for (const n of [...G.N.keys()]) if (n.endsWith(':ben')) { G.N.delete(n); G.E.delete(n); }
  const k = G.N.get(a).k, id = k + ':ben'; G.N.set(id, { id, k, x: p[0], y: p[1], z: p[2] }); G.E.set(id, []);
  for (const u of [a, b]) { const q = G.N.get(u), m = Math.hypot(q.x - p[0], q.y - p[1], q.z - p[2]); G.E.get(id).push({ b: u, w: m, m, tip: 'yuru', ad, pts: [p, [q.x, q.y, q.z]] }); }
  return id;
}
export function enKisa(G, a, hedefler, tercih = 'asansor') {
  const H = new Set([].concat(hedefler)), D = new Map([[a, 0]]), o = new Map(), S = new Set(), Q = [[0, a]];
  while (Q.length) {
    let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i;
    const [d, u] = Q.splice(m, 1)[0]; if (S.has(u)) continue; S.add(u);
    if (H.has(u)) { const y = []; let t = u; while (t !== a) { const e = o.get(t); y.unshift(e); t = e.a; } return { son: u, w: d, y }; }
    for (const e of G.E.get(u) || []) {
      let w = e.w; if (e.tip === 'merdiven') { const cati = u[0] === 'C' || e.b[0] === 'C'; w = tercih === 'merdiven' ? e.m * 1.15 : cati ? 8 : 900; } else if (e.tip === 'asansor' && tercih === 'merdiven') w = 9000;
      const n = d + w; if (n < (D.get(e.b) ?? 1e9)) { D.set(e.b, n); o.set(e.b, { ...e, a: u }); Q.push([n, e.b]); }
    }
  }
  return null;
}
const ara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Rota nesnesi: noktalar (yumuşatılmış, birikmiş uzaklıklı), adımlar, süre. */
export function rota(G, P, a, hedef, tercih) {
  const r = enKisa(G, a, hedef, tercih); if (!r) return null;
  const ham = []; // {p, k, tip, ad}
  const s0 = G.N.get(a); ham.push({ p: [s0.x, s0.y, s0.z], k: s0.k });
  for (const e of r.y) { const kb = G.N.get(e.b).k, ka = G.N.get(e.a).k; e.pts.slice(1).forEach((p, i, L) => { const y = p[1]; ham.push({ p, k: e.tip === 'yuru' ? (ka === 'D' || kb === 'D' ? 'D' : kb) : (i === L.length - 1 ? kb : ka), ka, kb, tip: e.tip, ad: e.ad, dus: e.tip === 'asansor' && i === 1 }); }); }
  // eş doğrusal noktaları ayıkla (yalnız iç yürüyüş)
  for (let i = ham.length - 2; i > 0; i--) { const a_ = ham[i - 1], b = ham[i], c = ham[i + 1]; if (b.tip !== 'yuru' || c.tip !== 'yuru' || b.ad !== c.ad || b.k !== c.k) continue; const u = [b.p[0] - a_.p[0], b.p[2] - a_.p[2]], v = [c.p[0] - b.p[0], c.p[2] - b.p[2]], L = Math.hypot(...u) * Math.hypot(...v); if (L < 1e-6 || (u[0] * v[0] + u[1] * v[1]) / L > .9985) ham.splice(i, 1); }
  // adımlar
  const ad = []; let s = 0; const cs = [0]; for (let i = 1; i < ham.length; i++) cs.push(s += uz(ham[i].p, ham[i - 1].p));
  const yon = (i) => { const u = [ham[i].p[0] - ham[i - 1].p[0], ham[i].p[2] - ham[i - 1].p[2]], v = [ham[i + 1].p[0] - ham[i].p[0], ham[i + 1].p[2] - ham[i].p[2]]; return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI; };
  const ekle = o => { const q = ad[ad.length - 1]; if (q && q.t !== 'asansor' && q.t !== 'merdiven' && o.s - q.s < 1.6 && o.t !== 'varis') { q.t = o.t === 'duz' ? q.t : o.t; q.ad = o.ad || q.ad; q.k = o.k; return; } ad.push(o); };
  if (!ham[1] || ham[1].tip === 'yuru') ekle({ t: 'duz', s: 0, k: ham[1]?.k ?? s0.k, ad: ham[1]?.ad });
  let i = 0; // rota doğrudan asansörden ya da merdivenden başlayabilir (duvardaki QR)
  while (i < ham.length - 1) {
    const b = ham[i], c = ham[i + 1];
    if (c.tip !== 'yuru') { if (b.tip !== c.tip) { let j = i + 1, son = c.kb; while (j < ham.length - 1 && ham[j + 1].tip === c.tip) { j++; son = ham[j].kb; } ad.push({ t: c.tip, s: cs[i], k: c.ka, kb: son, yuk: P.kat[son].kot > P.kat[c.ka].kot }); if (j < ham.length - 1) ad.push({ t: 'duz', s: cs[j], k: son }); i = j; } i++; continue; }
    if (b.tip === 'yuru') { const g = yon(i); if (Math.abs(g) > 36) ekle({ t: g > 0 ? 'sag' : 'sol', s: cs[i], k: c.k, ad: c.ad }); else if (c.k === 'D' && c.ad !== b.ad && cs[i + 1] - cs[i] > 5) ekle({ t: 'duz', s: cs[i], k: c.k, ad: c.ad }); else if (b.k === 'D' && c.k !== 'D') ekle({ t: 'gir', s: cs[i], k: c.k }); }
    i++;
  }
  // köşe yumuşatma: ikinci derece Bezier
  const Q = [{ p: ham[0].p, k: ham[1]?.k ?? s0.k, tip: 'yuru' }], os = [0]; // os: ham indeksin yumuşak yoldaki yeri
  for (let j = 1; j < ham.length; j++) {
    const h = ham[j], n = ham[j + 1], o = ham[j - 1], et = { k: h.k, tip: h.tip, ad: h.ad, dus: h.dus, ka: h.ka, kb: h.kb };
    if (n && !h.dus && !n.dus && h.tip !== 'asansor' && n.tip !== 'asansor') {
      const L1 = uz(h.p, o.p), L2 = uz(n.p, h.p), R = Math.min(h.k === 'D' ? 1.6 : .55, L1 * .45, L2 * .45);
      if (R > .05) { const A = ara(h.p, o.p, R / L1), B = ara(h.p, n.p, R / L2); os.push(Q.length + 2); for (let t = 0; t <= 4; t++) { const u = t / 4, x = ara(ara(A, h.p, u), ara(h.p, B, u), u); Q.push({ p: x, ...(t > 2 ? { k: n.k, tip: n.tip, ad: n.ad, ka: n.ka, kb: n.kb } : et) }); } continue; }
    }
    os.push(Q.length); Q.push({ p: h.p, ...et });
  }
  s = 0; Q[0].s = 0; for (let j = 1; j < Q.length; j++) { s += Q[j].dus ? 0 : uz(Q[j].p, Q[j - 1].p); Q[j].s = s + (Q[j].dus ? 1e-4 : 0); if (Q[j].dus) s += 1e-4; }
  for (const q of ad) { let j = cs.findIndex(v => v >= q.s - 1e-6); q.s = Q[os[j]].s; }
  ad.push({ t: 'varis', s, k: Q[Q.length - 1].k });
  ad.forEach((q, j) => q.m = (ad[j + 1]?.s ?? s) - q.s);
  let dis = 0; for (let j = 1; j < Q.length; j++) if (Q[j].k === 'D') dis += Q[j].s - Q[j - 1].s;
  const kat = ad.filter(q => q.t === 'asansor').length; const sure = s / 1.25 + kat * 28;
  return { a, b: r.son, Q, ad, m: s, dis, ic: s - dis, sure, katlar: [...new Set(Q.map(q => q.k))] };
}
/** s uzaklığındaki konum + yön */
export function konum(R, s, u = {}) {
  const Q = R.Q; let a = 1, b = Q.length - 1; s = Math.max(0, Math.min(R.m, s)); while (a < b) { const m = (a + b) >> 1; if (Q[m].s < s) a = m + 1; else b = m; }
  const p = Q[a - 1], q = Q[a], t = q.s > p.s ? (s - p.s) / (q.s - p.s) : 1; u.x = p.p[0] + (q.p[0] - p.p[0]) * t; u.y = p.p[1] + (q.p[1] - p.p[1]) * t; u.z = p.p[2] + (q.p[2] - p.p[2]) * t; u.k = q.k; u.tip = q.tip; u.ka = q.ka; u.kb = q.kb; u.dus = q.dus; u.i = a; return u;
}
