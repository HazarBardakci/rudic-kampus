// Tek çizici, tek sahne: çevre + bina kabuğu + 9 kat. Gölgeler dokuya pişmiştir; gerçek zamanlı gölge yoktur.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';

export const SURUM = 'a9d90da7';
const v = f => f + '?v=' + SURUM, AT = 2.2 * Math.PI;
const tekrar = async (f, n = 3) => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i >= n) throw e; await new Promise(r => setTimeout(r, 500 * 2 ** i)); } }; // zayıf bağlantıda yeniden dene
const BAYER = 'float bayer(vec2 p){ivec2 q=ivec2(p)&3;int x=q.x^q.y;return (float(((x&1)<<3)|((q.y&1)<<2)|((x&2))|((q.y&2)>>1))+.5)/16.;}';
// Güneş payı haritada pişmiştir ama kabartma onu yine de duyar: aydınlık yerde ışık, normalin güneşe dönüklüğü oranında açılıp kısılır.
const GUNES_KABART = `
#if NUM_DIR_LIGHTS > 0 && defined(USE_NORMALMAP)
{float gl=dot(lightMapTexel.rgb,vec3(.33)),gm=smoothstep(.2,.42,gl);vec3 gL=directionalLights[0].direction;lightMapIrradiance*=mix(1.,clamp(max(dot(normal,gL),0.)/max(dot(nonPerturbedNormal,gL),.16),.15,2.2),gm*.62);}
#endif
`;
// Bilgisayarda tam, telefonda yarım boy ışık haritası
const EK = matchMedia('(pointer: fine)').matches && Math.min(screen.width, screen.height) >= 700 ? '-b' : '';
const KUCUK = !EK, KK = new Set('asfalt asfalt-n kaldirim kaldirim-n karo karo-n cim beton tas tas-n apart apart-orm konut konut-orm ofis ofis-orm zemink zemink-orm isaret sokak gok yaprak zemin mermer'.split(' '));
/** Zayıf telefon: az bellek ya da az çekirdek. Daha düşük çözünürlükle başlar, daha az araç çizer. */
export const ZAYIF = KUCUK && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
export const ara = () => new Promise(r => setTimeout(r, 0)); // uzun işi böler: dokunma ve çizim beklemesin
/** Resmi ana iş parçacığı dışında çözer; olmazsa sıradan resim. */
const resim = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = await r.blob(); if (typeof createImageBitmap === 'function') try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { } const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; };
const tuvalDoku = (w, h, f, renk = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.flipY = false; if (renk) t.colorSpace = T.SRGBColorSpace; return t; };
const UFUK = { gun: new T.Color('#b0b9c8'), gece: new T.Color('#262e3e') };
// AgX + mimari fotoğraf kontrastı: orta tonlar koyulur, renkler geri gelir (yalnız CustomToneMapping'i etkiler)
{ const c = T.ShaderChunk, a = c.tonemapping_pars_fragment, i = a.indexOf('vec3 AgXToneMapping'), g = a.slice(i, a.indexOf('vec3 NeutralToneMapping')).replace('AgXToneMapping', 'CustomToneMapping').replace('color = AgXOutsetMatrix * color;', 'color=pow(max(color,vec3(0.)),vec3(1.42));{float l=dot(color,vec3(.2126,.7152,.0722));color=l+1.3*(color-l);}color = AgXOutsetMatrix * color;');
  c.tonemapping_pars_fragment = a.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, () => g); }
/** Tekrarı kıran leke, yağmur izi, taş derzi: dünya koordinatından okunur, ek çizim istemez. */
const LEKE = {
  zemin: 'vec3 a=texture2D(uLeke,vWp.xz/43.).rgb-.5,b=texture2D(uLeke,vWp.zx/11.3+.37).rgb-.5;diffuseColor.rgb*=1.+.34*a.r+.26*b.b;',
  asfalt: 'vec3 a=texture2D(uLeke,vWp.xz/61.).rgb-.5,b=texture2D(uLeke,vWp.zx/9.7+.21).rgb-.5;float y=smoothstep(.10,.13,a.b+.5*b.r);diffuseColor.rgb*=(1.+.42*a.r+.3*b.b)*mix(1.,.8,y*.6);',
  cim: 'vec3 a=texture2D(uLeke,vWp.xz/37.).rgb-.5,b=texture2D(uLeke,vWp.zx/7.9).rgb-.5;diffuseColor.rgb*=(1.+.5*a.r+.3*b.b)*mix(vec3(1.),vec3(1.12,1.02,.8),clamp(.35+1.6*a.b,0.,1.));',
  tas: `vec3 nw=normalize(cross(dFdx(vWp),dFdy(vWp)));float yan=1.-smoothstep(.4,.7,abs(nw.y));vec2 q=vec2(abs(nw.x)>abs(nw.z)?vWp.z:vWp.x,vWp.y);vec3 a=texture2D(uLeke,vec2(q.x/7.3,q.y/9.1)).rgb-.5,b=texture2D(uLeke,vec2(q.x/2.9,q.y/21.)).rgb-.5;
vec2 h=vec2(1.24,.93),c=q/h;c.x+=.5*mod(floor(c.y),2.)*step(100.,q.x);float f=abs(fract(c.y)-.5)*h.y,w=fwidth(q.y);float d=smoothstep(h.y*.5-.004-w,h.y*.5-.002,f)*min(1.,.006/max(w,1e-4));
diffuseColor.rgb*=1.+.16*a.r+.1*a.b;diffuseColor.rgb*=1.+yan*.05*(fract(sin(floor(c.y)*47.3+floor(q.x/2.6)*17.1)*917.3)-.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.66,.60),yan*.62*smoothstep(.02,.34,b.g+.3*a.g));diffuseColor.rgb*=1.-.42*yan*d;`,
  metal: 'vec3 a=texture2D(uLeke,vWp.xy/9.+vWp.zz/13.).rgb-.5;diffuseColor.rgb*=1.+.22*a.r;'
};
// Komşu cephe boyaları (u/8 basamağı)
const BOYA = '#fbf6ea #efe0c4 #e9cdb0 #dfe3e2 #f3d9bd #d9d3c7 #e6c3a6 #cfd8d6'.split(' ').map(h => new T.Color(h));
export class Sahne {
  constructor(tuval, P, C) {
    this.P = P; this.C = C; this.tuval = tuval; this.gece = false; this.katG = {}; this.ort = {}; this.zaman = { value: 0 }; this.geceU = { value: 0 }; this.sok = { value: null }; this.gokI = { value: new T.Color() }; this.yerI = { value: new T.Color() }; this.gokAyar(false); this.istek = true;
    const r = this.r = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance', stencil: false }); r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1.85; r.shadowMap.enabled = false; r.info.autoReset = false;
    this.sc = new T.Scene(); this.kam = new T.PerspectiveCamera(50, 1, .3, 1100); this.kok = new T.Group(); this.sc.add(this.kok);
    this.gunes = new T.DirectionalLight('#ffe9cd', 3.1); this.gunes.position.set(-.62, .8, .78); this.sc.add(this.gunes);
    this.sis = new T.Fog(UFUK.gun.clone(), 190, 900); this.disG = new T.Group(); this.katKok = new T.Group(); this.kok.add(this.disG, this.katKok);
    this.tl = new T.TextureLoader(); this.gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); this.mat = {}; this.pr = r.capabilities.getMaxAnisotropy(); this.kesit = { value: 0 };
    this.dl = { ar: 0, acik: 0, sol: Object.fromEntries(P.sira.map(k => [k, 1])) }; this.dprMax = Math.min(devicePixelRatio || 1, ZAYIF ? 1.5 : 2); this.dpr = Math.min(this.dprMax, ZAYIF ? 1.25 : KUCUK ? 1.75 : 2); this.kalite = 'oto';
  }
  gokAyar(g) { this.gokI.value.setRGB(...(g ? [.030, .040, .070] : [.66, .76, .92])); this.yerI.value.setRGB(...(g ? [.022, .024, .032] : [.36, .34, .31])); }
  doku(ad, o = {}) {
    if (this.ort[ad]) return this.ort[ad];
    this.ort[ad] = tekrar(() => resim(v(`doku/${KUCUK && KK.has(ad) ? 'k/' : ''}${ad}.webp`))).then(im => { const t = new T.Texture(im); t.flipY = false; if (o.renk !== false) t.colorSpace = T.SRGBColorSpace; if (o.tekrar) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(1 / o.tekrar); } t.anisotropy = o.isik ? 1 : Math.min(this.pr, KUCUK ? 4 : 8); if (o.isik) { t.channel = 1; t.generateMipmaps = false; t.minFilter = T.LinearFilter; } t.onUpdate = () => { t.onUpdate = null; im.close?.(); }; /* ekran kartına geçen resim bellekten atılır */ t.needsUpdate = true; return t; }); this.ort[ad].catch(() => delete this.ort[ad]); return this.ort[ad];
  }
  /** Işık haritalı malzeme: güneş ve çevrenin yayınık payı haritada; yalnız yansıma canlı hesaplanır. */
  pismis(m) {
    const lk = LEKE[m.userData.leke]; m.onBeforeCompile = s => {
      if (lk) this.lekele(s, lk);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)/, '#if 0').replace('getAmbientLightIrradiance( ambientLightColor )', 'vec3( 0.0 )'))
        .replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= [^;]+;/g, '').replace('irradiance += lightMapIrradiance;', GUNES_KABART + 'irradiance += lightMapIrradiance;') + '\n#if defined(USE_LIGHTMAP) && defined(STANDARD)\nradiance*=clamp(dot(texture2D(lightMap,vLightMapUv).rgb,vec3(.33))*2.1,.08,1.);\n#endif\n');
    }; m.customProgramCacheKey = () => 'pismis' + m.type + (m.userData.leke || ''); return m;
  }
  lekele(s, lk) {
    s.uniforms.uLeke = this.leke; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <fog_vertex>', '#include <fog_vertex>\n{vec4 w0=vec4(position,1.);\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;\n#endif\nvWp=(modelMatrix*w0).xyz;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform sampler2D uLeke;').replace('#include <map_fragment>', '#include <map_fragment>\n{' + lk + '}');
  }
  /** Komşu cephe: yansıma yok. Balkon/söve gölgesi güneşle birlikte gelir, boya rengi u'dan okunur, camlar durgun gök tonundadır. */
  cepheM(ad, d) {
    const m = this.mat_({ map: d[0], emissive: '#fff', emissiveMap: d[2], emissiveIntensity: 0 }); m.onBeforeCompile = s => {
      s.uniforms.uBoya = { value: BOYA }; s.uniforms.uOrm = { value: d[1] }; this.lekele(s, `vec4 om=texture2D(uOrm,vMapUv);cpG=om.r;vec3 a=texture2D(uLeke,vec2((vWp.x+vWp.z)/17.,vWp.y/19.)).rgb-.5,b=texture2D(uLeke,vec2((vWp.x-vWp.z)/6.1,vWp.y/33.)).rgb-.5;int k=int(vMapUv.x/8.+.001);diffuseColor.rgb=mix(diffuseColor.rgb*${ad === 'ofis' ? 'vec3(1.15)' : 'uBoya[k&7]*1.16'}*(1.+.18*a.r)*mix(vec3(1.),vec3(.76,.72,.66),.7*smoothstep(.03,.4,b.g)),diffuseColor.rgb*.8+vec3(.050,.066,.082),om.b);`); this.gokIsigi(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBoya[8];uniform sampler2D uOrm;float cpG=1.;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=min(1.,cpG*1.12);');
    }; m.customProgramCacheKey = () => 'cephe' + (ad === 'ofis'); return m;
  }
  std(o) { return new T.MeshStandardMaterial(o); }
  /** Yansımasız, hafif malzeme: çevre haritası ve parlaklık hesabı yok. */
  mat_(o) { return new T.MeshLambertMaterial(o); }
  /** Işık haritası olmayan yansımasız yüzeye göğün ve yerin dolaylı ışığı */
  gokIsigi(s) { s.uniforms.uGokI = this.gokI; s.uniforms.uYerI = this.yerI; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uGokI,uYerI;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(uYerI,uGokI,inverseTransformDirection(normal,viewMatrix).y*.5+.5);'); }
  async malzemeler() {
    const d = (a, t) => this.doku(a, { tekrar: t }), n = (a, t) => this.doku(a, { tekrar: t, renk: false }), M = this.mat, s = o => this.std(o), g = o => this.mat_(o), gI = o => { const m = g(o); m.onBeforeCompile = s => this.gokIsigi(s); m.customProgramCacheKey = () => 'gokI'; return m; }, nv = q => new T.Vector2(q, q);
    const [isaret, yaprak, ...cp] = await Promise.all([this.doku('isaret'), this.doku('yaprak'), ...['apart', 'konut', 'ofis', 'zemink'].map(a => Promise.all([d(a, 1), n(a + '-orm', 1), d(a + '-gece', 1)]))]); isaret.anisotropy = this.pr;
    const [as, asn, ka, kan, kr, krn, ci, be, ca, can, ta, tan, ki, kb, kbn, lek, kl, kln] = await Promise.all([d('asfalt', 4), n('asfalt-n', 4), d('kaldirim', 2.4), n('kaldirim-n', 2.4), d('karo', 3.2), n('karo-n', 3.2), d('cim', 3), d('beton', 4), d('cati', 2.4), n('cati-n', 2.4), d('tas', 3), n('tas-n', 3), d('kiremit', 3), d('kabuk', 1.2), n('kabuk-n', 1.2), n('leke', 1), d('kilit', 2), n('kilit-n', 2)]);
    this.leke = { value: lek }; M.yasfalt = g({ color: '#b4b0aa', map: as, normalMap: asn, normalScale: nv(.8), userData: { leke: 'asfalt' } }); M.kaldirim = g({ color: '#dcdad6', map: ka, normalMap: kan, normalScale: nv(1), userData: { leke: 'zemin' } }); M.parke = g({ color: '#e6e1da', map: kl, normalMap: kln, normalScale: nv(1.1), userData: { leke: 'zemin' } }); M.karo = g({ map: kr, normalMap: krn, normalScale: nv(1), userData: { leke: 'zemin' } });
    M.cim = g({ color: '#c4c9bb', map: ci, userData: { leke: 'cim' } }); M.ybeton = g({ map: be, userData: { leke: 'zemin' } }); M.sehir = g({ color: '#c9c4ba', map: be, userData: { leke: 'zemin' } });
    M.ctas = s({ color: '#dad7d4', map: ta, normalMap: tan, normalScale: nv(.55), roughness: .66, envMapIntensity: .4, userData: { leke: 'tas' } }); M.cati = s({ map: ca, normalMap: can, roughness: .7, envMapIntensity: .6, userData: { leke: 'metal' } }); M.metal = s({ color: '#5d6a6b', metalness: .35, roughness: .45, envMapIntensity: .8, userData: { leke: 'metal' } });
    M.zemin = s({ roughness: .3, envMapIntensity: .5 }); M.ahsap = s({ roughness: .45, envMapIntensity: .5 }); M.duvar = s({ color: '#f4f2ee', roughness: .85, envMapIntensity: .2 }); M.tavan = s({ color: '#fbfaf7', emissive: '#f4efe6', emissiveIntensity: .16, roughness: .95, envMapIntensity: 0 }); M.merdiven = s({ roughness: .4, envMapIntensity: .5 }); M.vurgu = s({ color: '#8c1d18', roughness: .6 });
    for (const k of ['yasfalt', 'kaldirim', 'karo', 'parke', 'cim', 'ybeton', 'sehir', 'ctas', 'cati', 'metal', 'zemin', 'ahsap', 'duvar', 'tavan', 'merdiven', 'vurgu']) M[k].isikli = true;
    M.kesit = new T.MeshBasicMaterial({ color: '#1d3557', toneMapped: false }); M.kesitYan = new T.MeshBasicMaterial({ color: '#cdc5ba' }); M.isik = new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.8, 1.62) }); M.isikDis = new T.MeshBasicMaterial({ color: '#d8d6cf' });
    const led = (h) => (x, w, y) => { x.fillStyle = h ? '#000' : '#0a0607'; x.fillRect(0, 0, w, y); if (h) { const g = x.createRadialGradient(w / 2, y * .42, 4, w / 2, y * .42, w * .5); g.addColorStop(0, 'rgba(255,38,20,.62)'); g.addColorStop(.35, 'rgba(255,30,16,.24)'); g.addColorStop(1, 'rgba(255,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, w, y); return; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 104px "Arial Narrow",Arial,Helvetica,sans-serif'; x.strokeStyle = '#ff2a18'; x.lineWidth = 5; x.shadowColor = '#ff2a18'; x.shadowBlur = 16; x.beginPath(); x.roundRect?.(12, 12, w - 24, y - 24, 22); x.stroke(); for (const b of [34, 14, 0]) { x.shadowBlur = b; x.fillStyle = b ? '#ff3a22' : '#ffe3da'; x.fillText('ON AIR', w / 2, y / 2 + 5, w - 70); } };
    M.onair = new T.MeshBasicMaterial({ map: tuvalDoku(512, 160, led(0)), color: new T.Color(1.7, 1.7, 1.7) }); M.onairH = new T.MeshBasicMaterial({ map: tuvalDoku(128, 64, led(1)), transparent: true, blending: T.AdditiveBlending, depthWrite: false }); M.onair.map.anisotropy = this.pr;
    const P = this.P; M.katno = new T.MeshBasicMaterial({ map: tuvalDoku(768, 1872, (x, w, h) => { const e = h / 9; P.sira.forEach((k, i) => { const u = P.sira[i + 1], y = i * e; x.fillStyle = '#0c2748'; x.fillRect(0, y, w, e); x.fillStyle = '#c8281e'; x.fillRect(0, y, 16, e); if (!u) return; x.fillStyle = '#fff'; x.textBaseline = 'middle'; const f = q => q === 'Z' ? 'Zemin' : q === 'C' ? 'Çatı' : q === 'A' ? 'Asma kat' : P.kat[q].kisa.replace('-', '−') + '. kat'; x.font = '800 92px Manrope,Arial,sans-serif'; x.fillText(f(u).replace('−1. kat', '1. Bodrum'), 150, y + 72, w - 190); x.globalAlpha = .72; x.font = '700 54px Manrope,Arial,sans-serif'; x.fillText(k === 'B2' ? '2. Bodrum' : k === 'B1' ? '1. Bodrum' : f(k), 150, y + 154, w - 190); const ok = (a, b, r, s) => { x.beginPath(); x.moveTo(a, b - r * s); x.lineTo(a + r * .86, b + r * .1 * s); x.lineTo(a + r * .32, b + r * .1 * s); x.lineTo(a + r * .32, b + r * s); x.lineTo(a - r * .32, b + r * s); x.lineTo(a - r * .32, b + r * .1 * s); x.lineTo(a - r * .86, b + r * .1 * s); x.closePath(); x.fill(); }; ok(88, y + 154, 24, -1); x.globalAlpha = 1; ok(88, y + 70, 36, 1); }); }) }); M.katno.map.anisotropy = this.pr;
    M.isaret = s({ map: isaret, roughness: .55, envMapIntensity: .5, emissive: '#fff', emissiveMap: isaret, emissiveIntensity: 0 }); M.pano = s({ map: isaret, roughness: .16, envMapIntensity: 0, emissive: '#fff', emissiveMap: isaret, emissiveIntensity: .06 }); M.pano.onBeforeCompile = q => { this.sokakla(q); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 V=normalize(vW-cameraPosition);vec2 w=texture2D(uLeke,vec2(vW.x+vW.z,vW.y)/5.3).rb-.5;vec3 nd=normalize(vNw+vec3(w.x*.014,w.y*.012,0.));float R=.055+.945*pow(1.-clamp(-dot(V,nd),0.,1.),5.);totalEmissiveRadiance+=sokak(vW,reflect(V,nd))*R;}'); }; M.pano.customProgramCacheKey = () => 'pano'; M.buzlu = s({ color: '#fff', transparent: true, opacity: .74, roughness: .7, depthWrite: false });
    ['apart', 'konut', 'ofis', 'zemink'].forEach((a, i) => M[a] = this.cepheM(a, cp[i])); M.kiremit = gI({ map: ki }); M.dam = gI({ map: be }); M.kabukT = s({ map: kb, normalMap: kbn, roughness: .95, envMapIntensity: .3 });
    M.yaprakT = s({ map: yaprak, alphaTest: .4, side: T.DoubleSide, roughness: 1, vertexColors: true, envMapIntensity: .8 }); M.yaprakT.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <lights_physical_fragment>', T.ShaderChunk.lights_physical_fragment + '\nmaterial.specularColor=vec3(0.);material.specularColorBlended=vec3(0.);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.15,.45)*directionalLights[0].color*.10*(1.-max(dot(normal,directionalLights[0].direction),0.));'); }; M.yaprakT.customProgramCacheKey = () => 'yaprak';
    M.cam = this.vitrin(); M.camKesit = new T.MeshBasicMaterial({ color: '#2c5274', transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide });
    M.camdis = this.camCephe(); this.temel = M;
  }
  /** Giydirme cephe camı: gerçek sokağı yansıtır (konuma göre düzeltilmiş küre), arkasında ışın izlenen odalar vardır: tavan armatürü, duvar, masa, stor. Ek geometri yok. */
  camCephe() {
    const m = this.std({ color: '#05080c', metalness: 0, roughness: .09, envMapIntensity: 0 }); m.onBeforeCompile = s => {
      this.sokakla(s, 'varying vec2 vM;'); s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvM=vec2(uv.x,1.0-uv.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{vec3 V=normalize(vW-cameraPosition),n=normalize(vec3(vNw.x,0.,vNw.z)),t=vec3(n.z,0.,-n.x);vec3 d=vec3(dot(V,t),V.y,max(-dot(V,n),.02));
vec2 w=texture2D(uLeke,vM/5.3).rb-.5;vec3 nd=normalize(vNw+t*w.x*.016+vec3(0.,w.y*.012,0.));
float kt=floor(vM.y/3.5),y=vM.y-kt*3.5,ox=floor(vM.x/5.6),x=vM.x-ox*5.6,h1=hs(vec2(ox,kt+3.)),acik=mix(.5+.5*step(.35,h1),step(.42,h1),uGece),der=5.2+2.*hs(vec2(kt,ox));
float tx=(d.x>0.?5.6-x:-x)/(abs(d.x)<1e-4?1e-4:d.x),ty=(d.y>0.?3.05-y:.05-y)/(abs(d.y)<1e-4?1e-4:d.y),tz=der/d.z,tt=min(tx,min(max(ty,0.),tz));vec3 q=vec3(x,y,0.)+d*tt;
vec3 is=mix(vec3(.62,.66,.70),vec3(1.,.80,.55),uGece);float gun=exp(-q.z*.42)*(1.-uGece);vec3 c;
if(tt==ty&&d.y>0.){vec2 f=abs(fract(q.xz/vec2(1.87,2.3))-.5);float a=smoothstep(.36,.34,f.x)*smoothstep(.10,.08,f.y);c=vec3(.5,.52,.54)*(.10+.34*gun+.24*acik)+vec3(1.,.86,.66)*a*acik*mix(1.5,2.3,uGece);}
else if(tt==ty){c=vec3(.33,.27,.21)*(.08+.8*gun+.28*acik);}
else{vec3 dv=tt==tz?vec3(.60,.60,.58):vec3(.52,.53,.54);float kp=step(abs(q.x-2.8),.5)*step(q.y,2.1)*step(tz,tt+1e-4);dv=mix(dv,vec3(.12,.16,.24),max(kp,.75*step(tz,tt+1e-4)*step(.6,h1)*step(abs(q.y-1.5),.55)*step(abs(q.x-1.3),.9)));c=dv*(.07+.5*gun+.42*acik*smoothstep(-.6,3.2,q.y));}
float s2=2.1/d.z;if(s2<tt){vec3 e=vec3(x,y,0.)+d*s2;float g=hs(vec2(floor(e.x/1.4),ox+kt*7.)),u=abs(fract(e.x/1.4)-.5);float ms=step(e.y,.76)*step(.06,.5-u)*step(.70,e.y)+step(u,.2)*step(.82,e.y)*step(e.y,1.16)*step(.3,g)+step(abs(u-.42),.02)*step(e.y,.74);if(ms>.5)c=vec3(.10,.10,.11)*(.3+gun+.5*acik);}
c*=is*1.25;float st=hs(vec2(floor(vM.x/1.4),kt)),sy=3.02-(.35+1.5*hs(vec2(floor(vM.x/1.4)+9.,kt)));if(st>.66&&y>sy)c=vec3(.42,.42,.40)*(mix(.34,.34*acik,uGece)+.03*step(.5,fract(y*9.)));
float cs=clamp(-dot(V,nd),0.,1.),R=.13+.87*pow(1.-cs,5.);vec3 yz=sokak(vW,reflect(V,nd));
totalEmissiveRadiance+=c*mix(vec3(.17,.255,.36),vec3(.62,.66,.66),uGece)*(1.-R)+yz*R*mix(vec3(.80,.94,1.10),vec3(1.),R);}`); };
    m.customProgramCacheKey = () => 'camCephe'; return m;
  }
  /** Sokak yansıması okuyan gölgelendirici parçaları. vNw: dünya normali, vW: dünya konumu. */
  sokakla(s, ek = '') {
    s.uniforms.uGece = this.geceU; s.uniforms.uSok = this.sok; s.uniforms.uLeke = this.leke;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ek + 'varying vec3 vW;varying vec3 vNw;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.0)).xyz;vNw=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
${ek}varying vec3 vW;varying vec3 vNw;uniform float uGece;uniform sampler2D uSok,uLeke;float hs(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*43758.5);}
vec3 sokak(vec3 p,vec3 r){vec3 o=p-vec3(0.,8.,2.);float b=dot(o,r),k=dot(o,o)-2304.;vec3 d=normalize(o+r*(sqrt(max(b*b-k,0.))-b));vec2 u=vec2(atan(d.z,d.x)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.1415927);
return textureLod(uSok,u,clamp(log2(length(fwidth(d))*326.),0.,6.)).rgb*mix(vec3(1.3),vec3(.05,.065,.12),uGece);}`);
  }
  /** Zemin kat vitrinleri: saydam cam, yansıma açıya göre güçlenir. */
  vitrin() {
    const m = new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, side: T.DoubleSide }); m.onBeforeCompile = s => { this.sokakla(s);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{vec3 V=normalize(vW-cameraPosition),n=normalize(vNw);if(dot(V,n)>0.)n=-n;vec2 w=texture2D(uLeke,vec2(vW.x+vW.z,vW.y)/4.7).rb-.5;n=normalize(n+vec3(w.x,w.y,w.x)*.012);float R=.085+.915*pow(1.-clamp(-dot(V,n),0.,1.),5.);vec3 y=sokak(vW,reflect(V,n));float a=R+(1.-R)*.10;outgoingLight=(y*R+vec3(.02,.03,.035)*(1.-R)*.1)/a;diffuseColor.a=a;}\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'vitrin'; return m;
  }
  cevreHaritasi() {
    return Promise.all([this.doku('sokak'), this.doku('gok')]).then(([y, g]) => {
      const s = new T.Scene(), geo = new T.SphereGeometry(10, 48, 32); geo.scale(1, 1, 1); const mt = new T.MeshBasicMaterial({ map: y, side: T.BackSide, toneMapped: false });
      // eşleme: u = atan2(z,x)/2π+.5 , v = üst→0
      const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, geo.attributes.uv.getX(i), 1 - geo.attributes.uv.getY(i));
      const f = sf => { sf.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYon;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYon=position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYon;').replace('#include <map_fragment>', 'vec3 yn=normalize(vYon);vec2 uvG=vec2(atan(yn.z,yn.x)/6.2831853+.5,acos(yn.y)/' + (sf.yarim ? '1.5953' : '3.1415927') + ');diffuseColor*=textureGrad(map,uvG,vec2(.0005,0.),vec2(0.,.0005));'); }; sf.customProgramCacheKey = () => 'gok' + !!sf.yarim; return sf; };
      f(mt); s.add(new T.Mesh(geo, mt)); this._ort = { gun: () => { mt.color.set('#fff'); return [s, 0]; }, gece: () => { mt.color.set('#626b7e'); return [s, .02]; }, ic: () => { const o = new T.Scene(), kb = new T.Mesh(new T.BoxGeometry(8, 4, 8), [0, 1, 2, 3, 4, 5].map(i => new T.MeshBasicMaterial({ color: i === 2 ? new T.Color(1.55, 1.52, 1.45) : i === 3 ? '#a8a39b' : '#c9c7c2', side: T.BackSide }))); o.add(kb); for (let i = -1; i <= 1; i++) { const l = new T.Mesh(new T.PlaneGeometry(1, 6), new T.MeshBasicMaterial({ color: new T.Color(4, 3.9, 3.6), side: T.DoubleSide })); l.rotation.x = Math.PI / 2; l.position.set(i * 2.3, 1.95, 0); o.add(l); } return [o, .03]; } };
      this.sok.value = y; const gm = new T.MeshBasicMaterial({ map: g, side: T.BackSide, fog: false, depthWrite: false }); gm.yarim = true; f(gm); this.gok = new T.Mesh(new T.SphereGeometry(900, 40, 20), gm); this.gok.renderOrder = -10; this.gok.frustumCulled = false; this.sc.add(this.gok); this.sc.environment = this.envGun = this.ortam('gun');
    });
  }
  ortam(k) { const c = this._oc ||= {}; if (c[k]) return c[k]; const pm = new T.PMREMGenerator(this.r), [sc, b] = this._ort[k](); c[k] = pm.fromScene(sc, b, .1, 40).texture; pm.dispose(); return c[k]; }
  /** GLB düğümünü ortak malzemelere bağlar. lm: ışık haritası dokusu. */
  bagla(g, lm, ek = {}) {
    const L = {}; g.traverse(o => {
      if (!o.isMesh) return; const ad = o.material.name; let m = ek[ad] || this.temel[ad];
      if (!m) { console.warn('malzeme yok', ad); m = this.temel.duvar; }
      if (m.isikli && lm) { m = L[ad] || (L[ad] = this.pismis(m.clone())); m.lightMap = lm; m.lightMapIntensity = AT; m.taban = ad; }
      o.material = m; o.matrixAutoUpdate = false; o.updateMatrix();
    }); return Object.values(L);
  }
  yukleGlb(ad) { return tekrar(() => this.gl.loadAsync(v(`model/${ad}.glb`))); }
  /** Açılış: yalnız dışarısı. İçerisi görünüm açıldıktan sonra arkada hazırlanır (icHazirla). */
  async baslat(ilerle) {
    let n = 0; const N = 8, a = p => p.then(x => (ilerle(++n / N), x)); this.paletKur();
    const [, , de, bi, ce, l1, l2] = await Promise.all([a(this.malzemeler()), a(this.cevreHaritasi()), a(this.yukleGlb('dis-esya')), a(this.yukleGlb('bina')), a(this.yukleGlb('cevre')), a(this.doku('isik-bina' + EK, { isik: 1 })), a(this.doku('isik-cevre' + EK, { isik: 1 }))]); const M = this.temel;
    M.esya = this.std({ map: this.pal, roughnessMap: this.orm, metalnessMap: this.orm, metalness: 1, roughness: 1, vertexColors: true, envMapIntensity: .9 }); this.boyaYama(M.esya); M.esyaD = M.esya.clone(); M.esyaD.vertexColors = false; M.esyaBina = M.esyaD.clone();
    M.esyaIc = this.pismisSiz(M.esya.clone()); M.esyaIc.envMapIntensity = .82; M.esyaIc.emissiveMap = null; this.solYama(M.esyaIc, null); M.esyaYapi = this.pismisSiz(M.esyaD.clone()); M.esyaYapi.envMapIntensity = .8;
    for (const m of [M.esya, M.esyaD, M.esyaBina]) { m.emissive.set('#fff'); m.emissiveMap = this.pal; m.emissiveIntensity = 0; }
    M.isikBina = M.isikDis.clone(); M.isikBina.color = M.isikDis.color; this.lmBina = this.bagla(bi.scene, l1, { esya: M.esyaBina, isik: M.isikBina }); this.lmCevre = this.bagla(ce.scene, l2, { esya: M.esyaD, isik: M.isikDis }); this.bina = bi.scene; this.cevre = ce.scene; this.kok.add(this.bina); this.disG.add(this.cevre);
    this.dproto = this.protolar(de.scene, false); this.disYerlesim(); this.trafikKur(); this.ufukKur(); this.gorunum({ dis: true });
    for (const q of Object.values(this.ort)) { const t = await q; if (t.image?.width >= 1024) { this.r.initTexture(t); await ara(); } } await this.r.compileAsync(this.sc, this.kam); ilerle(1); this.r.render(this.sc, this.kam);
  }
  /** İç mekân ortak hazırlığı: eşya prototipleri, iç malzemeler, katlara ayrılan cephe. Bir kez çalışır, parça parça ilerler. */
  icHazirla() {
    return this.icP ||= (async () => {
      const [es, ze, me, pa] = await Promise.all([this.yukleGlb('esya'), this.doku('zemin', { tekrar: 2.4 }), this.doku('mermer', { tekrar: 2 }), this.doku('parke', { tekrar: 1.6 })]), M = this.temel; M.zemin.map = ze; M.merdiven.map = me; M.ahsap.map = pa; await ara();
      this.envIc = M.esyaIc.envMap = M.esyaYapi.envMap = this.ortam('ic'); await ara(); this.proto = this.protolar(es.scene, true); this.esyaKur(); await ara(); await this.dilimKur(); await ara();
      this.dilimModu(true); const p = this.r.compileAsync(this.bina, this.kam, this.sc); this.dilimModu(false); await p;
    })();
  }
  /** Araç rengi yalnız 'beyaz' palet hücresini boyar: plaka, far, jant, cam kendi renginde kalır. */
  boyaYama(m) { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', T.ShaderChunk.color_vertex.replace(/vColor\.(rgb|xyz) \*= instanceColor\.(rgb|xyz);/, 'if(uv.x<.125&&(uv.y<.125||uv.y>.875))vColor.rgb*=instanceColor.rgb;')); }; m.customProgramCacheKey = () => 'boya'; return m; }
  pismisSiz(m) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)/, '#if 0')); }; m.customProgramCacheKey = () => 'gunessiz'; return m; }
  paletKur() {
    const P = this.P.palet, n = 8, a = new Uint8Array(256), b = new Uint8Array(256); P.forEach(([h, r, m], i) => { const c = parseInt(h, 16); a.set([c >> 16, c >> 8 & 255, c & 255, 255], i * 4); b.set([255, r * 255, m * 255, 255], i * 4); });
    const t = (d, s) => { const q = new T.DataTexture(d, n, n); if (s) q.colorSpace = T.SRGBColorSpace; q.needsUpdate = true; return q; }; this.pal = t(a, 1); this.orm = t(b, 0);
  }
  protolar(sc, ic) { const o = {}; for (const c of sc.children) { const L = []; c.updateMatrixWorld(true); c.traverse(m => { if (m.isMesh) { const a = m.material.name; L.push([m.geometry, a === 'esya' ? (ic ? this.temel.esyaIc : this.temel.esya) : a === 'isik' ? this.temel.isikDis : this.temel[a]]); } }); o[c.userData.name || c.name] = L; } return o; }
  // ───── katlar ─────
  kat(k) {
    if (this.katG[k]) return this.katG[k].hazir; const K = this.katG[k] = { g: new T.Group(), dy: 0 }; this.katKok.add(K.g); K.g.position.y = this.P.kat[k].kot;
    return K.hazir = Promise.all([this.yukleGlb('kat-' + k), this.doku('isik-' + k, { isik: 1 }), this.icHazirla()]).then(async ([g, l]) => { K.sol = { value: 1 }; const mk = {}; for (const a of ['kesit', 'kesitYan', 'isik']) mk[a] = this.temel[a].clone(); mk.esya = this.temel.esyaYapi.clone(); mk.esya.onBeforeCompile = this.temel.esyaYapi.onBeforeCompile; mk.esya.customProgramCacheKey = this.temel.esyaYapi.customProgramCacheKey; const lm = this.bagla(g.scene, l, mk); lm.forEach(m => m.lightMapIntensity = AT * 1.02); K.camKesit = this.temel.camKesit.clone(); K.mat = [...lm, ...Object.values(mk), K.camKesit]; K.tb = { value: 0 }; K.mat.forEach(m => this.solYama(m, K.sol, K.tb)); K.g.add(g.scene, K.kapak = this.kapakKur(k)); K.kes = []; g.scene.traverse(o => { if (o.isMesh && (o.material === mk.kesit || o.material === mk.kesitYan)) K.kes.push(o); }); for (const c of [...g.scene.children]) K[c.name.split('_')[1]] = c; this.r.initTexture(l); await this.r.compileAsync(K.g, this.kam, this.sc); K.tamam = true; this.durumUygula(); return K; });
  }
  /** Tek kat görünümünde döşemedeki açıklıkları kapatır: asansör kuyusu, merdiven kuyusu; çatı katında teras ile korniş arası. Yürüyüşte göz hizasında çizilmez. */
  kapakKur(k) {
    const G = new T.Group(), M = this._kapM ||= (() => { const m = (w, h, c) => new T.MeshBasicMaterial({ map: tuvalDoku(w, h, c), toneMapped: false }); return {
      as: m(128, 128, (x, w) => { x.fillStyle = '#c3c7cc'; x.fillRect(0, 0, w, w); x.strokeStyle = '#8f98a3'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, w - 10); x.fillStyle = '#0c2748'; for (const [y, s] of [[56, -1], [72, 1]]) { x.beginPath(); x.moveTo(42, y); x.lineTo(86, y); x.lineTo(64, y + s * 26); x.closePath(); x.fill(); } }),
      md: m(64, 64, (x, w) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#8d9299'); g.addColorStop(1, '#b4b8bd'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), ct: new T.MeshBasicMaterial({ color: '#bfc4c9', toneMapped: false }) }; })();
    const koy = (x0, z0, x1, z1, y, m) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const q = new T.Mesh(g, m); q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); G.add(q); return q; };
    if (k !== 'C') koy(-.99, -3.45, .78, -1.6, -.05, M.as); if (k !== 'B2') G.md = koy(-5.62, -4.05, -2.34, -1.14, -.07, M.md);
    if (k === 'C') { const g = new T.ShapeGeometry(new T.Shape(this.P.kat['5'].dis.map(p => new T.Vector2(p[0] * .985, -p[1] * .985)))); g.rotateX(-Math.PI / 2); const q = new T.Mesh(g, M.ct); q.position.y = -.12; G.add(q); }
    return G;
  }
  /** Merdiven yüzeyinin kotu (kat ayrık olsa da gerçek kotla). */
  basamakY(ks, p) {
    const r = this._bs ||= new T.Raycaster(); let en = null; r.far = 1.5;
    for (const k of ks) { const K = this.katG[k]; if (!K?.g) continue; const dy = K.g.position.y - this.P.kat[k].kot, L = K.basamak ||= (() => { const o = []; K.g.updateMatrixWorld(true); K.g.traverse(m => m.isMesh && /merdiven|zemin/.test(m.material.taban || m.material.name) && o.push(m)); return o; })(); if (!L.length) { K.basamak = null; continue; } r.ray.origin.set(p[0], p[1] + .62 + dy, p[2]); r.ray.direction.set(0, -1, 0); const h = r.intersectObjects(L, false)[0]; if (h && (en === null || h.point.y - dy > en)) en = h.point.y - dy; }
    return en;
  }
  esyaKur() {
    const D = this.donat = {}; for (const k of this.P.sira) this.P.kat[k].esya.forEach(e => { const ad = ({ 'halı': 'hali' }[e[0]] || e[0]) + e.slice(4).map(q => '_' + q).join(''); (D[ad] ||= []).push({ k, x: e[1], z: e[2], r: e[3] * Math.PI / 180 }); });
    this.donatG = new T.Group(); this.katKok.add(this.donatG); this.donatM = [];
    for (const [ad, L] of Object.entries(D)) { const p = this.proto[ad]; if (!p) { console.warn('eşya yok', ad); continue; } for (const [g, m] of p) { const i = new T.InstancedMesh(g, m, L.length); i.frustumCulled = false; i.liste = L; if (!g.attributes.aSol) g.setAttribute('aSol', new T.InstancedBufferAttribute(new Float32Array(L.length).fill(1), 1)); i.instanceMatrix.setUsage(T.DynamicDrawUsage); this.donatG.add(i); this.donatM.push(i); } }
  }
  esyaDuzenle() {
    if (!this.donatM) return; const m = new T.Matrix4(); for (const i of this.donatM) { let n = 0; const S = i.geometry.attributes.aSol; for (const q of i.liste) { const K = this.katG[q.k]; if (!K || !K.esya) continue; m.makeRotationY(q.r).setPosition(q.x, K.g.position.y, q.z); S.array[n] = K.sol.value; i.setMatrixAt(n++, m); } i.count = n; i.visible = n > 0; i.instanceMatrix.needsUpdate = true; S.needsUpdate = true; }
  }
  /** g: {dis, kabuk, cevre, katlar:{k:'tam'|'kesit'}, ayir} */
  gorunum(g) { this.durum = g; this.durumUygula(); }
  durumUygula() {
    const g = this.durum; if (!g) return; const dis = !!g.dis; this.dilimModu(!!g.dilim); this.disG.visible = dis; this.cevre && (this.cevre.visible = dis); if (this.bina) this.bina.visible = dis && g.kabuk !== false || !!g.dilim; if (this.yerG) this.yerG.visible = this.prjG.visible = dis; if (this.traf) this.traf.g.visible = dis; if (this.gok) this.gok.visible = dis; this.sc.fog = this.sis; this.disAcik = dis; if (!dis) { this.sis.near = 1e5; this.sis.far = 2e5; } /* sis hep bağlı kalır: iki ayrı gölgelendirici derlenmez */ this.sc.background = dis ? this.sis.color : null; this.r.setClearColor(0, 0);
    if (g.dilim) return this.dilim(this.dl.ar, this.dl.acik, this.dl.sol); if (this.kaide) this.kaide.visible = false; const L = g.katlar || { Z: 'tam', A: 'tam' };
    this.P.sira.forEach((k, i) => { const K = this.katG[k]; if (!K) return; const d = L[k]; K.g.visible = !!d; K.esya = !!d && K.tamam && (!g.esyali || g.esyali.includes(k)); const tam = d === 'tam'; for (const a of ['ust', 'tavan', 'camust']) if (K[a]) K[a].visible = tam; if (K.kapak) { K.kapak.visible = !tam; if (K.kapak.md) K.kapak.md.visible = !g.merdiven; } if (K.kes) for (const o of K.kes) o.visible = !tam; for (const a of ['camalt', 'camust']) K[a]?.traverse(o => { if (o.isMesh) o.material = tam ? this.temel.cam : K.camKesit; }); if (K.sol) K.sol.value = 1; K.g.position.y = this.P.kat[k].kot + (g.ayir || 0) * (i - 2); K.g.updateMatrixWorld(true); });
    this.esyaDuzenle(); this.istek = true;
  }
  // ───── katlara dilimlenen cephe ─────
  /** Her köşeye ait olduğu kat yazılır (üçgenler Blender'da kat kotlarından bölünmüştür); ayırma ve kesit tek çizimde, köşe gölgelendiricide yapılır. */
  async dilimKur() {
    const kot = this.P.sira.map(k => this.P.kat[k].kot), n = kot.length, U = this.dU = { uSn: { value: 9 }, uAr: { value: 0 }, uAc: { value: 0 }, uKot: { value: kot }, uUst: { value: kot.map((y, i) => i < n - 1 ? kot[i + 1] - y : 60) }, uSl: { value: new Array(n).fill(1) } }, dMat = new Set(), v = new T.Vector3(), Lm = [];
    this.bina.updateMatrixWorld(true); this.bina.traverse(o => o.isMesh && Lm.push(o)); for (const o of Lm) {
      await ara(); dMat.add(o.material); const g = o.geometry, ix = g.index.array, N = g.attributes.position.count, y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).y;
      const K = new Uint8Array(N).fill(255), ek = [], ekK = [], es = new Map(), yx = new Uint32Array(ix.length);
      for (let t = 0; t < ix.length; t += 3) { const m = (y[ix[t]] + y[ix[t + 1]] + y[ix[t + 2]]) / 3; let k = 2; while (k < n - 1 && m > kot[k + 1]) k++; for (let j = 0; j < 3; j++) { const a = ix[t + j]; if (K[a] === 255) K[a] = k; if (K[a] === k) yx[t + j] = a; else { const h = a * 16 + k; let b = es.get(h); if (b === undefined) { b = N + ek.length; ek.push(a); ekK.push(k); es.set(h, b); } yx[t + j] = b; } } }
      const G = new T.BufferGeometry(); for (const [ad, A] of Object.entries(g.attributes)) { const s = A.itemSize, ic = A.isInterleavedBufferAttribute, H = ic ? A.data.array : A.array, ad_ = ic ? A.data.stride : s, bs = ic ? A.offset : 0, M = N + ek.length, D = new H.constructor(M * s); for (let i = 0; i < M; i++) { const a = (i < N ? i : ek[i - N]) * ad_ + bs, b = i * s; for (let c = 0; c < s; c++) D[b + c] = H[a + c]; } G.setAttribute(ad, new T.BufferAttribute(D, s, A.normalized)); }
      const kt = new Uint8Array(N + ek.length); kt.set(K); kt.set(ekK, N); G.setAttribute('aKat', new T.BufferAttribute(kt, 1)); G.setIndex(new T.BufferAttribute(N + ek.length > 65535 ? yx : new Uint16Array(yx), 1)); G.computeBoundingSphere(); g.dispose(); o.geometry = G;
    }
    for (const m of dMat) { const eski = m.onBeforeCompile, ank = m.customProgramCacheKey; m.yan = m.side; m.onBeforeCompile = (s, r) => { eski.call(m, s, r); Object.assign(s.uniforms, U); /* iki kip tek değişken kümesini paylaşır: koşulsuz bağlanmazsa öbür kipte sıfır okunur, parça kaybolur */ if (!m.dl) return;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aKat;uniform float uAr,uAc;uniform float uKot[${n}],uUst[${n}],uSl[${n}];varying vec3 vDl;`).replace('#include <begin_vertex>', '#include <begin_vertex>\n{int kk=int(aKat+.5);float yk=(modelMatrix*vec4(position,1.)).y-uKot[kk];vDl=vec3(yk,mix(uUst[kk]+.01,kk==8?' + (m.taban === 'ctas' || m.name === 'ctas' ? '.675' : '-1.') + ':1.05,uAc*uAc*(3.-2.*uAc)),uSl[kk]);transformed.y+=(aKat-4.)*uAr/length(modelMatrix[1].xyz);}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDl;' + BAYER).replace('#include <clipping_planes_fragment>', 'if(vDl.x>vDl.y||bayer(gl_FragCoord.xy)>=vDl.z)discard;').replace('#include <dithering_fragment>', 'if(!gl_FrontFacing)gl_FragColor=vec4(.114,.208,.341,1.);'); };
      m.customProgramCacheKey = () => ank.call(m) + (m.dl ? '|dl' + (m.taban === 'ctas' || m.name === 'ctas') : ''); }
    this.dMat = dMat; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), P = this.P.kat['2'].dis; x.shadowColor = 'rgba(20,32,56,.75)'; x.shadowBlur = 26; x.shadowOffsetX = 1000 + 5; x.shadowOffsetY = -6; x.beginPath(); P.forEach(p => x.lineTo(128 + p[0] * 5.2 - 1000, 128 + p[1] * 5.2)); x.closePath(); x.fill(); x.fill();
    const t = new T.CanvasTexture(c), pg = new T.PlaneGeometry(256 / 5.2, 256 / 5.2); pg.rotateX(-Math.PI / 2); this.kaide = new T.Mesh(pg, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); this.kaide.position.y = -.02; this.kaide.visible = false; this.kok.add(this.kaide);
  }
  dilimModu(a) { if (!this.dMat || this.dAcik === a) return; this.dAcik = a; for (const m of this.dMat) { m.dl = a; m.side = a ? T.DoubleSide : m.yan; m.needsUpdate = true; } }
  /** ar: katlar arası ek boşluk (m), acik: 0 birleşik bina … 1 kesit, sol: kat görünürlüğü */
  dilim(ar, acik, sol) {
    this.dl = { ar, acik, sol }; if (this.prjG) this.prjG.visible = ar < .001 && acik < .001; const U = this.dU, ic = acik > .0001; U.uAr.value = ar; U.uAc.value = acik; U.uSn.value = acik ? 1.2505 + 2.4 * (1 - acik * acik * (3 - 2 * acik)) : 9;
    this.P.sira.forEach((k, i) => { U.uSl.value[i] = sol[k] > .996 ? 2 : sol[k]; const K = this.katG[k]; if (!K) return; K.sol.value = sol[k] > .996 ? 2 : sol[k]; const vit = k === 'Z' || k === 'A', g = (ic || vit) && sol[k] > .004 && K.tamam, ust = acik < .999 && (ic || vit); K.g.visible = K.esya = g; for (const a of ['ust', 'tavan', 'camust']) if (K[a]) K[a].visible = ust; if (K.kapak) { K.kapak.visible = U.uSn.value < 1.45; if (K.kapak.md) K.kapak.md.visible = true; } if (K.kes) for (const o of K.kes) o.visible = U.uSn.value < 1.45; for (const a of ['camalt', 'camust']) K[a]?.traverse(o => { if (o.isMesh) o.material = acik < .02 ? this.temel.cam : K.camKesit; }); K.g.position.y = K.tb.value = this.P.kat[k].kot + ar * (i - 4); K.g.updateMatrixWorld(true); });
    const s = Math.max(0, 1 - (acik / .65) ** 2); this.kaide.visible = s > 0; this.kaide.scale.setScalar(Math.max(.001, s)); this.kaide.position.y = -.02 - 2 * ar; this.esyaDuzenle(); this.istek = true;
  }
  /** Katlar solarken süzgeç (yarı saydam sıralama derdi yok). Yalnız geçiş sürerken açılır; dururken hiçbir maliyeti kalmaz. */
  solYama(m, u, tb) {
    const eski = m.onBeforeCompile, ank = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => { eski.call(m, s, r); if (u) Object.assign(s.uniforms, { uSol: u, uTb: tb, uSn: this.dU.uSn }); if (!m.sl) return;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (u ? 'uniform float uTb;' : 'attribute float aSol;') + 'varying float vSol;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSol=' + (u ? '(modelMatrix*vec4(position,1.)).y-uTb;' : 'aSol;'));
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (u ? 'uniform float uSol,uSn;' : '') + 'varying float vSol;' + BAYER).replace('#include <clipping_planes_fragment>', u ? 'if(vSol>uSn||bayer(gl_FragCoord.xy)>=uSol)discard;' : 'if(bayer(gl_FragCoord.xy)>=vSol)discard;'); };
    m.customProgramCacheKey = () => ank.call(m) + (m.sl ? (u ? '|su' : '|sa') : '');
  }
  solmaAyar(a) { if (this.solma === a) return; this.solma = a; const M = [this.temel.esyaIc]; for (const K of Object.values(this.katG)) if (K.mat) M.push(...K.mat); for (const m of M) { m.sl = a; m.needsUpdate = true; } }
  katY(k) { return this.katG[k]?.g.position.y ?? this.P.kat[k].kot; }
  // ───── dış yerleşim ─────
  ornekle(ad, L, din = false) { const o = []; for (const [g, m] of this.dproto[ad]) { const i = new T.InstancedMesh(g, m, L.length); i.instanceMatrix.setUsage(din ? T.DynamicDrawUsage : T.StaticDrawUsage); o.push(i); } return o; }
  disYerlesim() {
    this.yerG = new T.Group(); this.disG.add(this.yerG); this.prjG = new T.Group(); this.kok.add(this.prjG); /* çatı projektörleri binanın parçasıdır: birleşik kat görünümünde de durur */ const m = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), p = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    // Yürüyüş yollarına uzaklığa göre üç ayrıntı düzeyi; her küme 160 m'lik karolara ayrılır ki ekranda olmayanlar hiç çizilmesin.
    const N = this.P.dis.N, SG = this.P.dis.Y.map(([a, b]) => [N[a], N[b]]), uz = (x, z) => Math.min(...SG.map(([a, b]) => { const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t); }));
    const sec = (ad, e) => { const d = Math.hypot(e[0], e[2]); if (/sedan|suv/.test(ad)) return d < 32 ? ad : uz(e[0], e[2]) < 42 ? ad + 'U' : ad + 'K'; if (/agac/.test(ad)) return uz(e[0], e[2]) < 34 ? ad : ad + 'U'; return this.dproto[ad + 'U'] && d >= 45 && uz(e[0], e[2]) > 6 ? ad + 'U' : ad; };
    for (const [ad, L] of Object.entries(this.C.yer)) {
      const K = {}; for (const e of L) (K[sec(ad, e) + (L.length > 20 ? '|' + Math.floor((e[0] + 50) / 160) + '|' + Math.floor((e[2] + 70) / 160) : '')] ||= []).push(e);
      for (const [k, W] of Object.entries(K)) for (const i of this.ornekle(k.split('|')[0], W)) { W.forEach((e, j) => { m.compose(p.set(e[0], e[1], e[2]), q.setFromAxisAngle(Y, e[3] * Math.PI / 180), s.setScalar(e[4])); i.setMatrixAt(j, m); if (/sedan|suv/.test(ad)) i.setColorAt(j, c.set(e[5] || '#ffffff')); }); i.computeBoundingSphere(); (ad === 'projektorKol' ? this.prjG : this.yerG).add(i); }
    }
  }
  /** Haritanın altındaki sade zemin: maket gibi durur, uzakta sise karışır. Tek çizim. */
  ufukKur() {
    const g = new T.CircleGeometry(1050, 48); g.rotateX(-Math.PI / 2); this.taban = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#bfc5cb' })); this.taban.position.set(-120, -7.55, 25); this.taban.renderOrder = -5; this.disG.add(this.taban);
    // ufukta puslu şehir çizgisi: tek silindir, gerçek bina yok
    let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, t = tuvalDoku(2048, 128, (x, w, h) => { for (const [a, k, u] of [[.34, .62, 34], [.6, .42, 22]]) { x.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < w; i += 6 + R() * u) { const e = 8 + R() * u * 1.5, y = h * k * (.35 + R() * .65) * (.65 + .35 * Math.sin(i / 190)); x.fillRect(i, h - y, e, y); if (R() < .3) x.fillRect(i + e * .4, h - y - 6, 2, 6); } } const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, w, h); }); t.wrapS = T.RepeatWrapping; t.repeat.x = 2;
    this.siluet = new T.Mesh(new T.CylinderGeometry(690, 690, 74, 40, 1, true), new T.MeshBasicMaterial({ map: t, color: '#8f9bad', transparent: true, depthWrite: false, side: T.BackSide, fog: false })); this.siluet.position.set(-120, 26, 25); this.siluet.renderOrder = -4; this.disG.add(this.siluet);
  }
  // ───── trafik ─────
  trafikKur() {
    const g = new T.Group(); this.disG.add(g); let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, yollar = {};
    for (const [ad, L] of Object.entries(this.C.yol)) { const s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); yollar[ad] = { L, s, m: s[s.length - 1] }; }
    const A = [], ekle = (tip, yol, of, ters, hiz, y, s, renk) => A.push({ tip, y: yollar[yol], of, ters, hiz, yy: y, s, renk, v: hiz }), RK = ['#e9ebee', '#e9ebee', '#2a2e33', '#8f979f', '#c3c8cd', '#6d1a1a', '#28405e', '#4c5358'];
    const dizi = (yol, of, ters, hiz, say, y) => { const m = yollar[yol].m; for (let i = 0; i < say; i++) { const t = R(); ekle((t < .5 ? 'sedan' : t < .8 ? 'suv' : t < .9 ? 'taksi' : 'panelvan') + (t >= .9 || EK && yol[0] === 'A' ? '' : 'U'), yol, of, ters, hiz * (.96 + R() * .08), y, (i + R() * .5) * m / say, RK[R() * RK.length | 0]); } };
    const Yd = this.C.yd; dizi('SW', 0, 0, 19, 1, Yd); dizi('NE', -1.7, 1, 19, 1, Yd); dizi('AB', 0, 0, 7.5, 1, -.1); for (const a of A) a.dinlen = [30, 40];
    for (const [y, t, tip] of [['M1', 0, 'metrobus'], ['M2', 1, 'metrobusB']]) { const o = { tip, mb: 1, y: yollar[y], of: 0, ters: t, hiz: 13, v: 13, yy: Yd + .09, s: (.12 + t * .1) * yollar[y].m, uyku: t * 22, renk: null, bekle: 0, dinlen: [70, 50] }; const L = yollar[y].L, sf = yollar[y].s; let j = L.findIndex(p => p[0] < -272); if (j < 0) j = L.length - 1; o.durak = t ? yollar[y].m - sf[j] : sf[j]; A.push(o); }
    // aynı şeritteki öndeki araç (çarpışma olmasın) + yaya geçidinde duruş noktası
    const SR = {}; A.forEach(a => (SR[[Object.keys(yollar).find(k => yollar[k] === a.y), a.of]] ||= []).push(a)); for (const L of Object.values(SR)) { L.sort((a, b) => a.s - b.s); L.forEach((a, i) => a.on = L.length > 1 ? L[(i + 1) % L.length] : null); }
    this.gecitN = [-91.5, 17]; for (const ad of ['AB', 'AD']) { const Y = yollar[ad]; if (!Y) continue; let en = 9; Y.L.forEach((p, i) => { const q = Y.L[i + 1]; if (!q) return; for (let t = 0; t < 1; t += .1) { const d = Math.hypot(p[0] + (q[0] - p[0]) * t + 91.5, p[1] + (q[1] - p[1]) * t - 17); if (d < en) { en = d; Y.dur = Y.s[i] + (Y.s[i + 1] - Y.s[i]) * t - 5.6; } } }); }
    const tur = {}; for (const a of A) (tur[a.tip] ||= []).push(a); const c = new T.Color(); for (const [t, L] of Object.entries(tur)) { const M = this.ornekle(t, L, true); M.forEach(i => { i.frustumCulled = false; L.forEach((a, j) => { if (/sedan|suv/.test(t)) i.setColorAt(j, c.set(a.renk)); }); g.add(i); }); L.M = M; }
    const kv = document.createElement('canvas'); kv.width = kv.height = 64; const x = kv.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.6, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const pg = new T.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2); const gol = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ map: new T.CanvasTexture(kv), transparent: true, depthWrite: false }), A.length); gol.frustumCulled = false; gol.renderOrder = 1; g.add(gol); this.traf = { g, tur, A, gol };
    const yok = new T.Matrix4().makeScale(0, 0, 0); for (const M of [gol, ...Object.values(tur).flatMap(L => L.M)]) for (let i = 0; i < M.count; i++) M.setMatrixAt(i, yok); // sırası gelmeyen araç hiçbir yerde görünmez
  }
  trafik(dt) {
    const m = this._m ||= new T.Matrix4(), q = this._q ||= new T.Quaternion(), p = this._p ||= new T.Vector3(), e = this._e ||= new T.Vector3(1, 1, 1), U = this._u ||= new T.Vector3(0, 1, 0); let n = 0;
    this.akar = false; for (const L of Object.values(this.traf.tur)) L.forEach((a, j) => {
      if (a.uyku > 0) { a.uyku -= dt; if (a.uyku > 0) { n++; return; } a.s = 0; a.v = a.hiz; } this.akar = true;
      if (a.durak != null) { const k = a.durak - a.s; if (a.bekle > 0) { a.bekle -= dt; a.v = 0; if (a.bekle <= 0) a.gec = true; } else { let h = a.hiz; if (!a.gec && k > 0 && k < 70) { h = Math.max(.6, Math.sqrt(2 * 1.35 * k)); if (k < .4) { a.bekle = 9; } } a.v += (Math.min(h, a.hiz) - a.v) * Math.min(1, dt * (h < a.v ? 6 : .5)); } }
      else { let h = a.hiz; const m = a.y.m, ar = q => ((q - a.s) % m + m) % m; if (a.on) { const g = ar(a.on.s) - 7.2; h = Math.min(h, Math.max(0, g < 26 ? Math.min(a.on.v + (g - 3) * .6, g * 1.4) : h)); } if (this.yaya && a.y.dur != null) { const g = ar(a.y.dur); if (g < 30) h = Math.min(h, g < .5 ? 0 : Math.sqrt(2 * 2.4 * g)); } a.v += Math.max(-7 * dt, Math.min(2.2 * dt, h - a.v)); if (a.v < .02) a.v = 0; }
      a.s += a.v * dt; if (a.s > a.y.m) { a.s = a.y.m; a.gec = false; a.i = 0; a.ac = undefined; a.uyku = a.dinlen[0] + Math.random() * a.dinlen[1]; } /* seferler arasında yol boş kalır */ const s = a.ters ? a.y.m - a.s : a.s, S = a.y.s; let i = a.i || 1; if (S[i] === undefined || S[i - 1] > s || S[i] < s) { i = 1; while (i < S.length - 1 && S[i] < s) i++; } a.i = i;
      const A = a.y.L[i - 1], B = a.y.L[i], t = (s - S[i - 1]) / (S[i] - S[i - 1]), dx = (B[0] - A[0]) / (S[i] - S[i - 1]), dz = (B[1] - A[1]) / (S[i] - S[i - 1]); p.set(A[0] + (B[0] - A[0]) * t - dz * a.of, a.yy, A[1] + (B[1] - A[1]) * t + dx * a.of); const w = a.ters ? -1 : 1, ac = Math.atan2(dx * w, dz * w); if (a.ac === undefined) a.ac = ac; let f = ac - a.ac; f = Math.atan2(Math.sin(f), Math.cos(f)); a.ac += f * Math.min(1, dt * 5);
      const uc = Math.min(a.s, a.y.m - a.s), bo = a.mb ? 11 : 4, ol = Math.max(.001, Math.min(1, (uc - .5) / bo)); /* harita kenarında yumuşak belirme */ m.compose(p, q.setFromAxisAngle(U, a.ac), e.setScalar(ol)); L.M.forEach(M => M.setMatrixAt(j, m)); const b = a.mb; p.y += .035; m.compose(p, q, e.set((b ? 3.6 : 2.5) * ol, 1, (b ? 20.5 : 5.4) * ol)); this.traf.gol.setMatrixAt(n++, m);
    });
    for (const L of Object.values(this.traf.tur)) L.M.forEach(M => M.instanceMatrix.needsUpdate = true); this.traf.gol.instanceMatrix.needsUpdate = true;
  }
  /** Geçiş (solma) gölgelendiricileri arkada derlenir; ilk kat açılışı takılmaz. */
  async isit() { this.dilimModu(true); this.solmaAyar(true); const p = this.r.compileAsync(this.kok, this.kam, this.sc); this.solmaAyar(false); this.dilimModu(!!this.durum?.dilim); await p; }
  /** Gün/gece ışığı düğmeye basılmadan iner */
  geceOn() { return Promise.all([this.doku('isik-bina-gece' + EK, { isik: 1 }), this.doku('isik-cevre-gece' + EK, { isik: 1 })]).then(L => L.forEach(t => this.r.initTexture(t))); }
  /** Katı, aynı karenin içinde bir kez görünmeden çizer: ilk girişte ekran kartına yükleme beklemesi olmaz */
  sicak(k) { const d = this.durum; this.gorunum({ dis: false, katlar: { [k]: 'tam' } }); this.ciz(); this.gorunum(d); this.ciz(); }
  // ───── gece / kalite / boyut ─────
  async geceAyar(g) {
    this.gece = g; const [b, c] = await Promise.all(g ? [this.doku('isik-bina-gece' + EK, { isik: 1 }), this.doku('isik-cevre-gece' + EK, { isik: 1 })] : [this.doku('isik-bina' + EK, { isik: 1 }), this.doku('isik-cevre' + EK, { isik: 1 })]); if (this.gece !== g) return;
    this.lmBina.forEach(m => { m.lightMap = b; m.lightMapIntensity = AT * (g ? .82 : 1); }); this.lmCevre.forEach(m => { m.lightMap = c; m.lightMapIntensity = AT * (g ? 1.05 : 1); }); const M = this.temel; this.geceU.value = g ? 1 : 0; this.gokAyar(g); this.sc.environment = g ? this.ortam('gece') : this.envGun; this.gunes.intensity = g ? .24 : 3.1; this.gunes.color.set(g ? '#b4c2ee' : '#ffe9cd'); this.sis.color.copy(g ? UFUK.gece : UFUK.gun); this.taban.material.color.set(g ? '#222936' : '#bfc5cb'); this.siluet.material.color.set(g ? '#3a4357' : '#8f9bad'); this.r.toneMappingExposure = g ? 2.15 : 1.85;
    M.isaret.emissiveIntensity = g ? .35 : 0; M.pano.emissiveIntensity = g ? .62 : .1; M.esya.emissiveIntensity = M.esyaD.emissiveIntensity = g ? .035 : 0; M.esyaBina.emissiveIntensity = g ? .3 : 0; M.yaprakT.emissive.set(g ? '#131c12' : '#000'); for (const a of ['apart', 'konut', 'ofis', 'zemink']) M[a].emissiveIntensity = g ? .5 : 0; M.isikDis.color.set(g ? '#fff' : '#d8d6cf'); if (g) M.isikDis.color.setRGB(3, 2.6, 2); this.gok.material.color.set(g ? '#323b50' : '#ffffff'); this.istek = true;
  }
  boyut() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); this.istek = true; }
  olc(dt) {
    if (this.kalite !== 'oto' || document.hidden || dt > .25) return; const o = this._ol ||= { t: 0, n: 0, iyi: 0 }; o.t += dt; o.n++; if (o.t < 1.2) return; const f = o.t / o.n; o.t = o.n = 0;
    const alt = KUCUK ? .75 : .8; if (f > .0225 && this.dpr > alt) { this.dpr = Math.max(alt, this.dpr - .25); this.tavanDpr = this.dpr; o.iyi = 0; this.boyut(); } else if (f < .0175 && this.dpr < Math.min(this.dprMax, this.tavanDpr ?? 9)) { if (++o.iyi > 5) { this.dpr += .25; o.iyi = 0; this.boyut(); } }
  }
  kaliteAyar(k) { this.kalite = k; this.tavanDpr = undefined; this.dpr = k === 'dusuk' ? 1 : this.dprMax; this.boyut(); }
  ciz(on) { this.r.info.reset(); if (on) { this.kam.updateMatrixWorld(); on(); } if (this.gok) this.gok.position.copy(this.kam.position); this.r.render(this.sc, this.kam); }
}
export { T };
