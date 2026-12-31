// Cámara, luces, cielo y posprocesado
import { T, hdr, calidad } from './kit.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sombras } from './sombras.js';
const V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HASH = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
const CCTV = `vec3 cctv(vec3 c,vec2 uv,float t,float gain){float l=dot(c,vec3(.3,.59,.11));l=1.-exp(-l*gain);l=pow(l,.8);float n=h2(uv*vec2(913.,517.)+fract(t)*91.);l+=(n-.5)*.09;l*=.93+.07*sin(uv.y*620.);l*=.97+.03*sin(uv.y*9.-t*3.);float v=distance(uv,vec2(.5));l*=1.12-v*v*1.25;return mix(vec3(l*.86,l*1.,l*.93),vec3(l),.35);}`;
export const QUAL = { alta: { dpr: 1.5, ao: 1, grass: 34000, inner: 3, shadow: 2048, ms: 4, bloom: 1 }, media: { dpr: 1.15, ao: 1, grass: 20000, inner: 2, shadow: 2048, ms: 4, bloom: 1 }, baja: { dpr: .85, ao: 0, grass: 7000, inner: 1, shadow: 1024, ms: 0, bloom: 0 } };

export class Stage {
  constructor(canvas, ql) {
    this.Q = { ...QUAL[ql] }; if (ql === 'baja') calidad.lado = 512; this.ql = ql; const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.25; r.info.autoReset = true;
    const s = this.scene = new T.Scene(); this.sombras = new Sombras(r, s); s.fog = new T.FogExp2('#b98d78', .006); this.cam = new T.PerspectiveCamera(42, 1, .12, 260); this.cam.position.set(14, 10, 20); this.cctvCam = new T.PerspectiveCamera(70, 16 / 9, .08, 120); this.active = this.cam;
    const c = this.ctl = new OrbitControls(this.cam, canvas); c.enableDamping = true; c.dampingFactor = .08; c.maxPolarAngle = 1.45; c.minDistance = 4; c.maxDistance = 46; c.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN }; c.screenSpacePanning = false; c.zoomToCursor = true;
    const d = this.sun = new T.DirectionalLight('#fff', 3); d.castShadow = true; d.shadow.mapSize.set(this.Q.shadow, this.Q.shadow); const sc = d.shadow.camera; sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 1; sc.far = 90; d.shadow.bias = -.0004; d.shadow.normalBias = .035; s.add(d, d.target);
    this.hemi = new T.HemisphereLight('#cfd8ff', '#5a5040', .5); s.add(this.hemi);
    this.skyU = { n: { value: 0 }, t: { value: 0 }, storm: { value: 0 }, flash: { value: 0 }, sd: { value: new T.Vector3(1, .2, .3) }, md: { value: new T.Vector3(-.4, .62, -.55).normalize() } };
    const sky = this.sky = new T.Mesh(new T.SphereGeometry(200, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float n,t,storm,flash;uniform vec3 sd,md;varying vec3 d;${HASH}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);float s=max(dot(v,normalize(sd)),0.);
      vec3 day=mix(vec3(1.05,.52,.27),vec3(.46,.36,.52),smoothstep(0.,.22,y));day=mix(day,vec3(.12,.2,.42),smoothstep(.15,.75,y));day+=vec3(1.4,.62,.22)*pow(s,8.)*.9+vec3(3.,1.7,.8)*pow(s,220.);
      vec3 ni=mix(vec3(.03,.073,.14),vec3(.008,.024,.062),smoothstep(0.,.3,y));ni=mix(ni,vec3(.004,.006,.018),smoothstep(.2,.9,y));
      vec2 sp=v.xz/(y+.35)*38.;vec2 id=floor(sp);float r=h2(id);vec2 q=fract(sp)-.5-(vec2(h2(id+3.1),h2(id+9.7))-.5)*.7;float st=smoothstep(.09,.0,length(q))*step(.86,r)*(.6+.4*sin(t*2.+r*90.));ni+=vec3(.8,.88,1.)*st*.7*smoothstep(.02,.3,y)*(1.-storm);
      float m=dot(v,md);ni+=vec3(1.,.96,.86)*smoothstep(.9991,.9994,m)*1.6*(1.-storm*.9)+vec3(.25,.3,.42)*pow(max(m,0.),60.)*.12;
      vec2 cp=v.xz/(y+.12)*.55+t*.004;float cl=smoothstep(.42-.2*storm,.78,fb(cp*1.6))*smoothstep(0.,.18,y);
      day=mix(day,mix(vec3(1.25,.56,.36),vec3(.5,.36,.46),smoothstep(0.,.5,y))*(1.+s*.7),cl*.75);ni=mix(ni,vec3(.024,.026,.036)*(1.+storm*.4),cl*.8);
      vec3 c=mix(day,ni,smoothstep(0.,1.,n));c+=flash*vec3(.5,.55,.75)*(.25+cl);gl_FragColor=vec4(c,1.);}` })); sky.frustumCulled = false; s.add(sky);
    { const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; let y = 60; for (let x = 0; x < 2048; x += 7) { y = 78 + Math.sin(x * .012) * 9 + Math.sin(x * .05) * 6 + (Math.random() - .5) * 13; g.beginPath(); g.arc(x, y + 22, 13 + Math.random() * 13, 0, 7); g.fill(); g.fillRect(x - 6, y + 20, 14, 128); } for (let i = 0; i < 9; i++) { const x = 90 + i * 225 + Math.random() * 90, h = 24 + Math.random() * 40; g.fillRect(x, 88 - h, 26 + Math.random() * 26, 80 + h); } const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(2, 1); this.line = new T.Mesh(new T.CylinderGeometry(118, 118, 20, 64, 1, true), new T.MeshBasicMaterial({ alphaMap: t, transparent: true, side: T.BackSide, fog: false, depthWrite: false })); this.line.position.y = 7; this.line.renderOrder = -1; this.line.frustumCulled = false; s.add(this.line); sky.renderOrder = 1000; }
    // luces en reserva: reflectores, linternas, patrullero
    this.floods = Array.from({ length: { alta: 4, media: 2, baja: 1 }[ql] }, () => { const l = new T.SpotLight('#eaf2ff', 0, 17, .95, .6, 1.5); s.add(l, l.target); return l; }); this.torch = Array.from({ length: ql === 'alta' ? 2 : 1 }, () => { const l = new T.SpotLight('#fff1cf', 0, 11, .34, .6, 1.4); s.add(l, l.target); return l; });
    this.cop = [new T.PointLight('#ff1525', 0, 24, 1.5), new T.PointLight('#1c46ff', 0, 24, 1.5)]; s.add(...this.cop);
    this.rain = this.mkRain(); s.add(this.rain); this.night = 0; this.power = 1; this.storm = 0; this.haze = 0; this.flash = 0; this.shake = 0; this.cctv = 0;
    this.build(); this.resize();
  }
  build() {
    const Q = this.Q; const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: Q.ao ? 0 : Q.ms }); const c = this.comp = new EffectComposer(this.r, rt); 
    // N8AO también dibuja la escena. El escalado adaptativo debe conservar ese paso.
    this.rp = new RenderPass(this.scene, this.cam);
    this.rp.enabled = !this.ao;
    c.addPass(this.rp);
    if (Q.bloom) { this.bloom = new UnrealBloomPass(new T.Vector2(4, 4), .34, .65, .92); c.addPass(this.bloom); } c.addPass(new OutputPass());
    this.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, cc: { value: 0 }, dead: { value: 0 }, pulse: { value: 0 }, vig: { value: 1 }, sat: { value: 1 }, dusk: { value: 0 }, asp: { value: 1.6 } }, vertexShader: V, fragmentShader: `uniform sampler2D tDiffuse;uniform float t,cc,dead,pulse,vig,sat,dusk,asp;varying vec2 vUv;${HASH}${CCTV}
      void main(){vec2 u=vUv,q=u-.5;if(cc>.5){float r=dot(q,q);u=.5+q*(1.+r*.16);float g=step(.985,h2(vec2(floor(u.y*40.),floor(t*7.))));u.x+=g*.012*(h2(vec2(floor(t*20.),1.))-.5)*4.;}
      vec3 c=texture2D(tDiffuse,u).rgb;if(cc>.5){float a=.0022;c.r=texture2D(tDiffuse,u+vec2(a,0.)).r;c.b=texture2D(tDiffuse,u-vec2(a,0.)).b;c=cctv(c,u,t,3.6);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)c=vec3(0.);if(dead>.5){float n=h2(floor(u*vec2(240.,140.))+fract(t)*37.);c=vec3(n*.28);}}
      else{float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.44);
        float dark=1.-smoothstep(.18,.65,l);
        c+=mix(vec3(-.036,.018,.048),vec3(-.04,.036,.092),dusk)*dark;
        c+=vec3(.034,.014,-.025)*smoothstep(.6,.95,l);
        c*=mix(1.,1.04-dot(q,q)*.86,vig);
        c+=(h2(vUv*vec2(1231.,877.))-.5)*.012;}
      c=mix(c,c*vec3(1.5,.55,.5)+vec3(.05,0.,0.),pulse*smoothstep(.25,.75,length(q)));gl_FragColor=vec4(c,1.);}` }); c.addPass(this.grade);
    this.feedRT = new T.WebGLRenderTarget(480, 270, { type: T.HalfFloatType, samples: 0 }); const m = this.feedM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: { value: this.feedRT.texture }, t: { value: 0 }, dead: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D a;uniform float t,dead;varying vec2 vUv;${HASH}${CCTV}void main(){vec2 q=vUv-.5;vec2 u=.5+q*(1.+dot(q,q)*.14);vec3 c=cctv(texture2D(a,u).rgb,u,t,16.);if(dead>.5)c=vec3(h2(floor(u*vec2(160.,90.))+fract(t)*37.)*.3);gl_FragColor=vec4(pow(c,vec3(.86)),1.);}` }); this.feedS = new T.Scene(); this.feedS.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); this.feedC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.feedN = 0;
  }
  mkRain() { const n = this.ql === "baja" ? 900 : 2600, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 44, y = Math.random() * 18, z = (Math.random() - .5) * 44; p.set([x, y, z, x, y, z], i * 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); // Comparten origen antes del módulo para que una gota nunca cruce toda la pantalla.
    const end = new Float32Array(n * 2);
    for (let i = 1; i < end.length; i += 2) end[i] = 1;
    g.setAttribute('tip', new T.BufferAttribute(end, 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'uniform float t;attribute float tip;void main(){vec3 p=position;p.y=mod(p.y-t*17.,18.);p+=tip*vec3(.085,.46,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(.55,.62,.75,.2*k);}' }); const r = new T.LineSegments(g, m); r.frustumCulled = false; r.visible = false; return r; }
  // La oclusión ambiental pesa 292 KB: solo se baja si la calidad elegida la usa.
  async sumarAO() { const Q = this.Q; if (!Q.ao || this.ao) return; const { N8AOPass } = await import('../vendor/N8AO.js'); const a = this.ao = new N8AOPass(this.scene, this.cam, 4, 4); Object.assign(a.configuration, { aoRadius: 1.1, distanceFalloff: .6, intensity: 2.6, gammaCorrection: false, halfRes: true, depthAwareUpsampling: true }); a.setQualityMode('Low'); a.autoDetectTransparency = false; a.configuration.transparencyAware = false; if (a.beautyRenderTarget) a.beautyRenderTarget.samples = Q.ms; this.comp.insertPass(a, 0); this.resize(); }
  async loadEnv() { await this.sumarAO(); const pm = new T.PMREMGenerator(this.r); const [a, b] = await Promise.all([hdr('env_belfast_sunset'), hdr('env_qwantani_night')]); this.envD = pm.fromEquirectangular(a).texture; this.envN = pm.fromEquirectangular(b).texture; a.dispose(); b.dispose(); pm.dispose(); this.setNight(this.night); }
  setNight(n) {
    this.night = n; const L = (a, b) => a + (b - a) * n, C = (a, b) => new T.Color(a).lerp(new T.Color(b), n); this.skyU.n.value = n; const s = this.sun; const day = new T.Vector3(18, 14, 15), moon = new T.Vector3(-13, 21, 12); s.position.copy(n < .55 ? day : moon); const w = Math.abs(n - .55); const dim = Math.min(1, w / .18); s.color.set(n < .55 ? '#ffdaaf' : '#6fa8ff'); s.intensity = (n < .55 ? 3.5 * (1 - n * 1.2) : .85) * dim * (1 - this.storm * .55); this.skyU.sd.value.copy(day).normalize(); this.hemi.color.copy(C('#d2d0dc', '#4a63a0')); this.hemi.groundColor.copy(C('#75664f', '#151515')); this.hemi.intensity = L(.7, .3);
    this.scene.environment = n < .5 ? this.envD : this.envN; this.scene.environmentIntensity = n < .5 ? .62 * (1 - n * 1.5) : .1 + (1 - n) * .1; this.scene.fog.color.copy(C('#abbad4', '#0a2351')); this.scene.fog.density = L(.009, .015) + this.haze * .035 + this.storm * .006; this.r.toneMappingExposure = (L(.97, 1.48)) * (this.exS = (this.exS ?? 1) + ((this.exK || 1) - (this.exS ?? 1)) * .06); if (this.line) this.line.material.color.copy(C('#5c4038', '#080a11')); if (this.bloom) this.bloom.threshold = L(1.25, .92); this.grade.uniforms.dusk.value = n; this.grade.uniforms.sat.value = L(1.19, 1.16);
  }
  resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, this.Q.dpr); this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.comp.setPixelRatio(d); this.comp.setSize(w, h); this.cam.aspect = w / h; this.cam.fov = w < h ? 58 : 42; this.cam.updateProjectionMatrix(); this.grade.uniforms.asp.value = w / h; }
  lightning() { if (window.G?.op?.mov !== 0) this.flash = 1; }
  frame(dt, t) {
    this.t = t; if (window.G?.op?.mov === 0) this.flash = 0; this.skyU.t.value = t; this.sky.position.copy(this.active.position); if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 2.4); } const fl = this.flash > .05 ? (Math.sin(this.flash * 38) > -.2 ? this.flash : .1) : 0; this.skyU.flash.value = fl; this.skyU.storm.value = this.storm; if (fl) { this.hemi.intensity = (.7 + (.3 - .7) * this.night) + fl * 2.2; } else this.hemi.intensity = .7 + (.3 - .7) * this.night;
    this.rain.visible = this.storm > .05; this.rain.material.uniforms.t.value = t; this.rain.material.uniforms.k.value = this.storm; this.rain.position.set(this.active.position.x, 0, this.active.position.z).lerp(new T.Vector3(0, 0, 0), .4);
  }
  render(feed) {
    const cam = this.active;
    this.rp.enabled = !this.ao?.enabled;
    if (this.rp.enabled) this.rp.camera = cam;
    else this.ao.camera = cam;
     const u = this.grade.uniforms; u.t.value = this.t % 100; u.cc.value = this.cctv; const p0 = cam.position.clone(); if (this.shake > .001 && window.G?.op?.mov !== 0) { cam.position.x += (Math.random() - .5) * this.shake; cam.position.y += (Math.random() - .5) * this.shake; cam.updateMatrixWorld(); } this.comp.render(); cam.position.copy(p0);
    if (!feed) this.feedNext = null;
    if (feed?.w > 0 && feed.h > 0) { const f = feed; this.feedM.uniforms.t.value = this.t % 100; this.feedM.uniforms.dead.value = f.dead ? 1 : 0; const id = f.id ?? window.G?.feed;
      if (f.dead) this.feedID = null;
      if (!f.dead && (id !== this.feedID || this.t >= this.feedNext || this.feedNext == null)) { this.feedID = id; this.feedNext = this.t + 1 / (this.ql === 'baja' ? 8 : 15); f.pre?.(); const au = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; this.r.setRenderTarget(this.feedRT); this.r.clear(); this.r.render(this.scene, this.cctvCam); this.r.setRenderTarget(null); this.r.shadowMap.autoUpdate = au; f.post?.(); } const H = innerHeight; this.r.autoClear = false; this.r.setScissorTest(true); this.r.setViewport(f.x, H - f.y - f.h, f.w, f.h); this.r.setScissor(f.x, H - f.y - f.h, f.w, f.h); this.r.render(this.feedS, this.feedC); this.r.setScissorTest(false); this.r.setViewport(0, 0, innerWidth, H); this.r.autoClear = true; }
  }
}
