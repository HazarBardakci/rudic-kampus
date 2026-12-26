// Bir noktanın kameradan görünüp görünmediği: arada bina ya da oda duvarı var mı. Saf hesap (test/gizle.test.js).
/** Çizginin (ax,az → bx,bz) çokgenin içinde kaldığı aralıklar: [t0, t1] listesi */
export function icAralik(p, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, T = [0, 1]; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[i][0] - p[j][0], ez = p[i][1] - p[j][1], k = dx * ez - dz * ex; if (Math.abs(k) < 1e-9) continue; const qx = p[j][0] - ax, qz = p[j][1] - az, t = (qx * ez - qz * ex) / k, u = (qx * dz - qz * dx) / k; if (t > 0 && t < 1 && u >= 0 && u <= 1) T.push(t); }
  T.sort((a, b) => a - b); const Y = []; for (let i = 1; i < T.length; i++) { const m = (T[i - 1] + T[i]) / 2; if (T[i] - T[i - 1] > 1e-6 && ic(p, ax + dx * m, az + dz * m)) Y.push([T[i - 1], T[i]]); } return Y;
}
function ic(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
/** Kameradan [x, y, z] noktasına bakışı bir bina kesiyor mu. kutle: [x0, x1, z0, z1, yükseklik, çokgen]. pay: noktanın dibindeki kendi duvarı sayılmaz (metre) */
export function binaArkasi(kutle, kx, ky, kz, x, y, z, pay = 1.2) {
  const L = Math.hypot(x - kx, y - ky, z - kz); if (L <= pay) return false; const s = 1 - pay / L, bx = kx + (x - kx) * s, by = ky + (y - ky) * s, bz = kz + (z - kz) * s, x0 = Math.min(kx, bx), x1 = Math.max(kx, bx), z0 = Math.min(kz, bz), z1 = Math.max(kz, bz), en = Math.min(ky, by);
  for (const [a0, a1, c0, c1, h, p] of kutle) { if (en >= h || a0 > x1 || a1 < x0 || c0 > z1 || c1 < z0) continue; for (const [t0, t1] of icAralik(p, kx, kz, bx, bz)) if (Math.min(ky + (by - ky) * t0, ky + (by - ky) * t1) < h - .3) return true; } return false;
}
/** Kat içinde göz hizasında: araya kapalı bir oda giriyor mu. odalar: [{ p }] */
export function odaArkasi(odalar, kx, kz, x, z, pay = .7) {
  const L = Math.hypot(x - kx, z - kz); if (L <= pay) return false; const s = 1 - pay / L, bx = kx + (x - kx) * s, bz = kz + (z - kz) * s; for (const o of odalar) { if (ic(o.p, kx, kz)) continue; for (const [t0, t1] of icAralik(o.p, kx, kz, bx, bz)) if ((t1 - t0) * L > .4) return true; } return false;
}
