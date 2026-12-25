// Yön izleri. Göz hizası: yerde ayrı oklar + havada dönüş levhası. Yakın takip: adım noktaları. Kuşbakışı ve önizleme: akan ışıklı ince çizgi.
// Geçilen kısım hiç çizilmez (gölgelendiricide atılır); her bacak tek çizimdir.
import * as T from 'three';
export const RENK = { kirmizi: '#C8281E', beyaz: '#FFFFFF', laci: '#0C2748' };
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
/** g: kişinin yeri · b: bacağın bittiği yer · z: süre · uz: görünen uzaklık · px: 1 css pikselinin 1 m uzaktaki boyu · en: çizgi yarı kalınlığı (px) */
const U = { g: { value: -9 }, b: { value: 1e9 }, z: { value: 0 }, uz: { value: 14 }, px: { value: .002 }, en: { value: 4.2 }, gc: { value: 0 }, r: { value: new T.Color(RENK.kirmizi) } };
const ORTAK = { transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: U };
const KARE_V = 'attribute vec2 us;attribute float os;varying vec2 q;varying float o;void main(){q=us;o=os;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const BAS = 'varying vec2 q;varying float o;uniform float g,b,z,uz,gc;uniform vec3 r;';
const SON = 'gl_FragColor=vec4(c,a*(1.-smoothstep(uz*.62,uz,o-g)));\n#include <colorspace_fragment>\n';
const okM = new T.ShaderMaterial({ ...ORTAK, vertexShader: KARE_V, fragmentShader: `${BAS}
float ok(vec2 p){vec2 v[4];v[0]=vec2(0.,.66);v[1]=vec2(.56,-.5);v[2]=vec2(0.,-.24);v[3]=vec2(-.56,-.5);float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0;i<4;i++){vec2 A=v[i],B=v[(i+3)%4],e=B-A,w=p-A,k=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(k,k));bvec3 c=bvec3(p.y>=A.y,p.y<B.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}return s*sqrt(d);}
void main(){if(o<g||o>b)discard;float d=ok(q)-.12,w=fwidth(d);float dalga=smoothstep(.62,1.,fract(o*.16-z*.62))*(1.-smoothstep(.985,1.,fract(o*.16-z*.62)));
vec3 ic=mix(r,vec3(1.,.42,.33),dalga*.75)*(1.+.22*gc);float k=smoothstep(w,-w,d+.105),s=smoothstep(w,-w,d);vec3 c=mix(vec3(1.),ic,k);float g0=.34*(1.-smoothstep(0.,.2,d));c=mix(mix(vec3(.02,.03,.05),r,gc),c,s);float a=mix(g0*mix(1.,1.5,gc),1.,s);if(a<.01)discard;${SON}}` });
const noktaM = new T.ShaderMaterial({ ...ORTAK, vertexShader: KARE_V, fragmentShader: `${BAS}
void main(){if(o<g||o>b)discard;float d=length(q)-.74,w=fwidth(d),dalga=smoothstep(.55,1.,fract(o*.13-z*.6));vec3 ic=mix(r,vec3(1.,.45,.36),dalga*.7)*(1.+.22*gc);float s=smoothstep(w,-w,d),k=smoothstep(w,-w,d+.24);vec3 c=mix(vec3(1.),ic,k);float g0=.3*(1.-smoothstep(0.,.24,d));c=mix(mix(vec3(.02,.03,.05),r,gc),c,s);float a=mix(g0,1.,s);if(a<.01)discard;${SON}}` });
const cizgiM = new T.ShaderMaterial({ ...ORTAK, vertexShader: 'attribute vec2 us;attribute vec2 yn;uniform float px,en;varying vec2 q;varying float m;void main(){q=us;vec4 v=modelViewMatrix*vec4(position,1.);float w=max(.075,-v.z*px*en);m=-v.z*px;v=modelViewMatrix*vec4(position.x+yn.x*w,position.y,position.z+yn.y*w,1.);gl_Position=projectionMatrix*v;}',
  fragmentShader: `varying vec2 q;varying float m;uniform float g,b,z,gc;uniform vec3 r;void main(){if(q.y<g||q.y>b)discard;float a=abs(q.x),w=fwidth(q.x)*1.2,bo=max(9.,m*95.);float f=fract((q.y-z*bo*.34)/bo),is=smoothstep(.55,.9,f)*(1.-smoothstep(.9,.96,f));
vec3 c=mix(r*(1.+.2*gc),vec3(1.,.74,.62),is*smoothstep(.62,.1,a));c=mix(c,vec3(1.),smoothstep(.6-w,.6+w,a));gl_FragColor=vec4(c,smoothstep(1.,1.-w,a));\n#include <colorspace_fragment>\n}` });
/** s uzaklığındaki nokta ve yön (Q: s ile sıralı noktalar) */
function yer(Q, s, u) { let a = 1, b = Q.length - 1; while (a < b) { const m = (a + b) >> 1; if (Q[m].s < s) a = m + 1; else b = m; } const p = Q[a - 1], q = Q[a], L = q.s - p.s, t = L > 1e-6 ? kis((s - p.s) / L, -.6, 1.6) : 1; for (let i = 0; i < 3; i++) u.p[i] = p.p[i] + (q.p[i] - p.p[i]) * t; return u; }
/** Kareleri yola serer: her parça yolun kıvrımını ve basamak eğimini izler. */
function kareler(Q, y0, en, boy, ara, bas, bitis, yuk) {
  const P = [], S = [], O = [], I = [], N = 4, u = { p: [0, 0, 0] }, v = { p: [0, 0, 0] }, s1 = Q[Q.length - 1].s - bitis; let n = 0;
  for (let s = Q[0].s + bas; s <= s1; s += ara) { for (let j = 0; j <= N; j++) { const t = j / N * 2 - 1, k = s + t * boy; yer(Q, k, u); yer(Q, k - .12, v); const a = [...v.p]; yer(Q, k + .12, v); let dx = v.p[0] - a[0], dz = v.p[2] - a[2]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; for (const x of [-1, 1]) { P.push(u.p[0] - dz * en * x, u.p[1] - y0 + yuk, u.p[2] + dx * en * x); S.push(x, t); O.push(s); } if (j) I.push(n + j * 2 - 2, n + j * 2 - 1, n + j * 2, n + j * 2 - 1, n + j * 2 + 1, n + j * 2); } n += (N + 1) * 2; }
  if (!n) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('us', new T.Float32BufferAttribute(S, 2)); g.setAttribute('os', new T.Float32BufferAttribute(O, 1)); g.setIndex(I); return g;
}
function cizgi(Q, y0, yuk) {
  const n = Q.length, p = new Float32Array(n * 6), u = new Float32Array(n * 4), o = new Float32Array(n * 4), ix = [];
  for (let i = 0; i < n; i++) { const a = Q[Math.max(0, i - 1)].p, b = Q[Math.min(n - 1, i + 1)].p; let dx = b[0] - a[0], dz = b[2] - a[2]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const q = Q[i].p, y = q[1] - y0 + yuk; p.set([q[0], y, q[2], q[0], y, q[2]], i * 6); o.set([-dz, dx, dz, -dx], i * 4); u.set([-1, Q[i].s, 1, Q[i].s], i * 4); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('us', new T.BufferAttribute(u, 2)); g.setAttribute('yn', new T.BufferAttribute(o, 2)); g.setIndex(ix); return g;
}
/** Dönüş levhası: lacivert, beyaz çerçeveli, içinde kıvrılan ok. Dönülecek yerde göz hizasında asılı durur. */
function levhaDoku(sol) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (sol) { x.translate(256, 0); x.scale(-1, 1); }
  x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 240, 54) : x.rect(8, 8, 240, 240); x.fillStyle = RENK.beyaz; x.fill(); x.beginPath(); x.roundRect ? x.roundRect(19, 19, 218, 218, 44) : x.rect(19, 19, 218, 218); x.fillStyle = RENK.laci; x.fill();
  x.strokeStyle = x.fillStyle = RENK.beyaz; x.lineWidth = 27; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(88, 196); x.lineTo(88, 138); x.quadraticCurveTo(88, 98, 128, 98); x.lineTo(152, 98); x.stroke(); x.beginPath(); x.moveTo(156, 52); x.lineTo(208, 98); x.lineTo(156, 144); x.closePath(); x.lineWidth = 12; x.fill(); x.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Varılan kapının çevresinde kırmızı-beyaz ışık çerçevesi (yer: orta nokta, L: kapı eni) */
const kapiM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { z: U.z, r: U.r, ac: { value: 0 }, bo: { value: new T.Vector2(1, 2.1) } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 q;uniform float z,ac;uniform vec2 bo;uniform vec3 r;void main(){vec2 D=bo+vec2(1.,.5),p=vec2((q.x-.5)*D.x,q.y*D.y);float d=max(abs(p.x)-bo.x*.5,p.y-bo.y);float w=fwidth(d),n=.75+.25*sin(z*3.4);float cz=smoothstep(.062+w,.062,d)*smoothstep(-w,0.,d);float dis=step(0.,d)*exp(-d*7.5)*.8,ic=step(d,0.)*exp(d*11.)*.42;vec3 c=mix(r*1.25,vec3(1.),cz*smoothstep(.0,.03,d)*smoothstep(.062,.03,d));float a=max(cz,(dis+ic)*n)*ac;a*=smoothstep(0.,.05,p.y)*(1.-smoothstep(bo.y+.3,bo.y+.5,p.y))*(1.-smoothstep(bo.x*.5+.3,bo.x*.5+.5,abs(p.x)));gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' });

export class Iz {
  constructor(kotAl) {
    this.g = new T.Group(); this.kot = kotAl; this.kip = 'cizgi'; this.L = [];
    const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false }); this.dk = {}; this.levha = new T.Mesh(new T.PlaneGeometry(1, 1), m); this.levha.renderOrder = 9; this.levha.visible = false;
    this.kapi = new T.Mesh(new T.PlaneGeometry(1, 1), kapiM); this.kapi.renderOrder = 7; this.kapi.visible = false; this.kapi.rotation.order = 'YXZ';
  }
  sil() { for (const m of this.L) m.geometry.dispose(); this.L = []; this.g.clear(); this.levha.visible = this.kapi.visible = false; this.D = null; }
  /** Q: basamağa oturtulmuş yol noktaları (asansör noktaları hariç), k: kat; D: dış */
  ekle(Q, k) {
    if (Q.length < 2) return; const dis = k === 'D', y0 = dis ? 0 : this.kot(k), top = Q[Q.length - 1].s - Q[0].s, mrd = Q.some(q => q.tip === 'merdiven');
    const koy = (g, m, kip) => { if (!g) return; const q = new T.Mesh(g, m); q.k = k; q.kip = kip; q.renderOrder = 5; q.frustumCulled = false; q.matrixAutoUpdate = true; this.L.push(q); this.g.add(q); };
    koy(kareler(Q, y0, dis ? .5 : mrd ? .21 : .25, dis ? .56 : mrd ? .23 : .28, dis ? 2.6 : mrd ? .62 : 1.02, Math.min(dis ? 1.2 : .5, top * .3), dis ? .6 : .3, dis ? .07 : .03), okM, 'ok');
    koy(kareler(Q, y0, dis ? .3 : .125, dis ? .3 : .125, dis ? 1.5 : .58, Math.min(.35, top * .3), .1, dis ? .07 : .03), noktaM, 'nokta'); koy(cizgi(Q, y0, dis ? .1 : .035), cizgiM, 'cizgi');
  }
  /** Hangi iz, hangi katlarda: gor(k) → görünür mü */
  goster(kip, gor, yuk) { this.kip = kip; for (const m of this.L) { m.visible = m.kip === kip && gor(m.k); m.position.y = m.k === 'D' ? 0 : yuk(m.k); } }
  donusler(D) { this.D = D; }
  /** Her kare: kişi s'de, kamera kam. */
  adim(dt, { s, b = 1e9, kam, goz, dis, gece, h }) {
    U.z.value = (U.z.value + dt) % 1000; U.g.value = s; U.b.value = b; U.gc.value = gece ? 1 : 0; U.uz.value = this.kip === 'nokta' ? (dis ? 26 : 11) : dis ? 34 : 12.5; U.px.value = 2 * Math.tan(kam.fov * Math.PI / 360) / h;
    const l = this.levha; let d = null; if (goz && this.D) for (const q of this.D) { const f = q.s - s, uz = q.k === 'D' ? 26 : 7.5; if (f > (q.k === 'D' ? 2.2 : 1) && f < uz) { d = q; break; } }
    const hed = d ? 1 : 0; l.ol = (l.ol || 0) + (hed - (l.ol || 0)) * (1 - Math.exp(-dt * 13)); if (d) { if (l.d !== d) { l.d = d; l.ol = 0; l.material.map = this.dk[d.t] ||= levhaDoku(d.t === 'sol'); l.material.needsUpdate = true; } l.position.set(...d.p); } if (!d || goz === false) l.ol = 0;
    l.visible = l.ol > .02; if (l.visible) { const uz = l.position.distanceTo(kam.position); l.scale.setScalar(l.ol * kis(uz * .13, .26, l.d?.k === 'D' ? 1.9 : .56)); l.quaternion.copy(kam.quaternion); l.position.y += Math.sin(U.z.value * 2.6) * .03; }
    if (this.kapi.visible) { const a = kapiM.uniforms.ac; a.value += ((this.kapi.ac ? 1 : 0) - a.value) * (1 - Math.exp(-dt * 6)); }
  }
  /** Varış kapısı: orta nokta, dönüş, genişlik, yükseklik */
  kapiKoy(p, aci, L, h = 2.12) { const k = this.kapi; kapiM.uniforms.bo.value.set(L, h); kapiM.uniforms.ac.value = 0; k.scale.set(L + 1, h + .5, 1); k.position.set(p[0], p[1] + (h + .5) / 2 + .01, p[2]); k.rotation.set(0, aci, 0); k.visible = true; k.ac = false; }
}
