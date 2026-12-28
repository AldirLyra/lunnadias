/* Abertura em 3D: a foto da Lunna é um quebra-cabeça, como no logo dela.
   A rolagem desmonta e remonta as peças em outras fotos, até tudo virar a lâmpada do logo, que acende.
   Um único desenho na placa de vídeo (todas as peças numa geometria só), para rodar bem no celular. */
import * as T from './three.module.min.js';

const palco = document.querySelector('.palco'), trilha = document.querySelector('.abertura'), html = document.documentElement;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => { t = limita(t); return t * t * (3 - 2 * t); };
/* [telas roladas, etapa]: plano onde se lê, inclinado nas passagens */
const RITMO = [[0, 0], [.35, 0], [1.45, 1], [2.05, 1], [3.05, 2], [3.65, 2], [4.75, 3], [5.4, 3]];
const FALAS = [[-1, -1, .3, .62], [1.2, 1.45, 2.05, 2.35], [2.8, 3.05, 3.65, 3.95], [4.4, 4.75, 9, 9]];

const inicia = async () => {
  const lona = document.createElement('canvas'); lona.className = 'lona'; lona.setAttribute('aria-hidden', 'true');
  const r = new T.WebGLRenderer({ canvas: lona, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 1);
  const cena = new T.Scene(), FOV = 34, D = 1 / Math.tan(FOV * Math.PI / 360), cam = new T.PerspectiveCamera(FOV, 1, .05, 30); cam.position.z = D;
  let W = 1, H = 1, modo = '', tex = [], pecas, s = 0, alvo = 0, visivel = true;

  const carrega = m => Promise.all([1, 2, 3].map(async i => {
    const t = await new T.TextureLoader().loadAsync(`assets/img/cena-${i}-${m}.webp`);
    t.colorSpace = T.NoColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; return t;
  }));

  /* encaixe de uma borda: pontos (u ao longo, v para fora); lado = 1 saliência, -1 reentrância, 0 reta */
  const borda = (n, lado, folga = 0) => {
    if (!lado) return [[0, 0]];
    const R = .115 + folga, h = .165, p = [[0, 0], [.5 - R * 1.25, 0]], a0 = -.72;
    for (let i = 1; i < 5; i++) { const k = i / 5; p.push([.5 - R * 1.25 + (R * .62) * Math.sin(k * 1.57), h * .42 * k * k]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI - a0 + (2 * a0 - Math.PI) * i / n; p.push([.5 + Math.cos(a) * R, h + Math.sin(a) * R]); }
    for (let i = 4; i > 0; i--) { const k = i / 5; p.push([.5 + R * 1.25 - (R * .62) * Math.sin(k * 1.57), h * .42 * k * k]); }
    p.push([.5 + R * 1.25, 0]);
    return p.map(([u, v]) => [u, v * lado]);
  };
  let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

  const uni = { uA: { value: null }, uB: { value: null }, uCa: { value: new T.Vector2(1, 1) }, uCb: { value: new T.Vector2(1, 1) }, uF: { value: 0 }, uFim: { value: 0 }, uAsp: { value: 1 }, uD: { value: D },
    uPtr: { value: new T.Vector3(9, 9, 0) }, uOnda: { value: -1 }, uCentro: { value: new T.Vector2() } };
  const mat = new T.ShaderMaterial({ uniforms: uni, side: T.DoubleSide,
    vertexShader: `
      attribute vec3 aC; attribute vec4 aR; attribute float aFrente;
      uniform float uF,uFim,uAsp,uD,uOnda; uniform vec3 uPtr; uniform vec2 uCentro;
      varying vec2 vP; varying vec3 vN; varying float vB,vFrente,vTroca,vLuz,vZ;
      mat3 gira(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
      void main(){
        float dist=length(aC.xy-uCentro)/length(vec2(uAsp,1.));
        float at=clamp(dist*.65+aR.x*.35,0.,1.);
        float t=clamp((uF*1.55-at*.55),0.,1.); t=t*t*(3.-2.*t);
        float b=sin(3.14159*t); 
        vec3 eixo=normalize(vec3(aR.y-.5,aR.z-.5,(aR.w-.5)*.6)+.001);
        float ang=6.28318*t*(aR.w>.5?1.:-1.);
        vec2 dir=aC.xy-uCentro*.4;
        vec3 fora=vec3(dir*(.35+aR.y*.9)+vec2(-dir.y,dir.x)*(aR.z-.35)*.9,(aR.x*1.45-.62)*uD*.78);
        vec3 c=aC+fora*b; float esc=1.;
        /* última etapa: as peças espiralam para dentro da lâmpada */
        float k=smoothstep(.42,1.,t)*uFim; float g=k*5.; c.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*c.xy; c=mix(c,vec3(0.,.2,0.),k); esc=1.-smoothstep(.55,1.,t)*uFim;
        /* mouse e onda de luz levantam as peças */
        float d=distance(aC.xy,uPtr.xy); float perto=exp(-d*d*9.)*uPtr.z*(1.-b);
        float o=distance(aC.xy,uCentro)-uOnda; float onda=exp(-o*o*22.)*step(0.,uOnda)*(1.-b);
        float sobe=perto+onda*.8; c.z+=sobe*.13;
        vec3 inc=vec3((aC.y-uPtr.y),-(aC.x-uPtr.x),0.)*perto*1.1;
        mat3 M=gira(eixo,ang); vec3 p=M*(position*esc);
        p.z+=dot(inc.yx*vec2(-1.,1.),position.xy)*1.; 
        vN=normalize(M*normal); vP=aC.xy+position.xy; vB=b; vFrente=aFrente; vTroca=step(.5,t); vLuz=sobe;
        vec4 mv=viewMatrix*vec4(c+p,1.); vZ=-mv.z; gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform sampler2D uA,uB; uniform vec2 uCa,uCb; uniform float uAsp,uD,uFim;
      varying vec2 vP; varying vec3 vN; varying float vB,vFrente,vTroca,vLuz,vZ;
      void main(){
        vec2 q=vP/vec2(uAsp,1.)*.5; vec3 a=texture2D(uA,q*uCa+.5).rgb,b=texture2D(uB,q*uCb+.5).rgb;
        vec3 cor=mix(a,b,vTroca*(1.-uFim)); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
        vec3 L=normalize(vec3(-.45,.6,.75)); float dif=max(dot(n,L),0.),esp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),18.);
        float m=smoothstep(0.,.25,vB); vec3 lilas=vec3(.71,.52,.96);
        vec3 plana=cor*mix(1.,.3+dif*.95,m)+lilas*m*(esp*.55+.035);
        vec3 lado=cor*.55+lilas*(m*(.1+dif*.32)+vLuz*.62);
        cor=mix(lado,plana,vFrente)+lilas*vLuz*.05*vFrente;
        cor*=mix(1.,smoothstep(uD*2.1,uD*.9,vZ),m)*smoothstep(.12,.7,vZ);
        gl_FragColor=vec4(cor,1.);
      }` });

  const monta = () => {
    semente = 7; const asp = W / H, cel = asp < .8, L = cel ? 6 : Math.max(8, Math.round(6.4 * asp)), A = Math.round(L / asp * (cel ? 1 : 1)), cw = 2 * asp / L, ch = 2 / A;
    const hz = [], vt = []; for (let y = 0; y <= A; y++) { hz.push([]); vt.push([]); for (let x = 0; x <= L; x++) { hz[y][x] = rnd() > .5 ? 1 : -1; vt[y][x] = rnd() > .5 ? 1 : -1; } }
    const pos = [], nor = [], aC = [], aR = [], aF = [];
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      const bs = [y ? hz[y][x] : 0, x < L - 1 ? vt[y][x + 1] : 0, y < A - 1 ? -hz[y + 1][x] : 0, x ? -vt[y][x] : 0], pt = [];
      const m = Math.min(cw, ch);
      /* bordas: baixo, direita, cima, esquerda; v aponta para fora */
      borda(9, bs[0]).forEach(([u, v]) => pt.push([-cw / 2 + u * cw, -ch / 2 - v * m]));
      borda(9, bs[1]).forEach(([u, v]) => pt.push([cw / 2 + v * m, -ch / 2 + u * ch]));
      borda(9, bs[2]).forEach(([u, v]) => pt.push([cw / 2 - u * cw, ch / 2 + v * m]));
      borda(9, bs[3]).forEach(([u, v]) => pt.push([-cw / 2 - v * m, ch / 2 - u * ch]));
      const g = new T.ExtrudeGeometry(new T.Shape(pt.map(p => new T.Vector2(...p))), { depth: .035, bevelEnabled: true, bevelSize: .004, bevelOffset: -.004, bevelThickness: .006, bevelSegments: 1, curveSegments: 1 });
      g.translate(0, 0, -.041); const P = g.attributes.position.array, N = g.attributes.normal.array, c = [-asp + (x + .5) * cw, -1 + (y + .5) * ch, 0], q = [rnd(), rnd(), rnd(), rnd()];
      for (let i = 0; i < P.length; i += 3) { pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); aC.push(...c); aR.push(...q); aF.push(Math.abs(N[i + 2]) > .95 ? 1 : 0); }
      g.dispose();
    }
    const G = new T.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['aC', aC, 3], ['aR', aR, 4], ['aFrente', aF, 1]].forEach(([n, a, k]) => G.setAttribute(n, new T.Float32BufferAttribute(a, k)));
    if (pecas) { cena.remove(pecas); pecas.geometry.dispose(); }
    pecas = new T.Mesh(G, mat); pecas.frustumCulled = false; cena.add(pecas);
  };

  /* lâmpada do logo, redesenhada peça por peça */
  const lamp = new T.Group(); cena.add(lamp);
  const arco = (cx, cy, R, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * R, cy + Math.sin(t) * R]; });
  /* encaixe entre dois pontos: c = posição do centro, r = raio, para o lado n */
  const enc = (p, q, c, rr, n) => { const dx = Math.sign(q[0] - p[0]), dy = Math.sign(q[1] - p[1]), o = [], put = (u, v) => o.push([c[0] + dx * u + n[0] * v, c[1] + dy * u + n[1] * v]);
    const w = rr * .5, h = 96; for (let i = 0; i <= 8; i++) { const k = i / 8; put(-rr * 1.15 + (rr * 1.15 - w) * Math.sin(k * 1.57), (h - rr * .86) * (k * k)); }
    const a0 = Math.asin(.86); for (let i = 0; i <= 26; i++) { const a = Math.PI + a0 - (Math.PI + 2 * a0) * i / 26; put(Math.cos(a) * rr, h + Math.sin(a) * rr); }
    for (let i = 8; i >= 0; i--) { const k = i / 8; put(rr * 1.15 - (rr * 1.15 - w) * Math.sin(k * 1.57), (h - rr * .86) * (k * k)); } return o; };
  const bez = (p0, p1, p2, p3, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
  const sal = 43, rea = 58, cx = 750, cy = 500, g = 9;
  const partes = [
    [[[cx + g, cy - 262], ...arco(cx, cy, 262, -88, -2), [cx + 262, cy - g], ...enc([1000, 0], [760, 0], [888, cy - g], rea, [0, -1]), [cx + g, cy - g], ...enc([0, 500], [0, 230], [cx + g, 372], sal, [-1, 0])], 1],
    [[[cx - g, cy - 262], ...enc([0, 230], [0, 500], [cx - g, 372], rea, [-1, 0]), [cx - g, cy - g], ...enc([740, 0], [490, 0], [612, cy - g], sal, [0, 1]), [cx - 262, cy - g], ...arco(cx, cy, 262, 182, 268)], 0],
    [[[cx - 262, cy + g], ...enc([490, 0], [740, 0], [612, cy + g - 18], rea, [0, 1]), [cx - g, cy + g], ...enc([0, 510], [0, 800], [cx - g, 622], sal, [1, 0]), [cx - g, 806], ...bez([cx - g, 806], [cx - 60, 822], [cx - 108, 812], [cx - 122, 770]), ...bez([cx - 122, 770], [cx - 160, 668], [cx - 254, 640], [cx - 262, cy + g])], 0],
    [[[cx + g, cy + g], ...enc([760, 0], [1010, 0], [888, cy + g], sal, [0, -1]), [cx + 262, cy + g], ...bez([cx + 262, cy + g], [cx + 254, 640], [cx + 160, 668], [cx + 122, 770]), ...bez([cx + 122, 770], [cx + 108, 812], [cx + 60, 822], [cx + g, 806]), [cx + g, 806], ...enc([0, 800], [0, 510], [cx + g - 18, 622], rea, [1, 0])], 0],
    [[...arco(cx - 82, 846, 15, 90, 270, 10), ...arco(cx + 82, 846, 15, -90, 90, 10)], 0],
    [[[cx - 78, 878], [cx + 78, 878], ...bez([cx + 78, 878], [cx + 50, 950], [cx - 50, 950], [cx - 78, 878])], 0]];
  const E = 1.02 / 700, voo = [[1.4, 1, 1.4], [-1.5, .9, .7], [-1.2, -1.1, 1.5], [1.5, -.8, .6], [-.2, -1.6, 1], [.3, -1.8, 1.7]];
  const pl = partes.map(([pt, roxo], i) => {
    const limpo = pt.filter((p, k) => !k || Math.hypot(p[0] - pt[k - 1][0], p[1] - pt[k - 1][1]) > .8);
    const sh = new T.Shape(limpo.map(([x, y]) => new T.Vector2((x - cx) * E, -(y - 590) * E)));
    const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .008, bevelOffset: -.004, bevelThickness: .012, bevelSegments: 4 }),
      new T.MeshStandardMaterial({ color: roxo ? 0x7a45c4 : 0x4fb5b0, roughness: .32, metalness: .15, emissive: roxo ? 0x9a5cf0 : 0x6fe0d9, emissiveIntensity: 0 }));
    m.geometry.translate(0, 0, -.035); m.userData.voo = voo[i]; lamp.add(m); return m;
  });
  const lz = new T.DirectionalLight(0xffffff, 2.4); lz.position.set(-2, 3, 4); cena.add(lz, new T.AmbientLight(0xb9a0ff, .5)); const lz2 = new T.DirectionalLight(0xb98af0, 2); lz2.position.set(3, -1, 1); cena.add(lz2);
  const ct = document.createElement('canvas'); ct.width = ct.height = 256; const c2 = ct.getContext('2d'), gr = c2.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 1], [.12, .72], [.3, .34], [.55, .1], [1, 0]].forEach(([p, a]) => gr.addColorStop(p, `rgba(255,255,255,${a})`)); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 256);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(ct), color: 0x9d7be8, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); halo.position.set(0, .2, -.35); cena.add(halo);

  const falas = [...document.querySelectorAll('.fala')], cobre = (u, t) => { if (!t) return; const a = W / H, b = t.image.width / t.image.height; u.value.set(a < b ? a / b : 1, a < b ? 1 : b / a); };
  const mede = async () => {
    const w = palco.clientWidth, h = palco.clientHeight; if (w === W && Math.abs(h - H) < 2) return;
    const largo = w !== W; W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio, W < 800 ? 2 : 1.6)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); uni.uAsp.value = W / H;
    uni.uCentro.value.set(W / H < .8 ? 0 : W / H * .42, W / H < .8 ? -.25 : .1);
    const m = W / H < .8 ? 'm' : 'd'; if (m !== modo) { modo = m; tex = await carrega(m); }
    if (largo || !pecas) monta(); else monta();
  };

  const mouse = { x: 0, y: 0, f: 0, a: 0 }, vista = { x: 0, y: 0 };
  if (matchMedia('(hover:hover)').matches) palco.addEventListener('pointermove', e => { const q = palco.getBoundingClientRect(); mouse.x = ((e.clientX - q.left) / W * 2 - 1) * W / H; mouse.y = 1 - (e.clientY - q.top) / H * 2; mouse.a = 1; });
  palco.addEventListener('pointerleave', () => { mouse.a = 0; });

  let antes = performance.now(), nasceu = 0;
  const quadro = agora => {
    requestAnimationFrame(quadro); if (!visivel || !pecas) { antes = agora; return; }
    const dt = Math.min(60, Math.max(0, agora - antes)); antes = agora; nasceu += dt;
    s += (alvo - s) * (1 - Math.exp(-dt / 130)); if (Math.abs(alvo - s) < .0005) s = alvo;
    let i = 1; while (i < RITMO.length - 1 && s > RITMO[i][0]) i++; const [x0, y0] = RITMO[i - 1], [x1, y1] = RITMO[i], P = y0 + (y1 - y0) * limita((s - x0) / (x1 - x0));
    const k = Math.min(2, Math.floor(P)), f = P - k;
    uni.uA.value = tex[k]; uni.uB.value = tex[Math.min(2, k + 1)]; cobre(uni.uCa, uni.uA.value); cobre(uni.uCb, uni.uB.value); uni.uF.value = f; uni.uFim.value = k === 2 ? 1 : 0;
    /* entrada: as peças chegam voando e montam a primeira foto */
    if (nasceu < 2200 && s < .3) { uni.uB.value = tex[0]; uni.uCb.value.copy(uni.uCa.value); uni.uF.value = .56 * Math.pow(1 - nasceu / 2200, 2.2); }
    pecas.visible = P < 2.999;
    mouse.f += (mouse.a - mouse.f) * .08; uni.uPtr.value.x += (mouse.x - uni.uPtr.value.x) * .14; uni.uPtr.value.y += (mouse.y - uni.uPtr.value.y) * .14; uni.uPtr.value.z = mouse.f * (f === 0 ? 1 : .3);
    const ciclo = (nasceu - 2600) % 6500; uni.uOnda.value = nasceu > 2600 && ciclo < 2300 ? ciclo / 2300 * 3.4 : -1;
    vista.x += (mouse.x * mouse.f * .05 - vista.x) * .05; vista.y += (mouse.y * mouse.f * .04 - vista.y) * .05;
    const fora = suave(f * (f < 1 ? 1 : 0) * 4) ; cam.position.set(vista.x * fora, vista.y * fora, D); cam.lookAt(0, 0, 0);
    /* lâmpada */
    const l = P - 2; lamp.visible = halo.visible = l > .3;
    if (lamp.visible) {
      const cel = W / H < .8, esc = cel ? Math.min(1, W / H * 1.7) : .92; lamp.scale.setScalar(esc); lamp.position.set(0, cel ? .28 : .1, 0); halo.position.y = lamp.position.y + .06;
      const luz = suave((l - .86) / .14), pulso = 1 + Math.sin(nasceu / 900) * .05 * luz;
      pl.forEach((m, j) => { const t = 1 - Math.pow(1 - limita((l - .38 - j * .025) / .42), 3), o = 1 - t, v = m.userData.voo; m.position.set(v[0] * o, v[1] * o, v[2] * o); m.rotation.set(o * 3.4 * (j % 2 ? 1 : -1), o * 4.2, o * 2); m.scale.setScalar(Math.max(.001, limita(t * 1.6))); m.material.emissiveIntensity = luz * (j ? .62 : .8) * pulso; });
      lamp.rotation.y = Math.sin(nasceu / 1700) * .16 + vista.x * 3; lamp.rotation.x = -vista.y * 2; halo.material.opacity = luz * .85 * pulso; halo.scale.setScalar((2.1 + luz * 1.1) * esc);
    }
    falas.forEach((e, j) => { const [a, b, c, d] = FALAS[j], o = Math.min(a === b ? 1 : suave((s - a) / (b - a)), 1 - suave((s - c) / (d - c))); e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.transform = `translateY(${s < b ? (1 - o) * 40 : (1 - o) * -40}px)`; });
    r.render(cena, cam);
    if (!lona.classList.contains('pronta')) lona.classList.add('pronta');
  };

  await mede(); palco.prepend(lona); html.classList.add('tresd');
  /* sem mudar a página de lugar para quem já rolou ou veio por um link interno */
  const rola = () => { const q = trilha.getBoundingClientRect(); alvo = limita(-q.top / innerHeight, 0, 5.4); visivel = q.bottom > 0; };
  addEventListener('scroll', rola, { passive: true }); rola(); s = alvo; new ResizeObserver(mede).observe(palco);
  if (location.hash && location.hash !== '#inicio') document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' });
  requestAnimationFrame(quadro);
};

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (palco && !calmo) inicia().catch(e => { console.warn('Abertura em 3D indisponível, mantendo a foto.', e); html.classList.remove('tresd'); document.querySelector('.lona')?.remove(); });
