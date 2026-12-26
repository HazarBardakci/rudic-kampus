// Küçük QR okuyucu (sürüm 1–10). iPhone Safari'de hazır okuyucu olmadığı için; görüntü telefonda işlenir, hiçbir yere gönderilmez.
// blok düzeni: [hata düzeltme baytı, 1. grup sayı, veri, 2. grup sayı, veri] — sıra L M Q H
const BLOK = [[[7, 1, 19], [10, 1, 16], [13, 1, 13], [17, 1, 9]], [[10, 1, 34], [16, 1, 28], [22, 1, 22], [28, 1, 16]], [[15, 1, 55], [26, 1, 44], [18, 2, 17], [22, 2, 13]], [[20, 1, 80], [18, 2, 32], [26, 2, 24], [16, 4, 9]], [[26, 1, 108], [24, 2, 43], [18, 2, 15, 2, 16], [22, 2, 11, 2, 12]], [[18, 2, 68], [16, 4, 27], [24, 4, 19], [28, 4, 15]], [[20, 2, 78], [18, 4, 31], [18, 2, 14, 4, 15], [26, 4, 13, 1, 14]], [[24, 2, 97], [22, 2, 38, 2, 39], [22, 4, 18, 2, 19], [26, 4, 14, 2, 15]], [[30, 2, 116], [22, 3, 36, 2, 37], [20, 4, 16, 4, 17], [24, 4, 12, 4, 13]], [[18, 2, 68, 2, 69], [26, 4, 43, 1, 44], [24, 6, 19, 2, 20], [28, 6, 15, 2, 16]]];
const HIZA = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]], DUZEY = [1, 0, 3, 2]; // biçim biti → L M Q H sırası
const MASKE = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + (x / 3 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
const BICIM = Array.from({ length: 32 }, (_, d) => { let r = d << 10; for (let i = 14; i >= 10; i--) if (r >> i & 1) r ^= 0x537 << i - 10; return (d << 10 | r) ^ 0x5412; });
const US = new Uint8Array(512), LG = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { US[i] = US[i + 255] = x; LG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } }
const crp = (a, b) => a && b ? US[LG[a] + LG[b]] : 0, ters = a => US[255 - LG[a]];

/** Reed–Solomon düzeltmesi: B yerinde düzelir; olmuyorsa false */
function duzelt(B, ec) {
  const S = []; let var_ = false; for (let i = 0; i < ec; i++) { let s = 0; for (const b of B) s = crp(s, US[i]) ^ b; S.push(s); if (s) var_ = true; } if (!var_) return true;
  let C = [1], O = [1], L = 0, m = 1, b = 1; for (let n = 0; n < ec; n++) { let d = S[n]; for (let i = 1; i <= L; i++) d ^= crp(C[i] || 0, S[n - i]); if (!d) { m++; continue; } const T = [...C], k = crp(d, ters(b)); for (let i = 0; i < O.length; i++) C[i + m] = (C[i + m] || 0) ^ crp(k, O[i]); for (let i = 0; i < C.length; i++) C[i] ||= 0; if (2 * L <= n) { L = n + 1 - L; O = T; b = d; m = 1; } else m++; }
  if (L > ec >> 1) return false; const W = []; for (let i = 0; i < ec; i++) { let v = 0; for (let j = 0; j <= Math.min(i, L); j++) v ^= crp(C[j] || 0, S[i - j]); W.push(v); }
  let bul = 0; for (let i = 0; i < B.length; i++) { const p = B.length - 1 - i, xt = US[(255 - p) % 255]; let v = 0; for (let j = L; j >= 0; j--) v = crp(v, xt) ^ (C[j] || 0); if (v) continue; let w = 0; for (let j = ec - 1; j >= 0; j--) w = crp(w, xt) ^ W[j]; let tv = 0; for (let j = 1; j <= L; j += 2) { let u = C[j] || 0; for (let q = 1; q < j; q++) u = crp(u, xt); tv ^= u; } if (!tv) return false; B[i] ^= crp(US[p % 255], crp(w, ters(tv))); bul++; }
  if (bul !== L) return false; for (let i = 0; i < ec; i++) { let s = 0; for (const q of B) s = crp(s, US[i]) ^ q; if (s) return false; } return true;
}
/** Kare ızgaradan metin. al(x, y): modül koyu mu */
export function izgaraCoz(al, n) {
  const v = (n - 17) / 4; let bf = 0, bg = 0; for (let i = 0; i < 15; i++) { const a = i < 6 ? al(8, i) : i < 8 ? al(8, i + 1) : i === 8 ? al(7, 8) : al(14 - i, 8), b = i < 8 ? al(n - 1 - i, 8) : al(8, n - 15 + i); bf |= a << i; bg |= b << i; }
  let en = 9, f = 0; const fark = (a, b) => { let c = 0; for (a ^= b; a; a &= a - 1) c++; return c; }; BICIM.forEach((b, i) => { const u = Math.min(fark(b, bf), fark(b, bg)); if (u < en) { en = u; f = i; } }); if (en > 3) return null;
  const mk = MASKE[f & 7], H = HIZA[v - 1], son = H.length - 1, islev = (x, y) => x < 9 && y < 9 || x > n - 9 && y < 9 || x < 9 && y > n - 9 || x === 6 || y === 6 || v > 6 && (x > n - 12 && y < 6 || y > n - 12 && x < 6) || H.some((a, i) => H.some((b, j) => !(i === 0 && j === 0 || i === 0 && j === son || i === son && j === 0) && Math.abs(x - a) < 3 && Math.abs(y - b) < 3));
  const D = []; let ac = 0, nb = 0, yuk = true; for (let x = n - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = yuk ? n - 1 - i : i; for (const c of [x, x - 1]) if (!islev(c, y)) { ac = ac << 1 | (al(c, y) ^ (mk(c, y) === 0 ? 1 : 0)); if (++nb === 8) { D.push(ac); ac = nb = 0; } } } yuk = !yuk; }
  const [ec, n1, k1, n2 = 0, k2 = 0] = BLOK[v - 1][DUZEY[f >> 3]], B = [...Array(n1).fill(k1), ...Array(n2).fill(k2)].map(k => ({ k, b: [] })); let p = 0; for (let i = 0; i < Math.max(k1, k2); i++) for (const q of B) if (i < q.k) q.b.push(D[p++]); for (let i = 0; i < ec; i++) for (const q of B) q.b.push(D[p++]);
  const V = []; for (const q of B) { if (!duzelt(q.b, ec)) return null; V.push(...q.b.slice(0, q.k)); }
  let i = 0; const oku = c => { let r = 0; while (c--) { r = r << 1 | (V[i >> 3] >> 7 - (i & 7) & 1); i++; } return r; }, by = [], AN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', yz = s => { for (const c of s) by.push(c.charCodeAt(0)); };
  while (i + 4 <= V.length * 8) { const m = oku(4); if (!m) break; if (m === 4) { let c = oku(v < 10 ? 8 : 16); while (c--) by.push(oku(8)); } else if (m === 2) { let c = oku(v < 10 ? 9 : 11); for (; c > 1; c -= 2) { const q = oku(11); yz(AN[q / 45 | 0] + AN[q % 45]); } if (c) yz(AN[oku(6)]); } else if (m === 1) { let c = oku(v < 10 ? 10 : 12); for (; c > 2; c -= 3) yz(String(oku(10)).padStart(3, '0')); if (c) yz(String(oku(c === 2 ? 7 : 4)).padStart(c, '0')); } else if (m === 7) oku(8); else return null; }
  try { return decodeURIComponent(by.map(b => '%' + b.toString(16).padStart(2, '0')).join('')); } catch { return null; }
}
/** Dört noktadan izdüşüm: modül → piksel */
function izdusum(A, B) {
  const M = []; for (let i = 0; i < 4; i++) { const [x, y] = A[i], [u, v] = B[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; if (Math.abs(M[c][c]) < 1e-9) return null; for (let r = 0; r < 8; r++) if (r !== c) { const k = M[r][c] / M[c][c]; for (let j = c; j < 9; j++) M[r][j] -= k * M[c][j]; } }
  const h = M.map((r, i) => r[8] / r[i]); return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
}
/** Gri görüntüden (w × h bayt) QR metni; yoksa null */
export function qrCoz(G, w, h) {
  const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += G[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  for (const bol of [7, 16, 3]) { // yerel eşik: gölge ve parlama için üç ayrı pencere
    const r = Math.max(8, Math.round(Math.min(w, h) / bol / 2)), K = new Uint8Array(w * h); for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), o = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); K[y * w + x] = G[y * w + x] < o * .94 - 2 ? 1 : 0; } }
    const s = coz2(K, w, h); if (s) return s;
  } return null;
}
function coz2(K, w, h) {
  const F = [], oran = a => { const t = a[0] + a[1] + a[2] + a[3] + a[4], m = t / 7; return t >= 7 && Math.abs(a[0] - m) < m * .6 && Math.abs(a[1] - m) < m * .6 && Math.abs(a[2] - 3 * m) < m * 1.3 && Math.abs(a[3] - m) < m * .6 && Math.abs(a[4] - m) < m * .6; };
  const hat = (x, y, dx, dy, en) => { const k = (i) => { const X = x + dx * i, Y = y + dy * i; return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : K[Y * w + X]; }, a = [0, 0, 0, 0, 0]; let i = 0; while (k(i) === 1 && a[2] <= en) { a[2]++; i++; } const u = i; while (k(i) === 0 && a[3] <= en) { a[3]++; i++; } while (k(i) === 1 && a[4] <= en) { a[4]++; i++; } i = -1; while (k(i) === 1 && a[2] <= en) { a[2]++; i--; } const v = i; while (k(i) === 0 && a[1] <= en) { a[1]++; i--; } while (k(i) === 1 && a[0] <= en) { a[0]++; i--; } return oran(a) ? { c: (u + v) / 2, m: (a[0] + a[1] + a[2] + a[3] + a[4]) / 7 } : null; };
  for (let y = 1; y < h; y += 2) {
    const Q = []; let b = 0; for (let x = 1; x <= w; x++) if (x === w || K[y * w + x] !== K[y * w + x - 1]) { Q.push([b, x - b, K[y * w + b]]); b = x; }
    for (let i = 0; i + 4 < Q.length; i++) { if (!Q[i][2] || !oran([Q[i][1], Q[i + 1][1], Q[i + 2][1], Q[i + 3][1], Q[i + 4][1]])) continue; const mx = Math.round(Q[i + 2][0] + Q[i + 2][1] / 2 - .5), en = Q[i + 2][1] * 3, dk = hat(mx, y, 0, 1, en); if (!dk) continue; const cy = y + dk.c, yt = hat(mx, Math.round(cy), 1, 0, en); if (!yt) continue; const cx = mx + yt.c, m = (dk.m + yt.m) / 2, f = F.find(f => Math.hypot(f.x - cx, f.y - cy) < m * 2.5); if (f) { f.x = (f.x * f.n + cx) / (f.n + 1); f.y = (f.y * f.n + cy) / (f.n + 1); f.m = (f.m * f.n + m) / (f.n + 1); f.n++; } else F.push({ x: cx, y: cy, m, n: 1 }); }
  }
  F.sort((a, b) => b.n - a.n); F.length = Math.min(F.length, 9); const U = [], uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) for (let k = j + 1; k < F.length; k++) for (const [t, a, b] of [[F[i], F[j], F[k]], [F[j], F[i], F[k]], [F[k], F[i], F[j]]]) { const p = uz(t, a), q = uz(t, b), c = uz(a, b), cs = ((a.x - t.x) * (b.x - t.x) + (a.y - t.y) * (b.y - t.y)) / (p * q); if (Math.abs(cs) > .5 || Math.max(p, q) / Math.min(p, q) > 1.8 || c < Math.max(p, q)) continue; const mm = [t.m, a.m, b.m], er = Math.max(...mm) / Math.min(...mm); if (er > 2.2) continue; const cr = (a.x - t.x) * (b.y - t.y) - (a.y - t.y) * (b.x - t.x); U.push({ t, a: cr > 0 ? a : b, b: cr > 0 ? b : a, p: Math.abs(cs) + Math.abs(Math.log(p / q)) + er - 1 - Math.min(t.n, a.n, b.n, 4) * .4 }); }
  U.sort((a, b) => a.p - b.p); for (const { t, a, b } of U.slice(0, 8)) {
    const boy = (p, q) => uz(p, q) ** 2 / Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) / ((p.m + q.m) / 2), n0 = (boy(t, a) + boy(t, b)) / 2 + 7, v0 = Math.round((n0 - 17) / 4);
    for (const v of [v0, v0 + 1, v0 - 1, v0 + 2, v0 - 2]) {
      if (v < 1 || v > 10) continue; const n = v * 4 + 17, g = n - 7, ex = [(a.x - t.x) / g, (a.y - t.y) / g], ey = [(b.x - t.x) / g, (b.y - t.y) / g], af = (x, y) => [t.x + ex[0] * (x - 3.5) + ey[0] * (y - 3.5), t.y + ex[1] * (x - 3.5) + ey[1] * (y - 3.5)], al = ([x, y]) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= w || y >= h ? 0 : K[y * w + x]; }, D = [];
      // dördüncü köşe: karelerin boyundan eğim kestirilir (uzaktaki kare küçük görünür), sonra yakınındaki hizalama karesi aranır
      const [wt, wa, wb] = [t, a, b].map(q => q.m ** -.667), w4 = wa + wb - wt, ust = [[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5]], pt = [[t.x, t.y], [a.x, a.y], [b.x, b.y]], eg = w4 > wt * .2 && izdusum([...ust, [n - 3.5, n - 3.5]], [...pt, [(a.x * wa + b.x * wb - t.x * wt) / w4, (a.y * wa + b.y * wb - t.y * wt) / w4]]);
      for (const on of eg ? [eg, af] : [af]) {
        if (v > 1) { const L = []; for (let dy = -4.5; dy <= 4.5; dy += .5) for (let dx = -4.5; dx <= 4.5; dx += .5) { let p = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) p += al(on(n - 6.5 + dx + x, n - 6.5 + dy + y)) === (Math.max(Math.abs(x), Math.abs(y)) === 1 ? 0 : 1) ? 1 : -1; if (p >= 11) L.push([p - Math.hypot(dx, dy) * .3, dx, dy]); } L.sort((a, b) => b[0] - a[0]); const S = []; for (const [, dx, dy] of L) { if (S.length > 3) break; if (S.some(q => Math.hypot(q[0] - dx, q[1] - dy) < 1.2)) continue; let sx = 0, sy = 0, c = 0; for (const [p, x, y] of L) if (Math.hypot(x - dx, y - dy) < .8) { sx += x; sy += y; c++; } S.push([sx / c, sy / c]); } for (const [x, y] of S) D.push(izdusum([...ust, [n - 6.5, n - 6.5]], [...pt, on(n - 6.5 + x, n - 6.5 + y)])); }
        D.push(on);
      }
      for (const H of D) { if (!H) continue; const s = izgaraCoz((x, y) => al(H(x + .5, y + .5)), n); if (s) return s; }
    }
  } return null;
}
