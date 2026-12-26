import { Sahne, T, SURUM, ZAYIF, ara } from './sahne.js';
import { Iz } from './iz.js';
import { Serit } from './serit.js';
import { Asansor } from './asansor.js';
import { benBagla, konumBagla, agKur, rota, konum, enKisa } from './rota.js';
import { Takip, rotadaYer, AYAR } from './takip.js';
import { binaArkasi, odaArkasi } from './gizle.js';
import { Deneme, Sensor, izinIste, qrAyir, qrTara, gpsIzle } from './canli.js';
import { t, yer, dil, dilSec, DIL } from './dil.js';
const $ = s => document.querySelector(s), ek = (e, h) => { const d = document.createElement(e); if (h != null) d.innerHTML = h; return d; }, ik = a => `<svg><use href="#i-${a}"/></svg>`, kis = (v, a, b) => Math.max(a, Math.min(b, v)), kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sakla = (k, d) => { try { if (d === undefined) return localStorage.getItem('rudic-' + k); localStorage.setItem('rudic-' + k, d); } catch { return null; } };
const q0 = new URLSearchParams(location.search), Dm = { mod: 'dis', bas: 'mb', hedef: null, tercih: 'asansor', kat: null, etiket: true, renk: true, trafik: true, ses: false };
let S, P, G, C, iz, asn = null, icHazir = null, R = null, Y = null; const ODA = new Map();

// ───────── yörünge kamerası ─────────
const K = { h: new T.Vector3(-1, 7.5, 5), a: 0, e: .3, u: 60, fov: 50, dx: 0, dy: 0, mo: { a: 0, e: 0, x: 0, y: 0, z: 0, u: 0 }, elle: false, uc: null, min: 12, max: 300, eMin: .07, eMax: 1.52 };
const uygulaKam = () => { const c = S.kam, ce = Math.cos(K.e); c.position.set(K.h.x + Math.sin(K.a) * ce * K.u, K.h.y + Math.sin(K.e) * K.u, K.h.z + Math.cos(K.a) * ce * K.u); if (Dm.mod !== 'kat' && S.disAcik) { for (let e = K.e; e < 1.5 && engel(c.position.x, c.position.y, c.position.z); e += .05) { const q = Math.cos(e); c.position.set(K.h.x + Math.sin(K.a) * q * K.u, K.h.y + Math.sin(e) * K.u, K.h.z + Math.cos(K.a) * q * K.u); } for (let n = 0; n < 60 && engel(c.position.x, c.position.y, c.position.z); n++) c.position.y += 1.5; } c.up.set(0, 1, 0); c.lookAt(K.h); fovAyar(K.fov); kaydir(K.dy, K.dx); };
/** Kamera hiçbir binanın içine giremez: girerse yükselerek çatının üstüne çıkar. */
function engel(x, y, z) { for (const [x0, x1, z0, z1, h, p] of C.kutle || []) if (y < h + 1.2 && x > x0 - 1.5 && x < x1 + 1.5 && z > z0 - 1.5 && z < z1 + 1.5) { if (icinde(p, x, z)) return true; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const dx = p[j][0] - p[i][0], dz = p[j][1] - p[i][1], t = kis(((x - p[i][0]) * dx + (z - p[i][1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - p[i][0] - dx * t, z - p[i][1] - dz * t) < 1.1) return true; } } return false; }
const fovAyar = f => { if (Math.abs(S.kam.fov - f) > .01) { S.kam.fov = f; S.kam.updateProjectionMatrix(); } };
function kaydir(dy, dx = 0) { const w = innerWidth, h = innerHeight; if (!dy && !dx) { if (S.kam.view) S.kam.clearViewOffset(); } else S.kam.setViewOffset(w, h, dx, dy, w, h); }
function uc(h, sure = 1.1) { // kamerayı yumuşakça götür
  const b = { h: K.h.clone(), a: K.a, e: K.e, u: K.u, dx: K.dx, dy: K.dy, fov: K.fov }; let da = (h.a ?? K.a) - b.a; da = Math.atan2(Math.sin(da), Math.cos(da)); dur(); K.elle = false; K.uc = { b, h: { ...b, ...h }, da, t: 0, s: matchMedia('(prefers-reduced-motion:reduce)').matches ? .01 : sure };
}
function kamAdim(dt) {
  if (K.uc) { const u = K.uc; u.t = Math.min(1, u.t + dt / u.s); const p = u.t, e = u.yum ? p * p * (3 - 2 * p) : p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; K.h.lerpVectors(u.b.h, u.h.h, e); K.a = u.b.a + u.da * e; for (const k of ['e', 'u', 'dx', 'dy', 'fov']) K[k] = u.b[k] + (u.h[k] - u.b[k]) * e; if (p >= 1) K.uc = null; uygulaKam(); return true; }
  const m = K.mo; if (!hareketli()) return false; const f = 1 - Math.pow(1 - (Dm.mod === 'kat' ? .085 : .09), dt * 60), g = 1 - Math.pow(.78, dt * 60); // Veyra ile aynı sönüm
  K.a += m.a * f; K.e = kis(K.e + m.e * f, K.eMin, K.eMax); K.h.x += m.x * f; K.h.y += m.y * f; K.h.z += m.z * f; K.u = kis(K.u * Math.exp(m.u * g), K.min, K.max); for (const k of ['a', 'e', 'x', 'y', 'z']) m[k] *= 1 - f; m.u *= 1 - g; sinirla(); uygulaKam(); return true;
}
const hareketli = () => { const m = K.mo; return Math.abs(m.a) + Math.abs(m.e) + Math.abs(m.u) > 2e-5 || Math.abs(m.x) + Math.abs(m.y) + Math.abs(m.z) > 2e-4; };
function dur() { for (const k in K.mo) K.mo[k] = 0; }
// Gezinme Veyra ile birebir. Harita: tek parmak / sol tuş kaydırır, iki parmak / sağ tuş çevirir. Kat görünümü: tek parmak / sol tuş çevirir, iki parmak / sağ tuş kaydırır. Tekerlek ve parmak açma yakınlaştırır.
const par = new Map(); let ilk = null, bak = { a: 0, e: 0, t: 0 }, gozFov = null;
const gozde = () => Dm.mod === 'yuru' && Y?.ek === 'goz', haritada = () => Dm.mod === 'dis' || Dm.mod === 'rota';
function cevir(dx, dy) { const k = 2 * Math.PI / innerHeight * (Dm.mod === 'kat' ? .6 : 1); K.mo.a -= dx * k; K.mo.e += dy * k; }
function surukle(dx, dy) {
  if (Dm.mod === 'yuru') return cevir(dx, dy); const k = 2 * K.u * Math.tan(K.fov * Math.PI / 360) / innerHeight, m = K.mo, c = Math.cos(K.a), s = Math.sin(K.a);
  if (Dm.mod === 'kat') { const se = Math.sin(K.e); m.x += (-dx * c - dy * s * se) * k; m.y += dy * Math.cos(K.e) * k; m.z += (dx * s - dy * c * se) * k; } else { m.x += (-dx * c - dy * s) * k; m.z += (dx * s - dy * c) * k; m.y += (1.5 - K.h.y - m.y) * Math.min(1, Math.hypot(dx, dy) * k / 28); }
}
function sinirla() { const L = haritada() ? [-340, 88, -74, 102, -5, 24] : [-26, 26, -22, 22, -26, 46]; K.h.x = kis(K.h.x, L[0], L[1]); K.h.z = kis(K.h.z, L[2], L[3]); K.h.y = kis(K.h.y, L[4], L[5]); }
const elle = () => { if (TUR) turBitir(true); K.uc = null; K.elle = true; if (Y) Y.serbest = 3; S.istek = true; };
function girdi(el) {
  el.addEventListener('pointerdown', e => { if (TUR) turBitir(true); try { el.setPointerCapture(e.pointerId); } catch { } par.set(e.pointerId, [e.clientX, e.clientY]); ilk = par.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button } : null; kapatAyar(); if (e.pointerType === 'mouse') el.style.cursor = 'grabbing'; if (e.button === 1) e.preventDefault(); });
  el.addEventListener('pointermove', e => {
    const o = par.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1];
    if (par.size === 1) {
      par.set(e.pointerId, n); if (ilk && Math.hypot(n[0] - ilk.x, n[1] - ilk.y) > 6) ilk = null; if (gozde()) { bak.a += dx * .0045; bak.e = kis(bak.e + dy * .003, -.9, .8); bak.t = 2.5; S.istek = true; return; }
      if (ilk) return void par.set(e.pointerId, o); elle(); const sag = !!(e.buttons & 2) !== !!(e.buttons & 1 && (e.ctrlKey || e.metaKey || e.shiftKey)); if (e.buttons & 4) K.mo.u += dy * .006; else if (sag !== (Dm.mod === 'kat')) cevir(dx, dy); else surukle(dx, dy);
    } else if (par.size === 2) {
      ilk = null; const [p, q] = [...par.values()], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); par.set(e.pointerId, n); const [r, s] = [...par.values()], d1 = Math.max(20, Math.hypot(r[0] - s[0], r[1] - s[1])); if (gozde()) { gozFov = kis((gozFov ?? S.kam.fov) * d0 / d1, 45, 105); S.istek = true; return; }
      elle(); K.u = kis(K.u * d0 / d1, K.min, K.max); if (Dm.mod === 'kat') surukle(dx / 2, dy / 2); else cevir(dx / 2, dy / 2); uygulaKam();
    }
  });
  const bit = e => { if (!par.delete(e.pointerId)) return; el.style.cursor = ''; if (ilk && ilk.b === 0 && performance.now() - ilk.t < 600 && e.type === 'pointerup') dokun(ilk.x, ilk.y); ilk = null; };
  el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit); el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('wheel', e => { e.preventDefault(); const d = kis(e.deltaY * (e.deltaMode === 1 ? 33 : 1) * (e.ctrlKey ? 5 : 1), -160, 160); if (gozde()) { gozFov = kis((gozFov ?? S.kam.fov) + d * .03, 45, 105); S.istek = true; } else { elle(); K.mo.u += d * .0011; } }, { passive: false });
  addEventListener('keydown', e => {
    if (/INPUT/.test(document.activeElement?.tagName)) return; const h = innerHeight * .13, f = { ArrowLeft: [h, 0], ArrowRight: [-h, 0], ArrowUp: [0, h], ArrowDown: [0, -h], a: [h, 0], d: [-h, 0], w: [0, h], s: [0, -h] }[e.key];
    if (f && !gozde() && !e.metaKey && !e.ctrlKey) { e.preventDefault(); elle(); surukle(...f); } else if (/^[qe]$/i.test(e.key) && !gozde()) { elle(); K.mo.a += (/q/i.test(e.key) ? 1 : -1) * Math.PI / 4; } else if (/^[+=-]$/.test(e.key) && !e.metaKey && !e.ctrlKey) { elle(); K.mo.u += e.key === '-' ? .285 : -.285; }
    else if (e.key === 'Escape') { if (!$('#qrOku').hidden) qrKapat(); else if (!$('#qrP').hidden) $('#qrP').hidden = true; else if (!$('#arama').hidden) aramaKapat(); else if (TUR) turBitir(); else if (Dm.mod === 'yuru') bitir(); else if (Dm.mod !== 'dis') evet(); } else if (e.key === ' ' && Y) { e.preventDefault(); oynat(); }
  });
}
const oran = () => innerWidth / innerHeight;
/** Noktaları (kutu köşeleri, rota) verilen boş alana tam sığdıran kamera: merkez ve uzaklık birlikte çözülür */
const yatay = () => innerHeight <= 480 && innerWidth > innerHeight;
function sigNokta(N, a, e, fov, ust, alt, yan = 14, sol = 0) { // sol: yatay ekranda panelin kapladığı genişlik
  const w = innerWidth, h = innerHeight, tv = Math.tan(fov * Math.PI / 360), bh = Math.max(160, h - ust - alt) / h, bw = Math.max(200, w - 2 * yan - sol) / w, tx = tv * w / h * bw, ty = tv * bh, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), c = [0, 0, 0]; let u = 10;
  const sag = [ca, 0, -sa], yuk = [-sa * se, ce, -ca * se], ger = [sa * ce, se, ca * ce], n = (p, b) => (p[0] - c[0]) * b[0] + (p[1] - c[1]) * b[1] + (p[2] - c[2]) * b[2];
  for (const i of [0, 1, 2]) { let m = 1e9, M = -1e9; for (const p of N) { m = Math.min(m, p[i]); M = Math.max(M, p[i]); } c[i] = (m + M) / 2; }
  for (let t = 0; t < 14; t++) { u = 4; for (const p of N) u = Math.max(u, Math.abs(n(p, sag)) / tx + n(p, ger), Math.abs(n(p, yuk)) / ty + n(p, ger)); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of N) { const d = u - n(p, ger), x = n(p, sag) / d, y = n(p, yuk) / d; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (const i of [0, 1, 2]) c[i] += ((x0 + x1) / 2 * sag[i] + (y0 + y1) / 2 * yuk[i]) * u * .85; }
  return { h: new T.Vector3(...c), a, e, u, dx: (document.documentElement.dir === 'rtl' ? 1 : -1) * sol / 2, dy: (alt - ust) / 2, fov };
}
const kutu = (x0, x1, y0, y1, z0, z1) => { const L = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) L.push([x, y, z]); return L; };
// ───────── etiketler ─────────
const E = { k: $('#etiketler'), L: [] };
function etiketKur(L) { E.k.replaceChildren(); E.L = L.map(o => { const d = ek(o.git ? 'button' : 'div', o.h); d.className = 'et ' + (o.c || ''); if (o.git) d.onclick = o.git; E.k.append(d); return { ...o, d, w: d.offsetWidth, hh: d.offsetHeight }; }); S.istek = true; }
const _v = new T.Vector3();
/** Yazı bir binanın ya da (göz hizasında) odanın arkasında mı: duvarın içinden yazı görünmez */
function arkada(p) {
  const c = S.kam.position, k = Y && gozde() ? Y.c?.k : null; if (P.kat[k]) return odaArkasi(P.kat[k].oda.filter(o => o.p && !ACIK_TUR.includes(o.tur)), c.x, c.z, p[0], p[2]);
  return S.disAcik && binaArkasi(C.kutle || [], c.x, c.y, c.z, p[0], p[1], p[2]);
}
const ACIK_TUR = ['koridor', 'dikey', 'bosluk', 'fuaye', 'giris'];
function etiketCiz() {
  const w = innerWidth, h = innerHeight, dolu = [], yt = yatay(), ust = yt ? 8 : haritada() ? (TUR ? 8 : $('#ust').offsetHeight + 16) : 66, alt = yt ? h - 8 : Dm.mod === 'rota' ? $('#kart').offsetTop - 4 : h - 70;
  for (const o of E.L) {
    const p = typeof o.p === 'function' ? o.p() : o.p; let g = !!p; if (g) { _v.set(p[0], p[1], p[2]); const uz = _v.distanceTo(S.kam.position); _v.project(S.kam); g = _v.z < 1 && uz < (o.uz || 1e9) && !arkada(p); }
    let x, y; if (g) { x = (_v.x + 1) / 2 * w - (o.sol ? 0 : o.w / 2); y = (1 - _v.y) / 2 * h - (o.orta ? o.hh / 2 : o.hh + 6); if (o.kelep) { x = kis(x, 6, w - o.w - (Dm.mod === 'rota' ? 66 : 6)); if (Dm.mod === 'rota') y = kis(y, ust + 2, alt - o.hh - 4); } g = x > -o.w * .4 && x < w - o.w * .6 && y > (o.c === 'ben' ? 0 : ust) && y < alt; }
    if (g && !o.once) for (const b of dolu) if (x < b[2] + 3 && x + o.w > b[0] - 3 && y < b[3] + 2 && y + o.hh > b[1] - 2) { g = false; break; }
    if (g) { dolu.push([x, y, x + o.w, y + o.hh]); o.d.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; } if (o.g !== g) { o.g = g; o.d.classList.toggle('sak', !g); }
  }
}
function disEtiket() { const e = Dm.etiket ? [
  { h: ik('kat') + '<span>RUDİC</span>', c: 'koyu', p: [0, 24.5, 4], git: () => katlara('hepsi') }, { h: ik('metrobus') + '<span>Darülaceze-Perpa</span>', c: 'kir', p: [-262, -.9, 55.5], git: () => { basla_('mb'); hedefle('Z01'); } },
  { h: '<span>' + yer('Ana Giriş') + '</span>', p: [-9.3, 3.9, 4.6], git: () => { basla_('giris'); hedefle('Z01'); } }, { h: '<span>' + yer('Dereyolu Köprüsü') + '</span>', p: [-84, 2, 46], uz: 330 }, { h: '<span>' + yer('Ayyıldız Sokağı') + '</span>', p: [34, .6, 19], uz: 120 }, { h: '<span>D100</span>', p: [20, -4.6, 37], uz: 150 }] : []; etiketKur(e); }

// ───────── durum geçişleri ─────────
function mod(m) { if (TUR) turBitir(true); Dm.mod = m; for (const k of ['dis', 'kat', 'rota', 'yuru']) document.body.classList.toggle('m-' + k, k === m); $('#katUst').hidden = $('#katAlani').hidden = m !== 'kat'; $('#hud').hidden = m !== 'yuru'; $('#gosterge').hidden = true; if (m !== 'yuru') { canliBit(); Y = null; canliDur(); asn?.adim(false, 0, 0, {}, false); serit.g.visible = false; if (iz) iz.levha.visible = iz.kapi.visible = false; } kapatAyar(); dur(); K.eMin = m === 'kat' ? .12 : .07; K.min = m === 'kat' ? 6 : m === 'yuru' ? 8 : 12; K.max = m === 'kat' ? 160 : 325; yakin(m === 'kat' ? 1.5 : .3); }
function yakin(n) { if (S.kam.near !== n) { S.kam.near = n; S.kam.updateProjectionMatrix(); } }
/** Ağır parça beklenirken küçük dönen im; 180 ms'den kısa işlerde görünmez */
let bekN = 0; async function bekle(p) { const z = setTimeout(() => $('#bekle').hidden = false, 180); bekN++; try { return await p; } finally { clearTimeout(z); if (!--bekN) $('#bekle').hidden = true; } }
const flas = () => { const p = $('#perde'); p.style.transition = 'none'; p.classList.add('ac'); void p.offsetWidth; p.style.transition = ''; requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('ac'))); };
let perdeN = 0; function perdele(f) { const p = $('#perde'), n = ++perdeN; p.classList.add('ac'); setTimeout(() => { f(); requestAnimationFrame(() => requestAnimationFrame(() => n === perdeN && p.classList.remove('ac'))); }, 190); }
function kartKapat() { $('#kart').hidden = true; document.body.classList.remove('kartli'); }
function kartAc(h) { const k = $('#kart'); k.innerHTML = h; k.hidden = false; k.scrollTop = 0; document.body.classList.add('kartli'); return k; }
const EV = () => sigNokta(kutu(-12.6, 9, -.5, 22.5, -4, 5), -.5, .14, 50, yatay() ? 16 : 150, yatay() ? 16 : 96, yatay() ? 30 : 8, yatay() ? 330 : 0);
/** Kampüs turu: kamera durakları sırayla gezer; ekrana dokununca ya da "Turu bitir" ile biter. */
let TUR = null; const TURL = [['Ön cephe', [-1, 8, 4], -.42, .16, 46, 3.2], ['Ana Giriş', [-9, 3.5, 4], -.95, .13, 21, 4.6], ['Metrobüsten okula yol', [-50, 0, 16], -1.02, .5, 112, 6], ['Dereyolu Köprüsü', [-88, 0, 40], -.7, .4, 66, 5.2], ['Darülaceze-Perpa Metrobüs', [-255, -4, 55], .5, .34, 62, 7], ['Arka cephe', [-1, 11, -1], 2.18, .44, 46, 7], ['Çatı ve teras', [-2, 19, 0], 4.6, .78, 44, 5.5], ['RUDİC Binası', null, 0, 0, 0, 4.6]];
function turBaslat() { evet(); TUR = { i: -1, b: 0 }; document.body.classList.add('tur'); $('#turBar').hidden = false; turSonraki(); }
function turSonraki() { const i = ++TUR.i; if (i >= TURL.length) return turBitir(); const [ad, h, a, e, u, s] = TURL[i]; $('#turAd').textContent = ad === 'RUDİC Binası' ? t('bina') : yer(ad); $('#turC').style.width = (i + 1) / TURL.length * 100 + '%'; const dar = oran() < .8 ? 1.25 : 1; uc(h ? { h: new T.Vector3(...h), a, e, u: u * dar, dx: 0, dy: 0 } : EV(), s); K.uc.yum = 1; TUR.b = azHareket() ? 3.2 : .7; }
function turBitir(kal) { if (!TUR) return; TUR = null; document.body.classList.remove('tur'); $('#turBar').hidden = true; if (!kal) { K.uc = null; uc(EV()); } S.istek = true; }
const turAdim = dt => { if (TUR && !K.uc && (TUR.b -= dt) <= 0) turSonraki(); };
function evet(aniden) { const ic = Dm.mod === 'kat'; const f = () => { mod('dis'); kartKapat(); rotaSil(); Dm.hedef = null; R = null; renkSil(); S.gorunum({ dis: true }); disEtiket(); ustYaz(); if (ic || aniden) { Object.assign(K, EV()); K.uc = null; uygulaKam(); } else uc(EV()); adres(); }; ic ? perdele(f) : f(); }

// ───────── katlar ─────────
const KATLAR = () => P.sira, gosterilen = k => k === 'hepsi' ? KATLAR() : [k];
/** Katlar Veyra ile aynı: birleşikken gerçek bina durur; düğmeye basınca cephe kat kat açılır, yeniden basınca kapanır. */
const ARM = 7, AY = { v: 0, don: null }; let AN = null; // v: katlar arası boşluk (0 = birleşik) ; don: kat içinden dönülecek görünüm ; AN: süren geçiş
const azHareket = () => matchMedia('(prefers-reduced-motion:reduce)').matches, tumu = k => Object.fromEntries(P.sira.map(q => [q, k === 'hepsi' || q === k ? 1 : 0]));
function gecis(h, sure, kam) { const d = S.dl; AN = { t: 0, s: azHareket() ? .01 : sure, b: { ar: d.ar, acik: d.acik, sol: { ...d.sol } }, h }; S.solmaAyar(true); if (kam) { uc(kam, sure); K.uc.yum = 1; } S.istek = true; }
function gecisAdim(dt) {
  if (!AN) return; const A = AN; A.t = Math.min(1, A.t + dt / A.s); const e = A.t * A.t * (3 - 2 * A.t), f = (a, b) => a + (b - a) * e, sol = {}; for (const k of P.sira) sol[k] = f(A.b.sol[k], A.h.sol[k]); S.dilim(f(A.b.ar, A.h.ar), f(A.b.acik, A.h.acik), sol); renkYer();
  if (Dm.kat === 'hepsi' && !A.surgu) $('#ayirS').value = S.dl.ar / ARM * 100; if (A.t === 1) { AN = null; S.solmaAyar(false); }
}
function katlara(k, oda, ac) {
  const once = Dm.mod === 'kat'; if (once && k === 'hepsi' && Dm.kat === 'hepsi') { if (AY.v) ayirla(0); return; }
  const f = async () => {
    const eski = Dm.kat; if (!once) { mod('kat'); kartKapat(); rotaSil(); AY.v = 0; AY.don = null; AN = null; Dm.kat = null; } await bekle(Promise.all((k === 'hepsi' ? P.sira : [k]).map(x => S.kat(x)))); if (Dm.mod !== 'kat' || !once && Dm.kat) return; Dm.kat = k;
    if (!once) { S.dl = { ar: 0, acik: +(k !== 'hepsi'), sol: tumu(k) }; S.gorunum({ dilim: true }); const h = katKam(k); Object.assign(K, h, { a: h.a - .2, u: h.u * 1.12 }); uygulaKam(); uc(h, .85); }
    else if (k === 'hepsi') { const d = AY.don; AY.don = null; AY.v = d ? d.v : 0; gecis({ ar: AY.v * ARM, acik: +!!AY.v, sol: tumu(k) }, d ? 1 : .85, d ? d.kam : katKam(k)); }
    else { if (eski === 'hepsi' && AY.v) AY.don = { v: AY.v, kam: { h: K.h.clone(), a: K.a, e: K.e, u: K.u, dx: K.dx, dy: K.dy, fov: K.fov } }; gecis({ ar: AY.don ? AY.don.v * ARM : 0, acik: 1, sol: tumu(k) }, AY.don ? 1 : .85, katKam(k)); }
    katCubuk(); renkKur(); katEtiket(); if (oda) odaKart(oda); adres(); if (ac && k === 'hepsi' && !AY.v) setTimeout(() => { if (Dm.mod === 'kat' && Dm.kat === 'hepsi' && !AY.v && !par.size) ayirla(.4); }, azHareket() ? 0 : 520);
  }; once ? f() : perdele(f);
}
/** v = 0 birleştirir, v > 0 ayırır. Yarıda basılırsa bulunduğu yerden devam eder. */
function ayirla(v, surgu) {
  if (Dm.mod !== 'kat' || Dm.kat !== 'hepsi') return; const o = AY.v, el = K.elle; AY.v = v; const h = katKam('hepsi', K.a, K.e), yol = Math.max(Math.abs(+!!v - S.dl.acik), Math.abs(v * ARM - S.dl.ar) / 5); if (el && !!o === !!v) { h.h = K.h.clone(); h.u = K.u; h.dx = K.dx; h.dy = K.dy; }
  gecis({ ar: v * ARM, acik: +!!v, sol: tumu('hepsi') }, surgu ? .095 : kis(.92 * Math.sqrt(yol), .18, .92), h); AN.surgu = surgu; K.elle = el && !!o === !!v; if (!!o !== !!v) { katCubuk(); renkKur(); }
}
const KA = -.38, KT = () => oran() < .8 ? -1.42 : KA; // kat görünümü yönü
const pay = y => yatay() ? [16, 16, 62, 340] : [92, 138, y, 0], kotY = (k, ar) => P.kat[k].kot + ar * (P.sira.indexOf(k) - 4);
function katKam(k, a = k === 'hepsi' ? KA : KT(), e) {
  const n = [], ekle = (q, y0, y1) => { for (const p of P.kat[q].dis) n.push([p[0], y0, p[1]], [p[0], y1, p[1]]); };
  if (k === 'hepsi') { if (AY.v) for (const q of P.sira) { const y = kotY(q, AY.v * ARM); ekle(q, y, y + 1.25); } else { ekle('2', 0, 20.6); ekle('C', 19.6, 23.4); } return sigNokta(n, a, e ?? .42, 30, ...pay(18)); }
  const y = kotY(k, AY.don ? AY.don.v * ARM : 0); ekle(k, y, y + 1.25); return sigNokta(n, a, e ?? (oran() < .8 ? 1.02 : .9), 36, ...pay(12));
}
function katCubuk() {
  const c = $('#katCubuk'); if (!c.children.length) { for (const k of ['hepsi', ...[...P.sira].reverse()]) { const b = ek('button'); b.dataset.k = k; b.setAttribute('role', 'tab'); b.onclick = () => { kartKapat(); katlara(k); }; c.append(b); } }
  for (const b of c.children) { b.textContent = b.dataset.k === 'hepsi' ? t('tumu') : P.kat[b.dataset.k].kisa; b.setAttribute('aria-label', b.dataset.k === 'hepsi' ? t('tumKat') : yer(P.kat[b.dataset.k].ad)); b.setAttribute('aria-selected', b.dataset.k === Dm.kat); }
  const h = Dm.kat === 'hepsi'; $('#katSat').classList.toggle('tek', !h); $('#katAd').textContent = h ? t('bina') : yer(P.kat[Dm.kat].ad); $('#katAlt').textContent = h ? t('tumKat') : yer(P.kat[Dm.kat].konu); $('#bAyir span').textContent = t(AY.v ? 'birlestir' : 'ayir'); $('#bAyir').setAttribute('aria-pressed', !!AY.v);
}
function katEtiket() {
  const L = []; if (Dm.kat === 'hepsi') for (const k of P.sira) L.push({ h: `<span>${yer(P.kat[k].ad)}</span>`, c: 'kt', sol: 1, orta: 1, kelep: 1, p: () => { const c = Math.cos(K.a), s = Math.sin(K.a); return S.dl.acik < .54 ? null : [-12.5 * c, S.katY(k) + .5, 12.5 * s]; }, git: () => katlara(k) });
  else { const tur = P.tur, on = { dikey: 3, wc: 4, engelli: 4, depo: 6, teknik: 5, koridor: 5, yangin: 5, bosluk: 7 }; for (const o of [...P.kat[Dm.kat].oda].sort((a, b) => (on[a.tur] || 1) - (on[b.tur] || 1))) L.push({ kelep: 1, h: `<i style="background:${tur[o.tur][1]}"></i><span>${kacis(yer(o.kisa || o.ad))}</span>`, c: 'oda', orta: 1, p: () => AN && AN.t < .6 ? null : [o.et[0], S.katY(o.k) + 1.3, o.et[1]], git: () => odaKart(o) }); }
  etiketKur(L);
}
// renkli oda alanları
const renkG = new T.Group(); const renkM = new Map(); let vurgu = null;
function renkSil() { renkG.visible = false; }
function renkKur() {
  renkG.visible = true; for (const k of P.sira) { let g = renkM.get(k); if (!g) { g = new T.Group(); for (const o of P.kat[k].oda) { if (o.tur === 'bosluk') continue; const sh = new T.Shape(o.p.map(p => new T.Vector2(p[0], -p[1]))), m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: P.tur[o.tur][1], transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = .018; m.renderOrder = 2; m.oda = o; g.add(m); } renkM.set(k, g); renkG.add(g); } g.ac = Dm.mod === 'kat' ? true : !!Y; for (const m of g.children) { const s = vurgu === m.oda; m.visible = Dm.renk || s; m.op = s ? .85 : .42; m.material.color.set(s ? '#e8513c' : P.tur[m.oda.tur][1]); } } renkYer(); S.istek = true;
}
function renkYer() { const kt = Dm.mod === 'kat'; for (const [k, g] of renkM) { const a = kt ? S.dl.sol[k] * S.dl.acik : 1; g.visible = g.ac && a > .01 && (Dm.renk || !!vurgu); g.position.y = S.katY(k); for (const m of g.children) m.material.opacity = m.op * a; } }
const icinde = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const isin = new T.Raycaster(), duz = new T.Plane(new T.Vector3(0, 1, 0), 0);
function dokun(x, y) {
  isin.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), S.kam);
  if (Dm.mod === 'dis') { const b = new T.Box3(new T.Vector3(-13, 0, -6), new T.Vector3(9, 23, 6)); if (isin.ray.intersectBox(b, _v)) katlara('hepsi'); return; } if (Dm.mod !== 'kat' || Dm.kat === 'hepsi' && S.dl.acik < .5) return;
  for (const k of [...gosterilen(Dm.kat)].reverse()) { duz.constant = -S.katY(k) - .1; if (!isin.ray.intersectPlane(duz, _v)) continue; if (Dm.kat === 'hepsi') { if (icinde(P.kat[k].dis, _v.x, _v.z)) return katlara(k); } else { const o = P.kat[k].oda.find(q => icinde(q.p, _v.x, _v.z)); if (o) return odaKart(o); } }
  kartKapat(); vurgu = null; renkKur();
}
function odaKart(o) {
  o = typeof o === 'string' ? ODA.get(o) : o; if (!o) return; vurgu = o; renkKur(); const git = !!o.kapi && o.tur !== 'yangin' && o.tur !== 'bosluk', k = kartAc(`<button class="kap" aria-label="${t('kapat')}">${ik('kapat')}</button><h2>${kacis(yer(o.ad))}</h2><p class="oz"><span>${yer(P.kat[o.k].ad)} · ${o.id}</span></p><div class="bil"><span>${o.m2.toLocaleString(dil(), { minimumFractionDigits: 2 })} m²</span>${o.kap ? `<span>${o.kap} ${t('kisi')}</span>` : ''}${o.h ? `<span>${t('tavanY')} ${o.h.replace('galeri', '').trim()}</span>` : ''}</div>${git ? `<div class="dg"><button class="ana" id="oGit">${ik('yol')}<span>${t('burayaGit')}</span></button></div>` : `<p class="oz"><span>${t('girilmez')}</span></p>`}`);
  k.querySelector('.kap').onclick = () => { kartKapat(); vurgu = null; renkKur(); }; if (git) { $('#oGit').onclick = () => hedefle(o.id); }
}

// ───────── rota ─────────
const basDugum = b => { if (b?.includes(':')) return G.N.has(b) ? b : undefined; if (b === 'konum') return G.N.has('D:ben') ? 'D:ben' : 'D:pB'; const d = P.dis.BAS.find(q => q.id === b); if (d) return 'D:' + d.n; const o = ODA.get(b); return o && o.k + ':' + o.kapi; }, basAdi = b => { if (b?.includes(':')) { const [k, n] = b.split(':'), q = P.qr.find(q => q.k === k && q.n === n); return yer(P.kat[k].ad) + (q ? ' · ' + yer(q.ad) : ''); } if (b === 'konum') return yer('Konumum'); const d = P.dis.BAS.find(q => q.id === b); if (d) return yer(d.ad); const o = ODA.get(b); return o ? yer(o.ad) : ''; };
function basla_(b) { Dm.bas = b; ustYaz(); }
/** Üst çubuk her zaman geçerli başlangıcı ve varışı gösterir. */
function ustYaz() { $('#basAd').textContent = basAdi(Dm.bas); const h = Dm.mod === 'rota' && Dm.hedef; $('#araAc span').textContent = h ? yer(Dm.hedef.ad) : t('nereye'); $('#araAc').classList.toggle('dolu', !!h); }
function hedefle(id, oto) {
  const o = ODA.get(id); if (!o?.kapi) return; if (Dm.bas === id || basDugum(Dm.bas) === o.k + ':' + o.kapi) Dm.bas = 'giris'; const r = rota(G, P, basDugum(Dm.bas), o.k + ':' + o.kapi, Dm.tercih); if (!r) return bildir(t('girilmez')); basla_(Dm.bas); R = r; R.B = bacakKur(r); Bi = 0; Dm.hedef = o; vurgu = o; sakla('hedef', o.id + '|' + Date.now()); aramaKapat();
  const hz = Promise.all(r.katlar.filter(k => k !== 'D').map(k => S.kat(k))), f = () => { mod('rota'); rotaKur(); disKat(); renkSil(); etiketKur(rotaEtiket()); ustYaz(); rotaKart(); const h = rotaKam(); if (oto) { Object.assign(K, h); uygulaKam(); } else uc(h, 1.3); adres(); }; hz.then(() => R === r && rotaKur()); if (Dm.mod === 'kat') perdele(f); else f(); return R.B[0].k === 'D' ? null : hz;
}
// Önizleme Veyra gibi bacak bacaktır: önce yalnız başlangıç katı ve o kattaki ilk hedef (kapı, asansör, merdiven ya da oda); öteki kata kullanıcı geçer.
let Bi = 0;
function bacakKur(r) {
  const Q = r.Q, B = []; let c = { k: Q[1].k, s0: 0 }; for (let j = 1; j < Q.length; j++) {
    const q = Q[j]; if (q.tip === 'asansor' || q.tip === 'merdiven') { let e = j; while (e + 1 < Q.length && Q[e + 1].tip === q.tip) e++; c.s1 = Q[j - 1].s; c.k = q.ka; c.son = { t: q.tip, kb: Q[e].kb }; B.push(c); c = { k: Q[e].kb, s0: Q[e].s }; j = e; } else if (q.k !== c.k) { c.s1 = Q[j - 1].s; c.son = { t: 'gir' }; B.push(c); c = { k: q.k, s0: Q[j - 1].s }; }
  } c.s1 = r.m; c.son = { t: 'varis' }; B.push(c); if (B.length > 1 && B[0].k === 'D' && B[0].s1 < 7) B.shift(); return B;
}
const bacak = () => R.B[Bi], disVar = () => bacak().k === 'D', bacakUc = b => b.s1 + (b.son.t === 'merdiven' ? 2.1 : 0);
function bacakSec(i) { if (!R || i === Bi || !R.B[i]) return; Bi = i; perdele(() => { disKat(); etiketKur(rotaEtiket()); rotaKart(); Object.assign(K, rotaKam()); K.uc = null; uygulaKam(); }); }
function disKat() { const b = bacak(), k = b.k; if (k === 'D') S.gorunum({ dis: true }); else { S.gorunum({ dis: false, katlar: { [k]: 'kesit' } }); if (!S.katG[k]?.tamam) bekle(S.kat(k)); } rotaGor(); }
function rotaKam() {
  const b = bacak(), kh = kis($('#kart').offsetHeight || 260, 200, innerHeight * .62), dv = disVar(), dar = oran() < .8, yt = yatay(), genis = yt || innerWidth >= 800, sg = genis ? $('#kart').offsetWidth : 0, n = []; for (const q of R.Q) if (q.s >= b.s0 - .1 && q.s <= b.s1 + .1) n.push([q.p[0], dv ? Math.min(q.p[1], 3) : q.p[1], q.p[2]]); let x0 = 1e9, x1 = -1e9; for (const p of n) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } const uzun = dv && x1 - x0 > 60;
  if (dv) n.push(...kutu(-12, 9, 0, 22, -6, 5)); else { const y = P.kat[b.k].kot; for (const p of P.kat[b.k].dis) n.push([p[0], y, p[1]], [p[0], y + 1.25, p[1]]); }
  return sigNokta(n, dv ? (uzun ? (dar ? -1.2 : -.35) : -.35) : KT(), dv ? (uzun ? (dar ? .5 : .6) : .5) : dar ? 1.02 : .9, dv ? 50 : 36, yt ? 30 : oran() < 1 ? $('#ust').offsetHeight + 44 : 60, genis ? 30 : kh + 14, genis ? 60 : 22, sg);
}
const sure = s => { const d = Math.max(1, Math.round(s / 60)); return `${d} ${t('dk')}`; }, met = m => m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.max(1, Math.round(m)) + ' m';
const adimIk = a => ik({ duz: 'duz', sag: 'sag', sol: 'sol', gir: 'gir', asansor: 'asansor', merdiven: 'merdiven', varis: 'varis' }[a.t]);
function adimYazi(a) { if (a.t === 'asansor') return t('asansor', yer(P.kat[a.kb].ad)); if (a.t === 'merdiven') return t(a.yuk ? 'merdivenY' : 'merdivenI', yer(P.kat[a.kb].ad)); if (a.t === 'gir') return t(R.Q.some(q => q.ad === 'Zümre Sokak') ? 'girA' : 'gir'); if (a.t === 'varis') return yer(Dm.hedef.ad); return t(a.t); }
const adimYer = a => a.t === 'varis' ? yer(P.kat[Dm.hedef.k].ad) : a.ad ? yer(a.ad) : a.k !== 'D' ? yer(P.kat[a.k].ad) : '';
function rotaKart(acik) {
  const bacakH = R.B.length > 1 ? `<div class="bac">${R.B.map((b, i) => `<button data-b="${i}" aria-pressed="${i === Bi}">${ik(b.k === 'D' ? 'yol' : b.son.t === 'varis' ? 'varis' : b.son.t === 'gir' ? 'gir' : b.son.t)}<span>${kacis(b.k === 'D' ? t('disYer') : yer(P.kat[b.k].ad))}</span></button>`).join('<i></i>')}</div>` : '';
  const o = Dm.hedef, kd = R.ad.some(a => a.t === 'asansor' || a.t === 'merdiven'); let gr = null; const li = R.ad.map((a, i) => { const g = a.k === 'D' ? t('disYer') : yer(P.kat[a.k].ad); let h = ''; if (g !== gr) { h = `<h3>${g}</h3>`; gr = g; } const y = adimYer(a); return h + `<li><button data-ad="${i}">${adimIk(a)}<span>${kacis(adimYazi(a))}${y && a.k === 'D' ? `<br><small>${kacis(y)}</small>` : ''}</span><em>${a.m > .5 ? met(a.m) : ''}</em></button></li>`; }).join('');
  const k = kartAc(`<button class="kap" aria-label="${t('kapat')}">${ik('kapat')}</button><h2>${kacis(yer(o.ad))}</h2><p class="oz"><b>${sure(R.sure)} ${t('yurume')} · ${met(R.m)}</b><span>${yer(P.kat[o.k].ad)}</span></p>
${bacakH}
<div class="nn"><button class="s" id="nBas"><small>${t('nereden')}</small><span>${kacis(basAdi(Dm.bas))}</span></button><button class="s" id="nHed"><small>${t('nereyeK')}</small><span>${kacis(yer(o.ad))}</span></button></div>
${kd ? `<div class="sec"><button data-tr="asansor" aria-pressed="${Dm.tercih === 'asansor'}">${t('asansorle')}</button><button data-tr="merdiven" aria-pressed="${Dm.tercih === 'merdiven'}">${t('merdivenle')}</button></div>` : ''}
<div class="dg"><button class="ana" id="rBas">${ik('oynat')}<span>${t('basla')}</span></button><button class="cer" id="rKus">${t('kus')}</button><button class="cer" id="rKat">${ik('kat')}<span>${t('katKesfet')}</span></button><button class="cer k" id="rPay" aria-label="${t('paylas')}">${ik('paylas')}</button></div><button class="cer genis" id="rCan">${ik('konum')}<span>${t('canliYuru')}</span></button>
<details ${acik ? 'open' : ''}><summary>${t('adimlar')}</summary>${R.dis > 1 && R.ic > 1 ? `<p class="oz"><span>${met(R.dis)} ${t('disarida')} → ${met(R.ic)} ${t('iceride')}</span></p>` : ''}<ol>${li}</ol><button class="duz" id="rQr">${ik('qr')}<span>${t('qrAc')}</span></button></details>`);
  k.querySelectorAll('[data-b]').forEach(b => b.onclick = () => bacakSec(+b.dataset.b)); k.querySelector('.bac [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); k.querySelector('.kap').onclick = () => evet(!disVar()); $('#nBas').onclick = basMenu; $('#nHed').onclick = () => aramaAc(); $('#rBas').onclick = () => yuru('goz', Bi ? bacak().s0 : 0); $('#rCan').onclick = canliBasla; $('#rKus').onclick = () => yuru('kus', Bi ? bacak().s0 : 0); $('#rPay').onclick = paylas; $('#rQr').onclick = qrAc; $('#rKat').onclick = () => { R = null; katlara(o.k, o); }; k.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { Dm.tercih = b.dataset.tr; hedefle(o.id); }); k.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => yuru('goz', R.ad[+b.dataset.ad].s, true));
  k.querySelector('details').ontoggle = e => { if (e.target.open) requestAnimationFrame(() => e.target.scrollIntoView({ block: 'nearest' })); };
}
// yön izleri (js/iz.js)
function rotaSil() { iz.sil(); igne.visible = false; vurgu = null; }
function rotaKur() {
  const h = vurgu; rotaSil(); vurgu = h; const Q = R.Q; let i = 1;
  while (i < Q.length) { const q = Q[i]; if (q.tip === 'asansor') { i++; continue; } /* kabinde ok yok */ const m = q.tip === 'merdiven', k = m ? q.ka : q.k; let j = i; while (j + 1 < Q.length && Q[j + 1].tip === q.tip && (m ? Q[j + 1].ka : Q[j + 1].k) === k) j++; iz.ekle(basamagaOturt([{ ...Q[i - 1], tip: q.tip, ka: q.ka, kb: q.kb }, ...Q.slice(i, j + 1)]), k); i = j + 1; }
  iz.donusler(R.ad.filter(a => a.t === 'sag' || a.t === 'sol').map(a => { const c = konum(R, a.s); return { t: a.t, s: a.s, k: a.k, p: [c.x, c.y + (a.k === 'D' ? 2.5 : 1.86), c.z] }; }));
  igne.visible = true; igne.halka.visible = true; igne.scale.setScalar(1); const s = Q[Q.length - 1]; igne.k = s.k; igne.yer = s.p; R.kapi = hedefKapi(); if (R.kapi) iz.kapiKoy(R.kapi.p, R.kapi.a, R.kapi.L); iz.kapi.visible = false; rotaGor();
}
/** Varılan odanın kapısı: yolun son metrelerine ve oda sınırına en yakın kapı */
function hedefKapi() {
  const o = Dm.hedef, K = P.kat[o.k]; let en = .8, r = null; for (const d of K.kapi) { if (d[6] === 'a' || d[6] === 'y') continue; const x = (d[0] + d[2]) / 2, z = (d[1] + d[3]) / 2; let sn = 9; for (let i = 0, j = o.p.length - 1; i < o.p.length; j = i++) { const a = o.p[i], b = o.p[j], dx = b[0] - a[0], dz = b[1] - a[1], u = kis(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); sn = Math.min(sn, Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u)); } if (sn > .5) continue;
    for (let s = R.m; s > Math.max(0, R.m - 6); s -= .15) { const c = konum(R, s); if (c.k !== o.k) break; const u = Math.hypot(c.x - x, c.z - z); if (u < en) { en = u; const g = konum(R, Math.max(0, s - 1.4)); let a = Math.atan2(-(d[3] - d[1]), d[2] - d[0]); const nx = Math.sin(a), nz = Math.cos(a), yn = (g.x - x) * nx + (g.z - z) * nz >= 0 ? 1 : -1; r = { p: [x + nx * yn * .1, K.kot, z + nz * yn * .1], a: yn > 0 ? a : a + Math.PI, L: Math.hypot(d[2] - d[0], d[3] - d[1]) }; } } } return r;
}
/** Merdivende şerit basamak burunlarına oturur: gerçek basamak yüzeyi ışınla ölçülür, üst zarfı alınır (basamağa gömülmez). */
function basamagaOturt(Q) {
  const O = []; let i = 0;
  while (i < Q.length) {
    if (Q[i].tip !== 'merdiven') { O.push(Q[i++]); continue; }
    let j = i; while (j + 1 < Q.length && Q[j + 1].tip === 'merdiven') j++;
    const A = Q.slice(Math.max(0, i - 1), j + 1), D = [], ks = [A[A.length - 1].ka, A[A.length - 1].kb].filter(k => k && S.katG[k]?.g);
    for (let q = 1; q < A.length; q++) { const a = A[q - 1], b = A[q], n = Math.max(1, Math.ceil((b.s - a.s) / .11)); for (let t = 1; t <= n; t++) D.push({ ...b, p: b.p.map((v, e) => a.p[e] + (v - a.p[e]) * t / n), s: a.s + (b.s - a.s) * t / n }); }
    const H = D.map(d => S.basamakY(ks, d.p)), Z = D.map((d, x) => { let m = -1e9; for (let y = x; y >= 0 && d.s - D[y].s < .3; y--) m = Math.max(m, H[y] ?? -1e9); for (let y = x; y < D.length && D[y].s - d.s < .3; y++) m = Math.max(m, H[y] ?? -1e9); return m > -1e8 ? m : d.p[1]; });
    D.forEach((d, x) => { let t = 0, n = 0; for (let y = Math.max(0, x - 1); y <= Math.min(D.length - 1, x + 1); y++) { t += Z[y]; n++; } O.push({ ...d, p: [d.p[0], Math.max(t / n, H[x] ?? -1e9) + .02, d.p[2]] }); }); i = j + 1;
  }
  return O;
}
function rotaGor() {
  const d = S.durum, L = d.katlar || { Z: 1, A: 1 }, yr = Dm.mod === 'yuru', b = !yr && R ? bacak() : null;
  iz.goster(!yr ? 'cizgi' : Y.ek === 'goz' ? 'ok' : '', k => b ? k === b.k : k === 'D' ? !!d.dis : !!L[k], k => S.katY(k)); igne.visible = !!R && (b ? b.son.t === 'varis' : igne.k === 'D' ? !!d.dis : !!L[igne.k]); if (igne.yer) igne.position.set(igne.yer[0], (igne.k === 'D' ? 0 : S.katY(igne.k)) + .05, igne.yer[2]); S.istek = true;
}
const igne = new T.Group(); { const m = new T.MeshBasicMaterial({ color: '#C8281E' }), a = new T.Mesh(new T.SphereGeometry(.28, 20, 14), m), b = new T.Mesh(new T.ConeGeometry(.2, .62, 20), m), c = new T.Mesh(new T.SphereGeometry(.11, 12, 8), new T.MeshBasicMaterial({ color: '#fff' })), h = new T.Mesh(new T.RingGeometry(.3, .46, 32), new T.MeshBasicMaterial({ color: '#C8281E', transparent: true, opacity: .6, depthWrite: false })); a.position.y = 1.5; b.position.y = 1.06; b.rotation.x = Math.PI; c.position.set(0, 1.5, .22); h.rotation.x = -Math.PI / 2; igne.add(a, b, c, h); igne.visible = false; igne.ust = [a, b, c]; igne.halka = h; }
function rotaEtiket() {
  const b = bacak(), dv = b.k === 'D', y = q => dv ? q.y : S.katY(b.k) + (q.y - P.kat[b.k].kot), a = konum(R, b.s0), z = konum(R, b.s1), L = [], son = b.son.t === 'varis' ? yer(Dm.hedef.ad) : b.son.t === 'gir' ? yer('Ana Giriş') : adimYazi({ t: b.son.t, kb: b.son.kb, yuk: P.kat[b.son.kb].kot > P.kat[b.k].kot });
  L.push({ h: (b.son.t === 'varis' ? '' : ik(b.son.t)) + `<span>${kacis(son)}</span>`, c: 'kir', once: 1, kelep: 1, git: Bi < R.B.length - 1 ? () => bacakSec(Bi + 1) : null, p: () => [z.x, y(z) + (dv ? 6 : 2), z.z] });
  L.push({ h: `<span>${kacis(!Bi ? basAdi(Dm.bas) : yer(P.kat[b.k].ad))}</span>`, c: 'ben', kelep: 1, p: () => [a.x, y(a) + 1.2, a.z] }); if (dv && R.dis > 60) L.push({ h: `<span>${yer('Dereyolu Köprüsü')}</span>`, p: [-84, 2, 46] }); return L;
}

// ───────── yürüyüş ─────────
const serit = new Serit(), YK = { kus: { D: [.98, 58, .24], ic: [1.1, 24, .2] }, takip: { D: [.46, 17, .36], ic: [.76, 8.8, .16] } }, yk = (e, k) => YK[e][k === 'D' ? 'D' : 'ic']; // kamera: [eğim, uzaklık, öne bakış]
function yuru(kam, s0 = 0, dur, cn = null) {
  if (!R) return; const r = R, f = () => { if (R !== r) return; rotaKur(); mod('yuru'); kartKapat(); Y = { s: kis(s0, 0, R.m), oyn: !dur, hiz: 1, kam, ek: kam, ya: null, eg: 0, ad: -1, k: null, as: null, serbest: 0, py: null, cn }; bak = { a: 0, e: 0, t: 0 }; asn.pano(P.kat[Dm.hedef.k].kisa); etiketKur([{ h: `<span>${kacis(yer(Dm.hedef.ad))}</span>`, c: 'kir', once: 1, p: () => { if (!Y || Y.as || R.m - Y.s > (gozde() ? 11 : 60) || gozde() && igne.k !== Y.c?.k) return null; const q = R.kapi; return gozde() && q ? [q.p[0], q.p[1] + 2.5, q.p[2]] : igne.visible ? [igne.yer[0], igne.position.y + 2, igne.yer[2]] : null; } }]); hudKur(); kamSec(kam, 1); if (Dm.mod === 'yuru') yurAdim(0); };
  bekle(Promise.all([icHazir, ...R.katlar.filter(k => k !== 'D').map(k => S.kat(k))])).then(() => perdele(f));
}
/** Peron saçağı ve turnike sundurması: kuşbakışı ve takip burada kendiliğinden göz hizasına iner */
const catida = c => c.k === 'D' && (c.x < -226 && c.x > -314 || c.x > -105 && c.x < -92 && c.z > 45.5 && c.z < 55.5);
function kamSec(k, ilk) { if (!Y) return; Y.kam = k; Y.gk = null; Y.serbest = 0; document.querySelectorAll('#kamSec button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kam === k)); ekKam(Y.c && catida(Y.c) ? 'goz' : k); S.istek = true; }
function ekKam(e) { Y.ek = e; Y.gk = null; Y.ya = null; gozFov = null; bak = { a: 0, e: 0, t: 0 }; if (e !== 'goz') { const dr = Y.c?.k === 'D' || !Y.c && R.Q[1].k === 'D'; K.uc = null; dur(); K.a = Y.yon != null ? Y.yon + Math.PI : K.a; [K.e, K.u, Y.il] = yk(e, dr ? 'D' : ''); } }
/** Çizilecek katlar yalnız kişinin katına bağlıdır; uzaklıkla açılıp kapanan hiçbir parça yoktur (tavan ve duvar birden belirmez). */
function yurGor(c, y) {
  const goz = Y.ek === 'goz', mrd = c.tip === 'merdiven' && !Y.as, yakinK = () => { let e = c.k === 'D' ? 'Z' : c.k; for (const k of [c.ka, c.kb]) if (P.kat[k] && Math.abs(P.kat[k].kot - y) < Math.abs(P.kat[e].kot - y)) e = k; return e; }, k = mrd ? yakinK() : c.k; let L = {}, dis = false, kabuk = true, an, esyali;
  if (goz && Y.as?.kapali) an = 'as'; else if (k === 'D') { dis = true; L = { Z: 'tam', A: 'tam' }; an = 'D' + Y.ek; }
  else if (goz) { const i = P.sira.indexOf(mrd ? c.ka : k), j = mrd ? P.sira.indexOf(c.kb) : i; for (let q = Math.min(i, j) - 1; q <= Math.max(i, j) + 2; q++) if (P.sira[q]) L[P.sira[q]] = 'tam'; esyali = mrd ? [c.ka, c.kb] : [k]; if (esyali.some(q => q === 'Z' || q === 'A')) { L.Z = L.A = 'tam'; esyali.push('Z', 'A'); } dis = k[0] !== 'B'; kabuk = k === 'Z' || k === 'A'; an = 'g' + Object.keys(L).join('') + esyali.join('') + dis + kabuk; }
  else { L[k] = 'kesit'; an = 'c' + k + Y.ek + mrd; }
  if (Y.gk !== an) { const ilk = Y.gk == null, dz = Y.duz; Y.gk = an; Y.duz = !goz; Y.gor = L; Object.keys(L).forEach(q => S.kat(q)); S.gorunum({ dis, kabuk, katlar: L, esyali, merdiven: mrd }); rotaGor(); if (Dm.renk && !goz && k !== 'D') { renkKur(); renkM.forEach((g, q) => g.visible = q === k); } else renkSil(); if (!ilk && (!goz || dz)) flas(); }
}
/** Asansörün önündeki yolda bakış noktası kabinden öteye geçmez (öteki kata bakıp kamera sıçramasın). */
const dusS = s => { for (const q of R.Q) if (q.dus && q.s > s) return q.s; return 1e9; };
function yurAdim(dt) {
  if (Y.hedefS != null) { const f = Y.hedefS - Y.s; if (Y.oyn || Math.abs(f) < .05) Y.hedefS = null; else Y.s += f * (1 - Math.exp(-dt * 1.6)); }
  const c = Y.cn ? canliKare(dt) : konum(R, Y.s, Y.c || (Y.c = {})); if (!Y) return; let y = c.y;
  // asansör: kabine girilir, kapıya dönülür, kapı kapanır, kabin gider (dışarıda hiçbir şey çizilmez), kapı açılır
  if (Y.as) {
    const A = Y.as; if (Y.oyn) A.t += dt * Math.max(1, Y.hiz * .8); const T1 = 1.5, T2 = Math.min(6.2, 1.4 + Math.abs(A.y1 - A.y0) * .27), p = kis((A.t - T1) / T2, 0, 1), e = p * p * p * (p * (p * 6 - 15) + 10); y = A.y0 + (A.y1 - A.y0) * e; c.x = A.x; c.z = A.z; c.y = y; c.k = p > .5 ? A.k1 : A.k0;
    A.ka = A.t < T1 ? 1 - kis((A.t - .5) / .85, 0, 1) : A.t > T1 + T2 + .22 ? kis((A.t - T1 - T2 - .22) / .9, 0, 1) : 0; A.kapali = A.t >= T1 && A.t < T1 + T2 + .1; let kn = A.k0; for (const k of P.sira) if (k !== 'C' && Math.abs(P.kat[k].kot - y) < Math.abs(P.kat[kn].kot - y)) kn = k; A.kat = P.kat[kn].kisa; A.yon = p < 1 ? (A.y1 > A.y0 ? 1 : -1) : 0; if (Y.ek !== 'goz') gosterge(A.kat, A.y1 > A.y0, p > 0 && p < 1); if (A.t > T1 + T2 + 1.15) { Y.s = A.s1 + .003; Y.as = null; }
  } else {
    $('#gosterge').hidden = true; if (Y.oyn && Y.s < R.m) { const h = (c.k === 'D' ? 3.6 : c.tip === 'merdiven' ? 1.1 : c.tip === 'asansor' ? 1.15 : 1.75) * Y.hiz, kal = R.m - Y.s; let n = Y.s + dt * Math.min(h, .5 + kal * 1.6); const j = R.Q.findIndex(q => q.dus && q.s > Y.s && q.s <= n + .02); if (j > 0) { const a = R.Q[j - 1], b = R.Q[j]; Y.as = { t: 0, y0: a.p[1], y1: b.p[1], x: b.p[0], z: b.p[2], k0: b.ka || a.k, k1: b.kb, s1: b.s, ka: 1, kat: P.kat[b.ka || a.k].kisa, yon: b.p[1] > a.p[1] ? 1 : -1 }; n = a.s; } Y.s = Math.min(R.m, n); if (Y.s >= R.m - .02) { Y.s = R.m; varis(); } }
  }
  if (!Y) return; const ek = catida(c) ? 'goz' : Y.kam; if (ek !== Y.ek) { ekKam(ek); flas(); } const goz = Y.ek === 'goz', mrd = c.tip === 'merdiven' && !Y.as; yurGor(c, y);
  { const uz = Math.hypot(c.x + .066, c.z + 2.51), asli = R.Q.some(q => q.dus), ic = goz && c.k !== 'D' && c.k !== 'C'; let kk = c.k; if (ic && !Y.as && mrd) for (const k of [c.ka, c.kb]) if (P.kat[k] && Math.abs(P.kat[k].kot - y) < Math.abs(P.kat[kk].kot - y)) kk = k; asn.adim(ic, Y.as ? y : ic ? P.kat[kk].kot : 0, Y.as ? Y.as.ka : asli && !mrd ? kis((3.4 - uz) / 1.3, 0, 1) : 0, goz ? Y.gor || {} : {}, !!Y.as?.kapali && goz); asn.yaz(Y.as ? Y.as.kat : ic ? P.kat[kk].kisa : 'Z', Y.as ? Y.as.yon : 0); }
  // yön: merdivende daha uzağa, bir sonraki kola bakılır; boş duvara dönülmez
  const du = dusS(Y.s), ile = c.k === 'D' ? 4.2 : mrd ? 2.35 : 1.5, il = konum(R, Math.min(Y.s + ile, du - .02), Y.d || (Y.d = {})); let dx = il.x - c.x, dz = il.z - c.z; if (Y.as) { dx = -1; dz = 0; } const L = Math.hypot(dx, dz); if (Y.cn) Y.yon = Y.cn.tk.yon; else if (L > (mrd ? .3 : .05)) Y.yon = Math.atan2(dx, dz); if (Y.ya == null) Y.ya = Y.yon ?? 0; let f = (Y.yon ?? 0) - Y.ya; f = Math.atan2(Math.sin(f), Math.cos(f)); Y.ya += f * (1 - Math.exp(-dt * (c.k === 'D' ? 2.6 : mrd ? 3 : 3.6) * Math.sqrt(Y.hiz))); if (Y.py == null || Math.abs(Y.py - y) > 3) Y.py = y; Y.py += (y - Y.py) * (Y.as ? 1 : 1 - Math.exp(-dt * 11 * Math.sqrt(Y.hiz)));
  const egH = Y.cn ? 0 : Y.as ? .1 : kis(Math.atan2(il.y - c.y, Math.max(1, L)) * (il.y > c.y ? .62 : .5), -.42, .3); Y.eg += (egH - Y.eg) * (1 - Math.exp(-dt * 3.6));
  serit.g.visible = !goz; if (!goz) serit.adim(dt, { R, s: Y.s, yer: [c.x, Y.py + (mrd ? .15 : 0), c.z], yon: Y.ya, kus: Y.ek === 'kus', uz: K.u, as: !!Y.as, gece: S.gece }); igne.halka.visible = !goz; if (goz && R.kapi) igne.visible = false; else igne.scale.setScalar(goz ? kis((R.m - Y.s - 1) / 2.5, .001, 1) * .8 : 1); iz.kapi.visible = !!R.kapi && goz && R.m - Y.s < 13 && !!Y.gor?.[igne.k] && !Y.as; iz.kapi.ac = R.m - Y.s < 10;
  if (goz) {
    if (!par.size && (bak.t -= dt) < 0) { const s = Math.exp(-dt * 2.2); bak.a *= s; bak.e *= s; } fovAyar(gozFov ?? (oran() < 1 ? 82 : 66)); kaydir(oran() < 1 ? -innerHeight * .03 : 0); const a = Y.ya + bak.a, eg = Y.eg - .07 + bak.e, sal = Y.oyn && !Y.as ? Math.sin(Y.s * 4.4) * .007 : 0, g = Y.py + 1.62 + sal; S.kam.position.set(c.x, g, c.z); S.kam.up.set(0, 1, 0); S.kam.lookAt(c.x + Math.sin(a) * Math.cos(eg), g + Math.sin(eg), c.z + Math.cos(a) * Math.cos(eg));
  } else {
    if (Y.serbest > 0) { if (!par.size) Y.serbest -= dt; } else { let g = Y.ya + Math.PI - K.a; g = Math.atan2(Math.sin(g), Math.cos(g)); K.a += g * (1 - Math.exp(-dt * (Y.ek === 'takip' ? 1.9 : 1.2))); const [e, H, il] = yk(Y.ek, c.k), s = 1 - Math.exp(-dt * 2.4); K.u += (H - K.u) * s; K.e += (e - K.e) * s; Y.il += (il - Y.il) * s; }
    { const f = Y.as ? 0 : kis(R.m - Y.s + 2, 0, Y.il * K.u); Y.on = (Y.on ?? f) + (f - (Y.on ?? f)) * (1 - Math.exp(-dt * 3)); K.h.set(c.x + Math.sin(Y.ya) * Y.on, Y.py + .2, c.z + Math.cos(Y.ya) * Y.on); } K.fov = 50; K.dx = yatay() ? -170 : 0; K.dy = yatay() ? 0 : 74; uygulaKam();
  }
  yakin(!goz ? .3 : c.k === 'D' ? .2 : .07); hudYaz(c);
}
function gosterge(k, yuk, h) { const g = $('#gosterge'); g.hidden = false; g.children[0].textContent = h ? (yuk ? '▲' : '▼') : ''; g.children[1].textContent = k; }
function hudKur() { $('#hHiz').textContent = '1×'; oynatIk(); }
function oynatIk() { $('#hOyna').innerHTML = ik(Y?.oyn ? 'dur' : 'oynat'); }
function oynat() { if (!Y) return; if (Y.s >= R.m) Y.s = 0; Y.oyn = !Y.oyn; oynatIk(); S.istek = true; }
let hudOnce = '';
function hudYaz(c) {
  let i = 0; while (i < R.ad.length - 1 && R.ad[i + 1].s <= Y.s + .15) i++; const son = i >= R.ad.length - 1, mrd = c.tip === 'merdiven' && !Y.as && R.ad[i].t === 'merdiven', g = mrd ? R.ad[i] : R.ad[Math.min(R.ad.length - 1, i + 1)], uz_ = mrd ? 0 : g.s - Y.s, a = Y.as ? R.ad.find(q => q.t === 'asansor' && Math.abs(q.s - Y.s) < 6) || g : g, suan = R.ad[i]; const ters = Y.cn?.ters, m = Y.as || ters ? '' : uz_ > 1.2 ? met(uz_) : '', yz = ters ? t('arkana') : adimYazi(a), y2 = mrd ? yer(P.kat[c.k].ad) : suan.ad ? yer(suan.ad) : c.k !== 'D' ? yer(P.kat[c.k].ad) : '', an = i + m + yz + y2 + Math.round((R.m - Y.s)) + a.t;
  if (an !== hudOnce) { hudOnce = an; $('#hOk').innerHTML = ters ? ik('geriDon') : adimIk(a); $('#hM').textContent = m ? m + ' · ' + yz : yz; $('#hT').textContent = y2; document.body.style.setProperty('--hud', $('#hUst').offsetHeight + 'px'); const kal = (R.m - Y.s) / R.m; $('#hSure').textContent = sure(R.sure * kal); $('#hKalan').textContent = `${met(R.m - Y.s)} ${t('kalan')}`; $('#hC').style.width = (100 - kal * 100).toFixed(1) + '%'; }
  if (Y.ad !== i) { Y.ad = i; konus(son ? t('varis') : (R.ad[i + 1].m || uz_ ? `${uz_ > 3 ? met(uz_) + '. ' : ''}${yz}` : yz)); }
}
function adimGit(y) { if (!Y) return; let i = 0; while (i < R.ad.length - 1 && R.ad[i + 1].s <= Y.s + .15) i++; if (y < 0 && Y.s - R.ad[i].s > 2) i++; const h = R.ad[kis(i + y, 0, R.ad.length - 1)]; Y.as = null; Y.s = Math.min(h.s + .01, R.m - .05); Y.ya = null; Y.py = null; Y.gk = null; Y.eg = 0; S.istek = true; }
function varis() { Y.oyn = false; oynatIk(); konus(t('varis')); const o = Dm.hedef, k = kartAc(`<h2>${t('vardin')}</h2><p class="oz"><b>${kacis(yer(o.ad))}</b><span>${yer(P.kat[o.k].ad)}</span></p><div class="dg"><button class="ana" id="vKes">${ik('kat')}<span>${t('kesfet')}</span></button>${Y.cn ? '' : `<button class="cer" id="vTek">${t('tekrar')}</button>`}<button class="cer k" id="vKap" aria-label="${t('kapat')}">${ik('kapat')}</button></div>`); $('#hAlt').style.visibility = 'hidden'; const son = () => { $('#hAlt').style.visibility = ''; kartKapat(); }; $('#vKes').onclick = () => { son(); const h = o; R = null; katlara(h.k, h); }; if ($('#vTek')) $('#vTek').onclick = () => { son(); Y.s = 0; Y.ya = null; Y.gk = null; Y.oyn = true; oynatIk(); }; $('#vKap').onclick = () => { son(); evet(true); }; }
function bitir() { $('#hAlt').style.visibility = ''; susun(); if (Y?.cn) { kartKapat(); return perdele(() => hedefle(Dm.hedef.id)); } const s = Y?.s ?? 0; Bi = Math.max(0, R.B.findIndex(b => s <= b.s1 + .01)); if (s >= R.m - .1) Bi = 0; perdele(() => { mod('rota'); disKat(); renkSil(); etiketKur(rotaEtiket()); rotaKart(); Object.assign(K, rotaKam()); K.uc = null; uygulaKam(); }); }
function konus(m) { if (!Dm.ses || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(m.replace('→', '').replace('←', '')); u.lang = { tr: 'tr-TR', en: 'en-GB', ar: 'ar-SA' }[dil()]; speechSynthesis.speak(u); } const susun = () => { try { speechSynthesis.cancel(); } catch { } };

// ───────── canlı yürüyüş ─────────
// Konumu takip.js hesaplar, adımı canli.js verir; burası yalnız sonucu haritaya, rotaya ve üst çubuğa taşır.
const daire = new T.Group(); { const m = o => new T.MeshBasicMaterial({ color: '#0C2748', transparent: true, opacity: o, depthWrite: false }), a = new T.Mesh(new T.CircleGeometry(1, 48), m(.1)), b = new T.Mesh(new T.RingGeometry(.975, 1, 64), m(.55)); a.rotation.x = b.rotation.x = -Math.PI / 2; a.renderOrder = b.renderOrder = 4; daire.add(a, b); daire.visible = false; }
const katDugmeleri = (L, sec) => `<div class="katS">${L.map(k => `<button data-kt="${k}" dir="ltr" class="${k === sec ? 'secili' : ''}" aria-label="${kacis(yer(P.kat[k].ad))}">${P.kat[k].kisa}</button>`).join('')}</div>`, altGizle = g => { $('#hAlt').style.visibility = g ? 'hidden' : ''; }, adimBoy = () => kis(+sakla('adim') || .7, .45, .95), hedefD = () => Dm.hedef.k + ':' + Dm.hedef.kapi;
const rotaYon = s => { const a = konum(R, Math.max(0, Math.min(s, R.m - .5))), b = konum(R, Math.min(R.m, s + 1)); return Math.atan2(b.x - a.x, b.z - a.z); };
/** "Canlı yürü": izin bu dokunuşta istenir. Telefonda sensör, bilgisayarda klavye. */
async function canliBasla() {
  const tel = parmak(), izin = tel ? izinIste() : true, r0 = R; if (!await izin) return elleGec('sensorYok'); if (R !== r0 || Dm.mod !== 'rota') return;
  const b = basDugum(Dm.bas); if (!tel) return canliIc(b[0] === 'D' ? 'Z:dis' : b); if (Dm.bas === 'giris') canliIc('Z:dis'); else if (b[0] !== 'D') canliIc(b); else neredesin();
}
/** Başlangıç bilinmiyorsa: QR, dışarısı, ana giriş ya da kat ve nokta */
function neredesin(kt) {
  const o = kt && [...P.qr.filter(q => q.k === kt).map(q => [q.k + ':' + q.n, yer(q.ad)]), ...P.kat[kt].oda.filter(q => q.kapi && !KAPALI_TUR.includes(q.tur) && q.tur !== 'dikey').map(q => [kt + ':' + q.kapi, yer(q.ad)])];
  const k = kartAc(`<button class="kap" aria-label="${t('kapat')}">${ik('kapat')}</button><h2>${t('neredesin')}</h2>${kt ? '' : `<div class="dg"><button class="ana" id="nQr">${ik('qr')}<span>${t('qrOkut')}</span></button><button class="cer" id="nDis">${t('disaridayim')}</button><button class="cer" id="nGir">${yer('Ana Giriş')}</button></div>`}<p class="oz"><span>${t('katSec')}</span></p>${katDugmeleri([...P.sira].reverse(), kt)}${o ? `<ol>${o.map(([id, ad]) => `<li><button data-yr="${id}">${ik('konum')}<span>${kacis(ad)}</span></button></li>`).join('')}</ol>` : ''}`);
  k.querySelector('.kap').onclick = () => rotaKart(); if (!kt) { $('#nQr').onclick = () => qrAcik(); $('#nDis').onclick = canliDis; $('#nGir').onclick = () => canliIc('Z:dis'); } k.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => neredesin(b.dataset.kt)); k.querySelectorAll('[data-yr]').forEach(b => b.onclick = () => canliIc(b.dataset.yr));
}
/** Sensör yoksa ya da izin verilmediyse: aynı yol, ileri/geri düğmeleriyle adım adım */
function elleGec(neden) { bildir(t(neden)); const s = Y ? Y.s : 0; canliBit(); if (Y) Y.cn = null; yuru('takip', s, true); }
const canliDurum = (tk, dis) => { navigator.wakeLock?.request('screen').then(w => { if (Y?.cn?.tk === tk) Y.cn.uyanik = w; else w.release(); }, () => { }); return { tk, dis, girdi: null }; };
function canliIc(id) {
  const r = id === hedefD() ? null : rota(G, P, id, hedefD(), Dm.tercih), tk = new Takip(G); if (!r || !tk.koy(id)) return bildir(t(id === hedefD() ? 'vardin' : 'girilmez'));
  R = r; R.B = bacakKur(r); Bi = 0; tk.yon = rotaYon(0); yakinRota(tk); yuru('takip', 0, true, canliDurum(tk, false));
}
const yakinRota = tk => { tk.rotada = (p, q) => { const A = G.N.get(p), B = G.N.get(q); return rotadaYer(R, A.k, (A.x + B.x) / 2, (A.z + B.z) / 2, Y?.s).d < .3; }; };
/** Bina dışı: konum GPS'ten, yön pusuladan. Kapıda "Binaya girdim" ile bina içi takibe geçilir. */
function canliDis() { const tk = new Takip(G); yakinRota(tk); const n = canliDurum(tk, true); n.yr = 0; tk.disari = (boy, yon) => { if (Y?.cn !== n || !n.ilk) return 0; const c = Math.cos(rotaYon(Y.s) - yon), m = Math.abs(c) > .35 ? boy * c : 0; n.yr += boy; n.s = kis((n.s ?? Y.s) + m, 0, Math.max(0, R.dis - .5)); Y.hedefS = n.s; S.istek = true; return Math.abs(m); }; if (basDugum(Dm.bas)[0] !== 'D') Dm.bas = 'mb'; R = rota(G, P, basDugum(Dm.bas), hedefD(), Dm.tercih); R.B = bacakKur(R); Bi = 0; tk.yon = rotaYon(0); bildir(t('konumAra')); yuru('takip', 0, true, n); }
function gpsGeldi(n, c) {
  if (Y?.cn !== n || !n.dis) return; const [x, z] = gpsXZ(c), dg = c.accuracy || 10; n.gps = kis(dg, 3, 30); let en = 1e9, s = 0;
  if (n.ilk) for (let i = 1; i < R.Q.length; i++) { const a = R.Q[i - 1], b = R.Q[i]; if (b.k !== 'D') break; const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], u = kis(((x - a.p[0]) * dx + (z - a.p[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(a.p[0] + dx * u - x, a.p[2] + dz * u - z); if (d < en) { en = d; s = a.s + (b.s - a.s) * u; } }
  if (en > 18 + Math.min(25, dg)) { const d = konumBagla(G, x, z, 90); if (d > 90) { if (d > 700) { bildir(t('uzakCanli')); return bitir(); } if (!n.uz_) bildir(t('rotaDisi')); n.uz_ = true; return; } const ilk = !n.ilk; n.ilk = true; yeniRota('D:ben', !ilk); s = 0; n.s = n.kal = null; } n.ilk = true;
  n.uz_ = false; { // GPS adımlarla birleşir: dururken GPS titremesi figürü oynatmaz, yürürken adımlar arayı doldurur
    const f = s - (n.s ?? s), yur = n.yr - (n.y0 ?? -1) > .5; n.y0 = n.yr; n.s = n.s == null || n.yonsuz || Math.abs(f) > 25 + dg ? s : n.s + f * kis(5 / dg, .12, .6) * (yur ? 1 : .08); n.s = kis(n.s, 0, Math.max(0, R.dis - .5)); Y.hedefS = n.s;
    if (dg <= 12 && !n.yonsuz) { if (!n.kal || s < n.kal[0]) n.kal = [s, n.yr]; else if (s - n.kal[0] > 45 && n.yr - n.kal[1] > 30) { const o = (s - n.kal[0]) / (n.yr - n.kal[1]), g = n.girdi; n.kal = [s, n.yr]; if (g && o > .7 && o < 1.4) { g.boy = kis(g.boy * (1 + (o - 1) * .5), .5, .9); sakla('adim', g.boy.toFixed(2)); } } } // adım boyu GPS ile kendiliğinden ayarlanır, yalnız bu telefonda kalır
  } if (R.dis - s < 14 && !n.kapida) { n.kapida = true; bildir(t('kapidasin')); } S.istek = true;
}
/** Hedef aynı kalır, yol verilen düğümden yeniden kurulur */
function yeniRota(id, haber) { const y = rota(G, P, id, hedefD(), Dm.tercih); if (!y) return false; R = y; R.B = bacakKur(y); Bi = 0; rotaKur(); hudOnce = ''; Y.ad = -1; Y.s = 0; Y.hedefS = null; if (haber) bildir(t('yeniRota')); return true; }
/** Kesin yer (QR, kat seçimi, "Binaya girdim"): hedef korunur, belirsizlik sıfırlanır */
function canliYer(id) {
  const n = Y.cn, tk = n.tk; if (!tk.koy(id)) return; n.dis = false; n.gpsDur?.(); n.gpsDur = null; tk.dur = false; n.soru = null; n.bl = null; n.uyari = false; Y.vd = false; Y.py = null; Y.gk = null; kartKapat(); altGizle(false); canliDugme(); bekle(S.kat(tk.k)); if (id === hedefD()) { Y.vd = true; return varis(); } yeniRota(id); if (n.girdi instanceof Deneme) tk.yon = rotaYon(0); // klavyede pusula yok: yola dönük başlar
}
function canliDugme() { const n = Y?.cn; document.body.classList.toggle('disari', !!n?.dis); document.body.classList.toggle('zayif', !!n?.uyari); }
/** Her kare: girdi → takip → rotadaki yer. Rotadan sapılırsa yol bulunulan yerden yeniden kurulur; figürün yeri değişmez. */
function canliKare(dt) {
  const n = Y.cn, tk = n.tk, c = Y.c || (Y.c = {});
  if (!n.girdi) { const tel = parmak(); n.girdi = tel ? new Sensor(tk, { boy: adimBoy() }) : new Deneme(tk, { boy: adimBoy() }); document.body.classList.add('canli'); document.body.classList.toggle('deneme', !tel); canliDugme(); if (tel) n.girdi.hazir.then(ok => { if (ok || Y?.cn !== n) return; if (n.dis) n.yonsuz = true; else elleGec('sensorYok'); }); if (n.dis) n.gpsDur = gpsIzle(k => gpsGeldi(n, k), () => { if (Y?.cn === n && n.dis) { bildir(t('konumYok')); bitir(); } }); }
  n.girdi.kare(dt); if (n.yonsuz) tk.yon = rotaYon(Y.s);
  if (n.dis) { konum(R, Y.s, c); n.bl = (n.bl ?? 8) + ((n.gps ?? 8) - (n.bl ?? 8)) * (1 - Math.exp(-dt * 4)); daire.position.set(c.x, c.y + .12, c.z); }
  else {
    const g = tk.kare(dt); Object.assign(c, { x: g.x, y: P.kat[tk.k].kot, z: g.z, k: tk.k, tip: 'yuru', ka: null, kb: null, dus: false }); let r = rotadaYer(R, tk.k, g.x, g.z, Y.s);
    if (r.d <= AYAR.sapma) n.sap = null; else n.sap ??= tk.yol; if (n.sap != null && (tk.yol - n.sap > 1.2 || r.d > 3) && !Y.vd) { n.sap = null; const p = tk.yer; if (yeniRota(benBagla(G, { a: tk.a, b: tk.b, p: [p.x, p.y, p.z] }), true)) r = rotadaYer(R, tk.k, g.x, g.z, 0); } if (!Y.vd) Y.s = r.s;
    n.bl = (n.bl ?? tk.belirsiz) + (tk.belirsiz - (n.bl ?? tk.belirsiz)) * (1 - Math.exp(-dt * 4)); daire.position.set(g.x, S.katY(tk.k) + .045, g.z); if (tk.belirsiz > AYAR.sinir && !n.uyari) { n.uyari = true; canliDugme(); bildir(t('konumZayif')); }
    if (!Y.vd && R.m - Y.s < kis(tk.belirsiz * .7, .6, 1.5) && Dm.hedef.k === tk.k) { Y.vd = true; tk.dur = true; varis(); }
    if (!Y.vd && !tk.dur) { const a = R.ad.find(q => (q.t === 'asansor' || q.t === 'merdiven') && q.s > Y.s - .4); if (a && a.k === tk.k && a.s - Y.s < kis(tk.belirsiz * .5, .8, 2) && (n.soru == null || tk.yol - n.soru > 3)) katSor(a); }
  }
  { const f = Math.cos(rotaYon(Y.s) - tk.yon); n.ters = R.m - Y.s > 1 && f < (n.ters ? -.3 : -.6); } // rota arkada kaldı
  daire.scale.setScalar(n.bl); daire.visible = Y.ek !== 'goz'; const ad_ = n.girdi.say?.top, b = (ad_ ? t('adimN', ad_) + ' · ' : '') + `±${Math.max(1, Math.round(n.bl))} m`; if (n.yz !== b) { n.yz = b; $('#hBel').textContent = b; } return c;
}
/** Asansör ve merdivende takip durur; inilen kat sorulur. a: rotadaki asansör/merdiven adımı (yoksa kişi kendi istedi) */
function katSor(a) {
  const n = Y.cn, tk = n.tk, mr = a?.t === 'merdiven'; tk.dur = true; n.kat = tk.k; altGizle(true);
  const k = kartAc(`<h2>${t('hangiKat')}</h2><p class="oz">${a ? `<b>${kacis(adimYazi(a))}</b>` : ''}<span>${t('inince')}</span></p>${katDugmeleri(P.sira.filter(q => mr || q !== 'C').reverse(), a?.kb)}<div class="dg"><button class="cer" id="kVaz">${t('buKattayim', yer(P.kat[tk.k].ad))}</button></div>`);
  k.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => { const y = b.dataset.kt; if (y === n.kat) return vaz(); canliYer(y + (mr || y === 'C' ? ':M' : ':AS')); }); const vaz = () => { tk.dur = false; n.soru = tk.yol; kartKapat(); altGizle(false); }; $('#kVaz').onclick = vaz;
}
function yonDuzelt() {
  const g = Y?.cn?.girdi; if (!g) return; altGizle(true); const k = kartAc(`<h2>${t('yonuDuzelt')}</h2><p class="oz"><span>${t('yonAnlat')}</span></p><div class="dg"><button class="ana" id="yHiz">${t('hizala')}</button><button class="cer" id="ySol" aria-label="−15°">↺ 15°</button><button class="cer" id="ySag" aria-label="+15°">↻ 15°</button><button class="cer" id="yTam">${t('tamam')}</button></div>`), kap = () => { kartKapat(); altGizle(false); };
  $('#yHiz').onclick = () => { g.hizala(rotaYon(Y.s)); kap(); bildir(t('yonTamam')); }; $('#ySol').onclick = () => g.cevir(Math.PI / 12); $('#ySag').onclick = () => g.cevir(-Math.PI / 12); $('#yTam').onclick = kap;
}
function canliBit() { const n = Y?.cn; if (!n) return; n.girdi?.birak(); n.gpsDur?.(); n.uyanik?.release().catch(() => { }); altGizle(false); daire.visible = false; document.body.classList.remove('canli', 'deneme', 'disari', 'zayif'); }

// ───────── QR ile yer ─────────
let qrDur = null, qrNo = 0;
function qrKapat() { qrNo++; qrDur?.(); qrDur = null; $('#qrOku').hidden = true; }
function qrAcik() {
  const no = ++qrNo; $('#qrOku').hidden = false; $('#qrDur').textContent = t('qrTut'); if (!navigator.mediaDevices?.getUserMedia) { $('#qrDur').textContent = t('kameraYok'); return; } let yan = 0;
  qrTara($('#qrV'), s => { const q = qrAyir(s, P); if (!q) { if (performance.now() - yan > 2500) { yan = performance.now(); $('#qrDur').textContent = t('qrYabanci'); } return false; } qrKapat(); navigator.vibrate?.(60); qrYer(q); return true; }).then(k => { if (no === qrNo) qrDur = k; else k(); }, () => { if (no === qrNo) $('#qrDur').textContent = t('kameraYok'); });
}
/** QR okundu: seçili hedef silinmez, yalnız kişinin yeri düzelir */
function qrYer({ k, n }) { const id = k + ':' + n; basla_(id); if (Y?.cn) canliYer(id); else if (Dm.hedef && Dm.mod !== 'dis') hedefle(Dm.hedef.id); else if ($('#arama').hidden) aramaAc(); else basYap(id); bildir(`${t('buradasin')}: ${basAdi(id)}`); }

// ───────── arama ─────────
const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' }[c])).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), ES = { kafe: 'kafe kantin yemek cay kahve cafe canteen dining restaurant', toplanti: 'toplanti sunum konferans seminer meeting presentation seminar kursu', derslik: 'sinif derslik class classroom amfi ders', lab: 'laboratuvar lab bilgisayar pc computer', kutuphane: 'kutuphane library kitap calisma study', ofis: 'ofis office idari danisman', yonetim: 'yonetim mudur dekan rektor director', wc: 'wc tuvalet lavabo toilet', engelli: 'wc tuvalet engelli accessible toilet', teras: 'teras bahce terrace', fuaye: 'fuaye giris lobi danisma foyer lobby', dikey: 'asansor merdiven lift elevator stairs' }; let araTur = null; const CIP = [['derslikler', ['derslik', 'toplanti']], ['laboratuvar', ['lab']], ['kafeterya', ['kafe']], ['kutuphane', ['kutuphane']], ['ofisler', ['ofis', 'yonetim']], ['teras', ['teras']]];
/** tur: açılışta seçili süzgeç (CIP adı). Süzgeçle açılırsa telefonda klavye çıkmaz, liste hemen görünür. */
/** Canlı kat planı: kat rayı + çizim + liste. Seçilen yer planda kırmızı olur, gerçek yol ve süre hemen görünür. */
let araKat = 'Z', araOda = null, araYol = new Map(), araListe = [];
const SIMGE = { fuaye: 'gir', kafe: 'kafe', derslik: 'derslik', lab: 'lab', kutuphane: 'kitap', ofis: 'ofis', yonetim: 'ofis', toplanti: 'toplanti', wc: 'wc', engelli: 'wc', teras: 'teras', dikey: 'asansor' }, KAPALI_TUR = ['bosluk', 'yangin', 'depo', 'teknik', 'koridor'];
const parmak = () => matchMedia('(pointer:coarse)').matches;
function aramaAc(tur = null) {
  if (TUR) turBitir(true); araTur = tur; araYol.clear(); const h = Dm.hedef; araOda = h?.kapi ? h : null; araKat = araOda?.k || (Dm.mod === 'kat' && P.kat[Dm.kat] ? Dm.kat : 'Z'); $('#arama').hidden = false; document.body.classList.add('aramada'); const g = $('#araG'); g.value = ''; araYaz(); if (!parmak()) g.focus({ preventScroll: true }); else g.blur();
}
function aramaKapat() { $('#arama').hidden = true; document.body.classList.remove('aramada', 'yaziyor'); $('#araG').blur(); scrollTo(0, 0); S.istek = true; }
const araSec = id => hedefle(id);
/** Başlangıçtan odaya gerçek yol (oda başına bir kez hesaplanır) */
function araRota(o) { if (!araYol.has(o.id)) araYol.set(o.id, Dm.bas === o.id ? null : rota(G, P, basDugum(Dm.bas), o.k + ':' + o.kapi, Dm.tercih)); return araYol.get(o.id); }
function araPlan() {
  const K = P.kat[araKat], X = K.dis.map(p => p[0]), Z = K.dis.map(p => p[1]), x0 = Math.min(...X) - .5, z0 = Math.min(...Z) - .5, W = Math.max(...X) - x0 + .5, H = Math.max(...Z) - z0 + .5, nk = p => p.map(q => q[0].toFixed(2) + ',' + q[1].toFixed(2)).join(' '), o = araOda?.k === araKat ? araOda : null, r = o ? araRota(o) : null, uy = new Set(araListe.map(q => q.id)), suz = araTur || $('#araG').value.trim();
  const yol = r ? r.Q.filter(q => q.k === araKat && q.tip !== 'merdiven').map(q => [q.p[0], q.p[2]]) : [], bd = Dm.bas === o?.id ? null : ODA.get(Dm.bas), ben = bd ? (bd.k === araKat ? bd.et : null) : araKat === 'Z' && yol.length ? yol[0] : null;
  $('#araP').innerHTML = `<svg viewBox="${x0} ${z0} ${W} ${H}" role="img" aria-label="${kacis(yer(K.ad))}"><polygon class="d" points="${nk(K.dis)}"/>${K.oda.filter(q => q.p).map(q => `<polygon class="o${q === o ? ' s' : suz && uy.has(q.id) ? ' u' : ''}${q.kapi && !KAPALI_TUR.includes(q.tur) ? ' t' : ''}" data-o="${q.id}" points="${nk(q.p)}"/>`).join('')}${K.oda.filter(q => q.p && q.et && q !== o && !KAPALI_TUR.includes(q.tur) && !['wc', 'engelli', 'dikey'].includes(q.tur)).map(q => `<text x="${q.et[0]}" y="${q.et[1]}">${q.id}</text>`).join('')}${yol.length > 1 ? `<polyline class="y0" points="${nk(yol)}"/><polyline class="y1" points="${nk(yol)}"/>` : ''}${ben ? `<circle class="ben" cx="${ben[0]}" cy="${ben[1]}" r=".36"/>` : ''}${o ? `<g class="ig" transform="translate(${o.et[0]} ${o.et[1] + .5}) scale(.066)"><path d="M0 0C-9-12-13-17-13-23a13 13 0 0 1 26 0C13-17 9-12 0 0z"/><circle cx="0" cy="-23" r="5"/></g>` : ''}</svg>`;
  $('#araPk').textContent = yer(K.ad); $('#araPo').textContent = o ? yer(o.ad) : ''; const bg = $('#araB'), gt = $('#araGit'); $('#araA').hidden = !o; if (o) { bg.innerHTML = (r ? `<span><b>${sure(r.sure)}</b><small>${t('yurume')}</small></span><span><b>${met(r.m)}</b><small>${t('mesafe')}</small></span>` : '') + (o.kap ? `<span class="kp"><b>${o.kap}</b><small>${t('kisi')}</small></span>` : ''); gt.lastElementChild.textContent = t('yolTarifi'); }
  document.querySelectorAll('#araR button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === araKat)); document.querySelectorAll('#araL [data-o]').forEach(b => b.classList.toggle('sec2', b.dataset.o === araOda?.id));
}
function araYaz(kal) {
  const q = sade($('#araG').value.trim()), L = $('#araL'); L.replaceChildren(); $('#araG').placeholder = t('nereye'); $('#araBs').innerHTML = `<span>${t('baslangic')}: <b>${kacis(basAdi(Dm.bas))}</b></span>${ik('asagi')}`; const sat = (id, ad, alt, sag, im, f) => { const li = ek('li'), b = ek('button', `<i>${ik(im)}</i><span><b>${kacis(ad)}</b><small>${kacis(alt)}</small></span><em>${sag}</em>`); b.onclick = f; if (id) b.dataset.o = id; li.append(b); L.append(li); };
  const cip = $('#araCip'), cx = cip.scrollLeft; cip.replaceChildren(); { const b = ek('button', ik('wc') + t('enYakinWc')); b.onclick = enYakin; cip.append(b); } for (const [e, T_] of CIP) { const b = ek('button', ik(SIMGE[T_[0]]) + t(e)); b.setAttribute('aria-pressed', araTur === e); b.onclick = () => { araTur = araTur === e ? null : e; araYaz(); }; cip.append(b); if (araTur === e) requestAnimationFrame(() => { const r = b.getBoundingClientRect(), c = cip.getBoundingClientRect(); if (r.left < c.left || r.right > c.right) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }); } cip.scrollLeft = cx; const sz = CIP.find(c => c[0] === araTur)?.[1];
  const kel = q.split(/\s+/).filter(Boolean);
  const puan = o => { const m = sade(o.ad + ' ' + yer(o.ad) + ' ' + o.id + ' ' + P.kat[o.k].ad + ' ' + (ES[o.tur] || '') + ' ' + P.tur[o.tur][0]); return kel.every(w => m.includes(w)) ? (sade(o.id).startsWith(kel[0] || '~') ? 0 : sade(o.ad).startsWith(kel[0] || '~') ? 1 : 2) : 9; }, on = { derslik: 0, toplanti: 0, lab: 0, kutuphane: 0, kafe: 0, fuaye: 0, teras: 1, ofis: 1, yonetim: 1, wc: 2, engelli: 2 };
  const H = [...ODA.values()].filter(o => o.kapi && !KAPALI_TUR.includes(o.tur) && (!sz || sz.includes(o.tur)) && (o.tur !== 'dikey' || q)).map(o => [puan(o), on[o.tur] ?? 3, o]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1] || P.sira.indexOf(a[2].k) - P.sira.indexOf(b[2].k)).map(x => x[2]), suz = !!(q || sz); // yazı ya da süzgeç yoksa liste yalnız seçili katı gösterir
  if (suz && H.length && !kal && !H.some(o => o === araOda && !q)) { araOda = H[0]; araKat = araOda.k; } const O = araListe = suz ? H : H.filter(o => o.k === araKat); if (!suz && araOda?.k !== araKat) araOda = O[0];
  for (const o of O) sat(o.id, yer(o.ad), `${yer(P.kat[o.k].ad)}${o.kap ? ` · ${o.kap} ${t('kisi')}` : ''}`, P.kat[o.k].kisa, SIMGE[o.tur] || 'kat', () => araSec(o.id)); if (!O.length) L.append(ek('h3', t('sonucYok')));
  const dolu = new Set(H.map(o => o.k)); $('#araR').innerHTML = [...P.sira].reverse().map(k => `<button data-k="${k}" class="${dolu.has(k) ? '' : 'bos'}" aria-label="${kacis(yer(P.kat[k].ad))}">${P.kat[k].kisa}</button>`).join(''); araPlan(); if (!kal) L.scrollTop = 0;
}
/** Kat rayı: o katı çizer; süzgeç açıksa listeyi o kata kaydırır */
function araKatSec(k) { araKat = k; if (araTur || $('#araG').value.trim()) { const o = araListe.find(q => q.k === k); if (o) araOda = o; araPlan(); document.querySelector(`#araL [data-o="${o?.id}"]`)?.scrollIntoView({ block: 'nearest' }); } else { araOda = null; araYaz(); } }
/** Başlangıç seçimi: metrobüs, ana giriş ya da telefonun konumu. Basılan düğmenin altında açılır. */
const basKapat = () => { $('#basM').hidden = true; };
function basMenu(e) {
  const m = $('#basM'); if (!m.hidden) return basKapat(); const r = e.currentTarget.getBoundingClientRect(); m.replaceChildren();
  for (const [id, im, ad] of [...P.dis.BAS.map(b => [b.id, b.id === 'giris' ? 'gir' : 'metrobus', yer(b.ad)]), ['konum', 'konum', t('konumKullan')]]) { const b = ek('button', `<i>${ik(im)}</i><span>${kacis(ad)}</span>`); b.setAttribute('aria-pressed', Dm.bas === id); b.onclick = () => { basKapat(); if (id === 'konum') konumBul(); else basYap(id); }; m.append(b); }
  m.hidden = false; const w = m.offsetWidth, h = m.offsetHeight; m.style.left = kis(document.dir === 'rtl' ? r.right - w : r.left, 10, innerWidth - w - 10) + 'px'; m.style.top = Math.min(r.bottom + 8, innerHeight - h - 10) + 'px'; e.stopPropagation();
}
/** Yeni başlangıç: açık olan ekran (arama ya da rota) hemen yeniden hesaplanır */
function basYap(id) { basla_(id); if (!$('#arama').hidden) { araYol.clear(); araYaz(true); } else if (Dm.hedef && Dm.mod === 'rota') hedefle(Dm.hedef.id); }
function enYakin() { const w = [...ODA.values()].filter(o => (o.tur === 'wc' || o.tur === 'engelli') && o.kapi), r = enKisa(G, basDugum(Dm.bas), w.map(o => o.k + ':' + o.kapi), Dm.tercih); const o = r && w.find(q => q.k + ':' + q.kapi === r.son); if (o) hedefle(o.id); }

// ───────── paylaşma, konum, ayar ─────────
function adres() { const u = new URL(location.href); u.search = ''; if (Dm.mod === 'kat') u.searchParams.set('kat', Dm.kat); else if (Dm.hedef) { if (Dm.bas !== 'konum') u.searchParams.set('basla', Dm.bas); u.searchParams.set('nereye', Dm.hedef.id); if (Dm.tercih === 'merdiven') u.searchParams.set('yol', 'merdiven'); } if (dil() !== 'tr') u.searchParams.set('dil', dil()); try { history.replaceState(null, '', u); } catch { } return u.href; }
async function paylas() { const url = adres(), title = 'RUDİC · ' + yer(Dm.hedef?.ad || ''); try { if (navigator.share) { await navigator.share({ title, url }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); bildir(t('kopya')); } catch { qrAc(); } }
function qrAc() { const k = $('#qrK'); k.replaceChildren(); $('#qrP').hidden = false; new window.QRCode(k, { text: adres(), width: 400, height: 400, correctLevel: window.QRCode.CorrectLevel.M }); }
let bZ; function bildir(m) { const b = $('#bildir'); b.textContent = m; b.hidden = false; clearTimeout(bZ); bZ = setTimeout(() => b.hidden = true, 3400); }
/** GPS → sahne metresi. Dönüşüm OSM'deki peron ve köprüyle denetlendi. */
function gpsXZ(c) { const e = (c.longitude - 28.969397) * 111320 * Math.cos(41.064336 * Math.PI / 180) + 63, n = (c.latitude - 41.064336) * 111132 + 8; return [.555 * e + .832 * n, .832 * e - .555 * n]; }
function konumBul() {
  if (Y) return canli(); if (!navigator.geolocation) return bildir(t('konumYok'));
  bildir(t('konumAra')); navigator.geolocation.getCurrentPosition(p => { const [x, z] = gpsXZ(p.coords), d = konumBagla(G, x, z, 60); if (d <= 60) { basYap('konum'); return bildir(t('konumTamam')); }
    let y = null, m = 1e9; for (const b of P.dis.BAS) { const q = P.dis.N[b.n], u = Math.hypot(q[0] - x, q[1] - z); if (u < m) { m = u; y = b; } } if (m > 700) { basYap('mb'); return bildir(t('uzak')); } basYap(y.id); bildir(`${t('konumYakin')}: ${yer(y.ad)}`); }, () => bildir(t('konumYok')), { enableHighAccuracy: true, timeout: 9000 });
}
// canlı takip: dışarıda gerçek konum rotaya izdüşürülür; kapıda önizlemeye bırakılır (bina içinde GPS güvenilmez)
let izle = null;
function canliDur() { if (izle != null) navigator.geolocation.clearWatch(izle); izle = null; $('#bKonum').setAttribute('aria-pressed', 'false'); }
function canli() {
  if (izle != null) { canliDur(); return bildir(t('canliBitti')); } if (!navigator.geolocation) return bildir(t('konumYok')); Y.oyn = false; oynatIk(); $('#bKonum').setAttribute('aria-pressed', 'true'); bildir(t('canliBasladi'));
  izle = navigator.geolocation.watchPosition(p => { if (!Y) return canliDur(); const [x, z] = gpsXZ(p.coords); let en = 1e9, s = null; for (let i = 1; i < R.Q.length; i++) { const a = R.Q[i - 1], b = R.Q[i]; if (a.k !== 'D' || b.k !== 'D') continue; const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], u = kis(((x - a.p[0]) * dx + (z - a.p[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(a.p[0] + dx * u - x, a.p[2] + dz * u - z); if (d < en) { en = d; s = a.s + (b.s - a.s) * u; } }
    if (s == null || en > 60 + Math.min(40, p.coords.accuracy || 0)) return bildir(t('rotaDisi')); Y.hedefS = s; if (R.dis - s < 6) { canliDur(); bildir(t('iceriGec')); Y.oyn = true; oynatIk(); } S.istek = true; }, h => { if (h.code === 1) { canliDur(); bildir(t('konumYok')); } }, { enableHighAccuracy: true, maximumAge: 1500, timeout: 15000 });
}
function kapatAyar() { $('#ayar').hidden = true; }
function yenile() { dilSec(dil()); document.querySelectorAll('[data-dil]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dil === dil())); $('#bDil').textContent = { tr: 'TR', en: 'EN', ar: 'ع' }[dil()]; ustYaz(); if (TUR) $('#turAd').textContent = yer(TURL[TUR.i][0]); if (Dm.mod === 'dis') disEtiket(); else if (Dm.mod === 'kat') { katCubuk(); katEtiket(); } else if (Dm.mod === 'rota') { etiketKur(rotaEtiket()); rotaKart(); } hudOnce = ''; }
async function gece(g) { document.body.classList.toggle('gece', g); $('#bGece').innerHTML = ik(g ? 'gun' : 'ay'); document.querySelector('meta[name=theme-color]').content = g ? '#0b1326' : '#0c2748'; sakla('gece', g ? 1 : 0); await S.geceAyar(g); }
function bagla() {
  girdi(S.tuval);
  $('#araAc').onclick = $('#araOk').onclick = () => aramaAc(); $('#basSec').onclick = $('#araBs').onclick = basMenu; document.addEventListener('pointerdown', e => { if (!$('#basM').hidden && !e.target.closest('#basM,#basSec,#araBs,#nBas')) basKapat(); }, true); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#basM').hidden) { e.stopPropagation(); basKapat(); } }, true); $('#marka').onclick = () => evet(); $('#araGeri').onclick = () => { if (document.body.classList.contains('yaziyor')) $('#araG').blur(); else aramaKapat(); }; $('#arama').onclick = e => { if (e.target.id === 'arama') aramaKapat(); }; $('#araR').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) araKatSec(k); }; $('#araGit').onclick = () => araOda && araSec(araOda.id);
  $('#araP').onclick = e => { const o = ODA.get(e.target.dataset?.o); if (o?.kapi && !KAPALI_TUR.includes(o.tur)) { araOda = o; araPlan(); document.querySelector(`#araL [data-o="${o.id}"]`)?.scrollIntoView({ block: 'nearest' }); } }; $('#araL').onpointerover = e => { if (e.pointerType !== 'mouse') return; const o = ODA.get(e.target.closest('[data-o]')?.dataset.o); if (o && o !== araOda) { araOda = o; araKat = o.k; araPlan(); } };
  $('#araG').oninput = () => araYaz(); $('#araG').onfocus = () => document.body.classList.toggle('yaziyor', parmak()); $('#araG').onblur = () => setTimeout(() => { if (document.activeElement !== $('#araG')) document.body.classList.remove('yaziyor'); }, 180); $('#araG').onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aramaKapat(); } else if (e.key === 'Enter') { if (araOda) araSec(araOda.id); else $('#araL button')?.click(); } };
  $('#katGeri').onclick = () => { if (!$('#kart').hidden) { kartKapat(); vurgu = null; renkKur(); } else if (Dm.kat !== 'hepsi') katlara('hepsi'); else evet(); }; $('#katAra').onclick = $('#bYol').onclick = () => aramaAc(); $('#bAyir').onclick = () => ayirla(AY.v ? 0 : .4); $('#ayirS').oninput = e => ayirla(e.target.value / 100, true);
  $('#bGece').onclick = () => gece(!S.gece); $('#bSes').onclick = () => { Dm.ses = !Dm.ses; $('#bSes').setAttribute('aria-pressed', Dm.ses); bildir(t(Dm.ses ? 'sesAcik' : 'sesKapali')); if (Dm.ses && Y) Y.ad = -1; if (!Dm.ses) susun(); }; $('#bKonum').onclick = konumBul; $('#bPusula').onclick = () => uc(Dm.mod === 'kat' ? katKam(Dm.kat) : Dm.mod === 'rota' ? rotaKam() : EV()); $('#bAyar').onclick = () => $('#ayar').hidden = !$('#ayar').hidden; const etiketAc = a => { Dm.etiket = a; $('#aEtiket').checked = a; $('#bIsim').setAttribute('aria-pressed', a); if (Dm.mod === 'dis') disEtiket(); else E.k.hidden = !a; if (a) E.k.hidden = false; S.istek = true; }, yakinlas = y => { elle(); K.mo.u += y * .32; };
  $('#bDil').onclick = () => { const d = DIL[(DIL.indexOf(dil()) + 1) % DIL.length]; dilSec(d); sakla('dil', d); yenile(); }; $('#bIsim').onclick = () => etiketAc(!Dm.etiket); $('#bArti').onclick = () => yakinlas(-1); $('#bEksi').onclick = () => yakinlas(1); $('#turBit').onclick = () => turBitir();
  $('#bTepe').onclick = $('#bKus').onclick = () => { kapatAyar(); if (K.e > 1.4) return uc(Dm.mod === 'kat' ? katKam(Dm.kat) : Dm.mod === 'rota' ? rotaKam() : EV()); uc({ e: 1.5, a: 0, u: Dm.mod === 'kat' ? K.u : 105, h: Dm.mod === 'kat' ? K.h.clone() : new T.Vector3(-8, 0, 18) }); };
  document.querySelectorAll('[data-dil]').forEach(b => b.onclick = () => { dilSec(b.dataset.dil); sakla('dil', b.dataset.dil); yenile(); }); document.querySelectorAll('[data-kal]').forEach(b => b.onclick = () => { S.kaliteAyar(b.dataset.kal); sakla('kal', b.dataset.kal); kalIs(); });
  $('#aEtiket').onchange = e => etiketAc(e.target.checked); $('#aRenk').onchange = e => { Dm.renk = e.target.checked; if (Dm.mod === 'kat') renkKur(); }; $('#aBuyuk').onchange = e => { document.body.classList.toggle('buyuk', e.target.checked); sakla('buyuk', e.target.checked ? 1 : 0); yenile(); }; $('#aTrafik').onchange = e => { Dm.trafik = e.target.checked; };
  $('#nav').onclick = e => { const g = e.target.closest('[data-git]')?.dataset.git; if (g === 'tur') turBaslat(); else if (g === 'katlar') katlara('hepsi', null, true); else if (g === 'derslik') aramaAc('derslikler'); else if (g === 'kafe') hedefle('Z06'); else if (g === 'kutuphane') hedefle('2B01'); };
  $('#hOyna').onclick = oynat; $('#cYon').onclick = yonDuzelt; $('#cQr').onclick = qrAcik; $('#cKat').onclick = () => Y?.cn && katSor(); $('#cGir').onclick = () => Y?.cn && canliYer('Z:dis'); $('#qrOkKap').onclick = qrKapat; { const a = $('#aAdim'), y = () => { $('#aAdimY').textContent = (+a.value).toFixed(2).replace('.', dil() === 'tr' ? ',' : '.') + ' m'; }; a.value = adimBoy(); y(); a.oninput = () => { sakla('adim', a.value); y(); }; } $('#hGeri').onclick = () => adimGit(-1); $('#hIleri').onclick = () => adimGit(1); $('#hBit').onclick = bitir; $('#hHiz').onclick = () => { Y.hiz = { 1: 2, 2: 4, 4: 1 }[Y.hiz]; $('#hHiz').textContent = Y.hiz + '×'; }; document.querySelectorAll('[data-kam]').forEach(b => b.onclick = () => kamSec(b.dataset.kam)); $('#qrKap').onclick = () => $('#qrP').hidden = true; $('#qrP').onclick = e => { if (e.target.id === 'qrP') e.target.hidden = true; };
  let bt; const boy = () => { S.boyut(); clearTimeout(bt); bt = setTimeout(() => { if (K.elle) { uygulaKam(); S.istek = true; return; } if (Dm.mod === 'dis') Object.assign(K, EV()); else if (Dm.mod === 'kat') Object.assign(K, katKam(Dm.kat)); else if (Dm.mod === 'rota') Object.assign(K, rotaKam()); K.uc = null; if (Dm.mod !== 'yuru') uygulaKam(); E.L.forEach(o => { o.w = o.d.offsetWidth; o.hh = o.d.offsetHeight; }); S.istek = true; }, 60); }; addEventListener('resize', boy); document.addEventListener('visibilitychange', () => { son = 0; if (document.hidden) { susun(); if (!$('#qrOku').hidden) qrKapat(); } }); S.tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); }); S.tuval.addEventListener('webglcontextrestored', () => location.reload());
}
const kalIs = () => document.querySelectorAll('[data-kal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kal === S.kalite));

// ───────── döngü ─────────
let son = 0; const ibre = $('#ibre');
function dongu(z) {
  requestAnimationFrame(dongu); if (document.hidden) return; const ham = son ? (z - son) / 1000 : .016, ara_ = !$('#arama').hidden, tr = Dm.trafik && S.durum?.dis && !ara_, etkin = S.istek || TUR || K.uc || AN || par.size || Y || hareketli(), akan = tr && S.akar !== false || !ara_ && R && Dm.mod === 'rota'; /* arama açıkken harita durur: cam bulanıklığı yeniden hesaplanmaz */
  if (!etkin && !akan && tr) { if (ham > .25) { son = z; S.trafik(Math.min(1, ham)); } return; } /* yolda araç yokken çizim durur */ if (!etkin && (!akan || ham < 1 / 32)) return; /* boşta 30 kare: telefon ısınmaz */ son = z; const dt = Math.min(.05, ham); S.istek = false; gecisAdim(dt); turAdim(dt); if (Y) yurAdim(dt); else kamAdim(dt); if (tr) { const w = Y?.c; S.yaya = !!Y && w?.k === 'D' && Math.hypot(w.x - S.gecitN[0], w.z - S.gecitN[1]) < 13; S.trafik(dt); }
  if (R && (Y || Dm.mod === 'rota')) { const b = Y ? null : bacak(); iz.adim(dt, { s: Y ? Y.s + (Y.ek === 'goz' ? .2 : .35) : b.s0 - .01, b: b ? bacakUc(b) : undefined, kam: S.kam, goz: gozde() && !Y.as, dis: Y ? Y.c?.k === 'D' : b.k === 'D', gece: S.gece, h: innerHeight, uz: K.u }); }
  if (igne.visible) { const b = Math.abs(Math.sin(z / 420)) * .16; igne.ust[0].position.y = 1.5 + b; igne.ust[1].position.y = 1.06 + b; igne.ust[2].position.y = 1.5 + b; igne.rotation.y = Math.atan2(S.kam.position.x - igne.position.x, S.kam.position.z - igne.position.z); const h = 1 + (z / 1400 % 1) * .9; igne.halka.scale.setScalar(h); igne.halka.material.opacity = .7 * (1.9 - h); }
  if (S.disAcik) { S.sis.near = Math.max(170, K.u * .9); S.sis.far = Math.max(760, K.u * 3.2); } S.ciz(Y && asn ? () => asn.yansit() : null); if (E.L.length) etiketCiz(); ibre.style.transform = `rotate(${(K.a * 180 / Math.PI + 123.7).toFixed(1)}deg)`; if (etkin) S.olc(ham);
}
async function basla() {
  dilSec(q0.get('dil') || sakla('dil') || (/^(ar|en)/.exec(navigator.language)?.[0]) || 'tr'); const cb = $('#yukle em'); [P, C] = await Promise.all(['plan', 'cevre'].map(a => fetch(`model/${a}.json?v=${SURUM}`).then(r => { if (!r.ok) throw new Error(a); return r.json(); }))); G = agKur(P); for (const k of P.sira) for (const o of P.kat[k].oda) { o.k = k; ODA.set(o.id, o); } for (const m of C.kutle || []) { const p = m[1], X = p.map(q => q[0]), Z = p.map(q => q[1]); m.splice(0, 2, Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z), m[0], p); }
  S = new Sahne($('#c'), P, C); iz = new Iz(k => P.kat[k].kot); S.boyut(); const gc = q0.get('gece') === '1' || q0.get('gece') !== '0' && sakla('gece') === '1'; await S.baslat(p => cb.style.width = p * 100 + '%', gc); S.kok.add(renkG, daire, iz.g, iz.levha, iz.kapi, igne, serit.g); if (sakla('kal')) S.kaliteAyar(sakla('kal')); if (sakla('buyuk') === '1') { document.body.classList.add('buyuk'); $('#aBuyuk').checked = true; } bagla(); kalIs(); yenile(); if (gc) await gece(true);
  icHazir = ara().then(() => S.icHazirla()).then(() => { asn = new Asansor(S, P); });
  const qy = q0.get('qr') && qrAyir(q0.get('qr'), P), b = qy ? qy.k + ':' + qy.n : q0.get('basla') || q0.get('qr'), eh = qy && (sakla('hedef') || '').split('|'), h = q0.get('nereye') || (eh && Date.now() - eh[1] < 3 * 36e5 ? eh[0] : null) /* QR başka sekmede açılsa da son hedef sürer */, kt = q0.get('kat'); if (b && basDugum(b) && !/undefined/.test(basDugum(b))) basla_(b); if (q0.get('yol') === 'merdiven') Dm.tercih = 'merdiven'; evet(true); let bek = null; if (h && ODA.get(h)?.kapi) bek = hedefle(h, true); else if (kt && (kt === 'hepsi' || P.kat[kt])) { katlara(kt); bek = kt === 'hepsi' ? Promise.all(P.sira.map(k => S.kat(k))) : S.kat(kt); } else if (q0.get('qr')) aramaAc();
  if (bek) await bek; requestAnimationFrame(dongu); requestAnimationFrame(() => { $('#yukle').style.opacity = 0; setTimeout(() => $('#yukle').remove(), 450); });
  // gerisi görünüm açıldıktan sonra, dokunuşların arasında hazırlanır
  (async () => { const bos = () => new Promise(r => { const f = () => par.size || K.uc || AN ? setTimeout(f, 120) : (window.requestIdleCallback || setTimeout)(() => r(), { timeout: 600 }); f(); }); await icHazir; for (const k of ['Z', 'A', '3', '2', '4', '5', 'B2', 'B1', 'C']) { await bos(); await S.kat(k); } await bos(); await S.isit(); for (const k of P.sira) { await bos(); if (Dm.mod === 'dis' && !K.uc && !par.size) S.sicak(k); } await bos(); if (!gc) await S.geceOn(); window.RUDIC.tam = true; })().catch(e => console.warn(e)); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
window.RUDIC = { get S() { return S; }, get K() { return K; }, get Y() { return Y; }, get R() { return R; }, get P() { return P; }, Dm, T, hedefle, katlara, ayirla, get AN() { return AN; }, yuru, evet, gece, kamSec, basla_, uygulaKam, odaKart, turBaslat, canliBasla, canliIc, canliDis, qrYer, qrAcik, aramaAc, bacakSec, yurAdim, konum, rota, get iz() { return iz; }, get asn() { return asn; }, get Bi() { return Bi; }, engel, get TUR() { return TUR; }, get G() { return G; } };
basla().catch(e => { console.error(e); const y = $('#yukle'); if (y) y.innerHTML = `<b>${t('hata')}</b>`; });
new ResizeObserver(() => { const y = $('#hUst').offsetHeight; if (y) document.body.style.setProperty('--hud', y + 'px'); }).observe($('#hUst'));
