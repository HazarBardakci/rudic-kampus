// Kuşbakışı ve yakın takip izi: beyaz kenarlı kırmızı şerit, içinde hedefe akan beyaz oklar; başında beyaz 3B yön oku.
// Şerit her karede kişinin önünden kurulur, köşeleri yumuşaktır; geçilen kısım hiç çizilmez.
import * as T from 'three';
import { konum } from './rota.js';
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), N = 260;

/** Ortası sırtlı, kenarı pahlı, köşeleri yuvarlak ok. Işık köşe rengine işlenir: çizimde ışık hesabı yok. */
function okGeo() {
  const R = { sol: '#ffffff', sag: '#c9ced6', pah: '#ffffff', yan: '#8d949e' };
  const yuv = (P, r) => { const o = []; P.forEach(([x, z, k = r], i) => { if (!i || i === P.length - 1) return o.push([x, z]); const n = q => { const dx = q[0] - x, dz = q[1] - z, L = Math.hypot(dx, dz); return [x + dx / L * k, z + dz / L * k]; }, p = n(P[i - 1]), q = n(P[i + 1]); for (let t = 0; t <= 8; t++) { const u = t / 8, v = 1 - u; o.push([v * v * p[0] + 2 * u * v * x + u * u * q[0], v * v * p[1] + 2 * u * v * z + u * u * q[1]]); } }); return o; };
  const D = yuv([[0, 1.12], [.075, 1.06, .05], [.86, -.80, .13], [.70, -.86, .06], [0, -.48]], .06), pos = [], col = [], I = new T.Vector3(-.55, .78, .35).normalize(), c = new T.Color(), e1 = new T.Vector3(), e2 = new T.Vector3(), V = (x, y, z) => new T.Vector3(x, y, z);
  const uc = (a, b, d, taban, k) => { const l = e1.subVectors(b, a).cross(e2.subVectors(d, a)).normalize().dot(I); c.set(taban).multiplyScalar(k * (.70 + .34 * Math.max(0, l) - .10 * Math.max(0, -l))); for (const p of [a, b, d]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); } };
  const n = D.length, sirt = z => .17 + .30 * kis((1.12 - z) / 1.5, 0, 1) ** .8, h = .15, ic = .93;
  for (const s of [1, -1]) for (let i = 0; i < n - 1; i++) {
    const z0 = 1.12 - i / (n - 1) * 1.6, z1 = 1.12 - (i + 1) / (n - 1) * 1.6, a = D[i], b = D[i + 1], P = p => V(p[0] * s * ic, h + .035, (p[1] + .02) * ic), E = p => V(p[0] * s, h - .02, p[1]), B = p => V(p[0] * s * .985, 0, p[1] * .985);
    const A = V(0, sirt(z0), z0 * ic), C = V(0, sirt(z1), z1 * ic), q = (a, b, c, k, r) => s > 0 ? uc(a, b, c, r, k) : uc(a, c, b, r, k), y = s > 0 ? R.sag : R.sol;
    q(A, P(a), P(b), 1, y); q(A, P(b), C, 1, y); q(P(a), E(a), E(b), 1.04, R.pah); q(P(a), E(b), P(b), 1.04, R.pah); q(E(a), B(a), B(b), .9, R.yan); q(E(a), B(b), E(b), .9, R.yan);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
/** Okun yere düşen yumuşak gölgesi (ctx.filter Safari'de yok: gölge ışınımı kullanılır) */
function golgeDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.shadowColor = 'rgba(8,10,18,.8)'; x.shadowBlur = 14; x.shadowOffsetX = 400; x.fillStyle = '#000'; x.translate(-400, 0); x.beginPath(); x.moveTo(64, 17); x.lineTo(107, 103); x.lineTo(64, 86); x.lineTo(21, 103); x.closePath(); x.fill(); x.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
/** Şerit rengi (önizleme çizgisi de kullanır). x: -1…1 en, f: ok sırası, bo: ok aralığı/yarı en */
export const SERIT_RENK = `vec3 serit(float x,float s,float en,float z){float a=abs(x),w=fwidth(x)*1.1,bo=en*3.1,f=(s-z*en*2.6)/bo+a*.24,p=fract(f)*3.1,wd=max(.001,fwidth(s)/en+w*.6);
vec3 c=vec3(.565,.010,.0056)*(1.+.12*(1.-a));float ok=smoothstep(-wd,wd,p-.45)*smoothstep(wd,-wd,p-.86)*smoothstep(.66+w,.66-w,a);return mix(mix(c,vec3(1.),ok*.96),vec3(1.),smoothstep(.84-w,.84+w,a));}`;

export class Serit {
  constructor() {
    this.g = new T.Group(); this.g.visible = false; const U = this.U = { z: { value: 0 }, gc: { value: 0 }, L: { value: 40 }, en: { value: 1 } };
    const M = hay => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !hay, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { ...U, hay: { value: hay ? .3 : 1 } },
      vertexShader: 'attribute vec2 us;varying vec2 q;void main(){q=us;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float z,gc,L,en,hay;${SERIT_RENK}
void main(){float x=q.x*1.5,a=abs(x),s=q.y,w=fwidth(x)*1.1,ic=smoothstep(1.+w,1.-w,a),g=exp(-max(0.,a-1.)*5.)*.42*(1.-ic)*smoothstep(1.5,1.3,a);
vec3 c=mix(mix(vec3(.01,.012,.02),vec3(.79,.022,.01),gc),serit(x,s,en,z),ic);float al=max(ic,g*(1.+gc*.6))*(1.-smoothstep(L*.72,L,s))*smoothstep(0.,en*.5,s)*hay;if(al<.004)discard;gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}` });
    const g = this.geo = new T.BufferGeometry(), ix = []; for (let i = 1; i < N; i++) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    for (const [ad, n] of [['position', 3], ['us', 2]]) g.setAttribute(ad, new T.BufferAttribute(new Float32Array(N * 2 * n), n).setUsage(T.DynamicDrawUsage)); g.setIndex(ix);
    this.s = [M(true), M(false)].map((m, i) => { const q = new T.Mesh(g, m); q.renderOrder = 19 + i; q.frustumCulled = false; this.g.add(q); return q; });
    const o = this.ok = new T.Group(); o.rotation.order = 'YXZ'; const m = new T.Mesh(okGeo(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: T.DoubleSide, transparent: true })), y = new T.Mesh(new T.PlaneGeometry(3.3, 3.3), new T.MeshBasicMaterial({ map: golgeDoku(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
    y.rotation.set(-Math.PI / 2, 0, Math.PI); y.position.set(.06, -.02, .02); y.renderOrder = 21; m.renderOrder = 22; m.onBeforeRender = r => r.clearDepth(); o.add(y, m); this.g.add(o); this.m = m;
    this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.t = new Float64Array(N * 3 + 3); this.n = {};
  }
  /** R rota · s kişinin yeri · yer [x,y,z] · yon okun yönü · kus kuşbakışı mı · uz kamera uzaklığı · as asansörde mi */
  adim(dt, { R, s, yer, yon, kus, uz, as, gece }) {
    const U = this.U, c = konum(R, s, this.n), dis = c.k === 'D', mrd0 = c.tip === 'merdiven', k0 = c.k, boy = uz * (dis ? .035 : .029), en = uz * (dis ? .0090 : .0061), /* ince şerit: ekranda dışarıda ~16, içeride ~11 piksel */ o = this.ok; U.z.value = (U.z.value + dt) % 1000; U.gc.value = gece ? 1 : 0; U.en.value = en;
    o.position.set(yer[0], yer[1] + (dis ? .3 : .12), yer[2]); o.scale.setScalar(boy); const eg = kus ? .06 : .36; this.m.rotation.x = -eg; this.m.position.y = Math.sin(eg) * .86;
    const ac = !as && R.m - s > .25; for (const q of this.s) q.visible = ac; o.rotation.y = yon; if (!ac) return;
    // yol önden örneklenir: asansörde ve kat değişince biter
    const P = this.p, Q = this.q, W = this.t, L = Math.min(R.m - s, dis ? (kus ? 120 : 62) : 30), ds = Math.max(.02, L / (N - 1)); let n = 0;
    for (; n < N; n++) { konum(R, Math.min(R.m, s + n * ds), c); if (n && (c.tip === 'asansor' || c.dus || c.k !== k0 && !(mrd0 && c.k !== 'D') && c.tip !== 'merdiven')) break; P[n * 3] = c.x; P[n * 3 + 1] = c.y + (c.tip === 'merdiven' ? .15 : 0); P[n * 3 + 2] = c.z; }
    if (n < 3) { for (const q of this.s) q.visible = false; return; }
    const w = Math.max(1, Math.round((kus ? (dis ? 3.3 : .8) : dis ? 1.9 : .42) / ds)); // köşe yumuşatma: iki geçişli kayan ortalama
    for (let t = 0; t < 2; t++) { const A = t ? Q : P, B = t ? P : Q; for (let j = 0; j < 3; j++) { W[j] = 0; for (let i = 0; i < n; i++) W[(i + 1) * 3 + j] = W[i * 3 + j] + A[i * 3 + j]; } for (let i = 0; i < n; i++) { const m = Math.min(w, i, n - 1 - i); for (let j = 0; j < 3; j++) B[i * 3 + j] = m < 1 ? A[i * 3 + j] : (W[(i + m + 1) * 3 + j] - W[(i - m) * 3 + j]) / (2 * m + 1); } }
    const ps = this.geo.attributes.position, us = this.geo.attributes.us, a = ps.array, u = us.array, yk = dis ? .16 : .05, G = en * 1.5;
    for (let i = 0; i < N; i++) { const j = Math.min(i, n - 1), b = Math.max(0, j - 2) * 3, d = Math.min(n - 1, j + 2) * 3; let dx = P[d] - P[b], dz = P[d + 2] - P[b + 2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const x = P[j * 3], y = P[j * 3 + 1] + yk, z = P[j * 3 + 2], r = j * ds, v = i * 6, h = i * 4; a[v] = x + dz * G; a[v + 1] = a[v + 4] = y; a[v + 2] = z - dx * G; a[v + 3] = x - dz * G; a[v + 5] = z + dx * G; u[h] = -1; u[h + 1] = u[h + 3] = r; u[h + 2] = 1; }
    ps.needsUpdate = us.needsUpdate = true; const Lg = (n - 1) * ds; U.L.value = Lg * (Lg < (dis ? 40 : 28) || Lg >= R.m - s - .5 && Lg < 60 ? 1.4 : 1);
  }
}
