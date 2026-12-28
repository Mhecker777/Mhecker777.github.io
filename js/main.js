(() => {
'use strict';
const root = document.documentElement, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:600px),(max-aspect-ratio:1/1)');
let flat = root.classList.contains('flat'); // телефон: цветные фото без точек, экраны идут подряд
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => clamp((v - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
const DPR = () => Math.min(devicePixelRatio || 1, 2);
const seen = (el, fn, o = {}) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, io)), o); io.observe(el); };
const once = (el, fn, threshold = .35) => seen(el, (on, io) => { if (on) { io.disconnect(); fn(); } }, { threshold });

/* ---------- Язык: русский лежит в разметке, английский рядом в data-en ---------- */
const TR = $$('[data-en]').map(el => [el, 'textContent', el.textContent, el.dataset.en])
  .concat($$('[data-en-alt]').map(el => [el, 'alt', el.alt, el.dataset.enAlt]), $$('[data-en-aria]').map(el => [el, 'ariaLabel', el.getAttribute('aria-label'), el.dataset.enAria]));
const TITLE = [document.title, 'Mark Voronov: AI agents, computer vision, hackathons'];
let en = false; const onLang = [];
const setLang = v => {
  en = v; root.lang = en ? 'en' : 'ru'; document.title = TITLE[+en];
  TR.forEach(([el, k, ru, eng]) => k === 'ariaLabel' ? el.setAttribute('aria-label', en ? eng : ru) : el[k] = en ? eng : ru);
  $$('.lang').forEach(b => { b.textContent = en ? 'Русский' : 'English'; b.lang = en ? 'ru' : 'en'; });
  onLang.forEach(f => f());
};
$$('.lang').forEach(b => b.addEventListener('click', () => { setLang(!en); try { localStorage.lang = en ? 'en' : 'ru'; } catch { } }));

/* ---------- Буквы: слово режется на буквы, ширина каждой закреплена, чтобы толщину можно было менять без скачков ---------- */
const split = el => {
  const word = el.dataset.split ? (en ? el.dataset.splitEn : el.dataset.split) : el.textContent;
  el.textContent = ''; if (!el.dataset.split) { el.setAttribute('role', 'heading'); el.setAttribute('aria-level', 2); el.setAttribute('aria-label', word); }
  const fs = parseFloat(getComputedStyle(el).fontSize) || 100;
  const ls = [...word].map((c, i) => { const s = document.createElement('i'); s.textContent = c; s.style.setProperty('--i', i); el.append(s); return s; });
  const w = ls.map(s => s.offsetWidth ? s.getBoundingClientRect().width : 0);
  ls.forEach((s, i) => { if (w[i]) s.style.width = (w[i] / fs - .025).toFixed(3) + 'em'; });
  return ls;
};

/* ---------- Растр: рисует картинки точками, как в газете ---------- */
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 R,lens,lev;uniform float cell,inv,mx,lr,rev,dark,curt,wob,tm,dpr,lit;uniform vec4 ra,rb,ink,paper,fe;uniform sampler2D ta,tb;
out vec4 o;
const mat2 Q=mat2(.7071,-.7071,.7071,.7071);
vec4 S(sampler2D t,vec4 r,vec2 p,float l){vec2 u=(p-r.xy)/r.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0);return textureLod(t,u,l);}
float T(vec4 c){float L=dot(c.rgb,vec3(.3,.59,.11))/max(c.a,.01);L=clamp((L-lev.x)/(lev.y-lev.x),0.,1.);return inv>.5?L*c.a:1.-L;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  vec4 bg=vec4(0);
  if(curt<R.x+60.*dpr){
    float y=p.y/R.y,e=curt+wob*(sin(y*5.+tm*.9)+.45*sin(y*11.-tm*1.4))*(.35+.65*y),u=(p.x-e)/max(R.x-curt,1.);
    float f=pow(.5+.5*sin(u*30.+.9*sin(y*3.+tm*.5)+.4*sin(tm*.7)),5.);
    float g=.039+(.085*f+.05*exp(-u*26.))*(1.-dark);
    bg=vec4(vec3(g),1)*smoothstep(-.8,.8,p.x-e);
  }
  float d=distance(p,lens),bw=min(R.x,R.y)*.3,near=lr>1.?1.-smoothstep(lr-bw,lr,d):0.;
  vec2 q=Q*p/cell;float s=.5+.25*(cos(6.2832*q.x)+cos(6.2832*q.y));vec2 c=s<.5?floor(q)+.5:floor(q+.5),cp=c*cell*Q;
  float sn=smoothstep(11.,34.,cell/dpr),l=log2(max(cell/3.,1.))*.8;
  vec2 sp=mix(p,cp,sn);
  vec4 A=S(ta,ra,sp,l);float t=T(A),a=A.a;
  if(mx>.001){vec4 B=S(tb,rb,sp,l);float h=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5),m=smoothstep(h*.5,h*.5+.5,mx);t=mix(t,T(B),m);a=mix(a,B.a,m);}
  vec2 v=p/R;
  float fd=smoothstep(0.,max(fe.x,1e-4),v.y)*smoothstep(0.,max(fe.y,1e-4),1.-v.y)*smoothstep(0.,max(fe.z,1e-4),v.x)*smoothstep(0.,max(fe.w,1e-4),1.-v.x);t*=fd;
  t=mix(t,inv>.5?0.:1.,dark);
  float w=min(1.5/cell,.45),k=smoothstep(-w,w,t*(1.+2.*w)-w-s);
  float r=clamp(rev*1.5-p.y/R.y*.5,0.,1.),m=rev>=1.?1.:smoothstep(-w,w,r*(1.+2.*w)-w-s);
  vec4 f=inv>.5?mix(ink,paper,k)*m*a:mix(paper,ink,k)*a*m;
  if(near>0.){float z=smoothstep(-w,w,near*(1.+2.*w)-w-s);vec4 P=S(ta,ra,p,0.);vec3 g=mix(vec3(dot(P.rgb,vec3(.33))),P.rgb,1.12);f=mix(f,vec4(clamp(g*lit,0.,1.),P.a)*fd,z);}
  o=f+bg*(1.-f.a);
}`;
const INK = [.039, .039, .039, 1], PAPER = [1, 1, 1, 1], NONE = [0, 0, 0, 0];
class Dots {
  constructor(box, o = {}) {
    this.box = box; this.items = [...$$('img', box), ...$$('.drawn', box)]; this.tex = new Map();
    this.u = { cell: 6, inv: 0, mx: 0, lr: 0, lens: [-999, -999], rev: 1, dark: 0, curt: 1e5, wob: 0, tm: 0, lit: 1.08, lev: [.04, .86], ink: INK, paper: PAPER, fe: [0, 0, 0, 0], ...o };
    this.a = 0; this.b = 0; this.live = false; this.dirty = true; if (flat) return;
    const cv = this.cv = document.createElement('canvas'); cv.className = 'dots'; cv.setAttribute('aria-hidden', 'true');
    const gl = this.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const pr = this.pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return; } gl.attachShader(pr, sh); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); this.loc = n => (this.locs ??= {})[n] ??= gl.getUniformLocation(pr, n);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.disable(gl.BLEND);
    cv.addEventListener('webglcontextlost', () => { this.ok = false; box.classList.remove('on'); });
    box.append(cv); this.ok = true;
    new ResizeObserver(() => this.size()).observe(box);
    seen(box, on => { this.live = on; if (on) { this.dirty = true; wake(); } }, { rootMargin: '10% 0px' });
    all.push(this);
  }
  size() { const d = DPR(), w = Math.round(this.box.clientWidth * d), h = Math.round(this.box.clientHeight * d); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.rects = null; this.dirty = true; wake(); }
  rect(i) {
    this.rects ??= []; if (this.rects[i]) return this.rects[i];
    const el = this.items[i], b = this.box.getBoundingClientRect(), r = el.getBoundingClientRect(), d = DPR(); if (!r.width) return [0, 0, 1, 1];
    let x = r.left - b.left, y = r.top - b.top, w = r.width, h = r.height; const cs = getComputedStyle(el), nw = el.naturalWidth || el.width, nh = el.naturalHeight || el.height;
    if (cs.objectFit === 'cover' && nw) { const k = Math.max(w / nw, h / nh), [px, py] = cs.objectPosition.split(' ').map(v => parseFloat(v) / 100), W = nw * k, H = nh * k; x += (w - W) * px; y += (h - H) * py; w = W; h = H; }
    return this.rects[i] = [x * d, y * d, w * d, h * d];
  }
  load(i) {
    const el = this.items[i], gl = this.gl; let t = this.tex.get(el);
    if (el.tagName === 'IMG' && (!el.complete || !el.naturalWidth)) { if (el.loading === 'lazy') el.loading = 'eager'; if (!el.dataset.w) { el.dataset.w = 1; el.addEventListener('load', () => { this.rects = null; this.dirty = true; wake(); }); } return null; }
    const src = el.currentSrc || 'c';
    if (!t || t.src !== src || el.draw) {
      const first = !t; t ??= { id: gl.createTexture() }; t.src = src; this.tex.set(el, t); gl.bindTexture(gl.TEXTURE_2D, t.id);
      if (el.draw) el.draw(performance.now() / 1000);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); } catch { this.ok = false; this.cv.remove(); return null; }
      if (first || !el.draw) { for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, el.draw ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); }
      if (!el.draw) gl.generateMipmap(gl.TEXTURE_2D); this.rects = null;
    }
    return t;
  }
  draw() {
    if (!this.ok || !this.live || !this.cv.width) return;
    const { gl, u } = this, A = this.load(this.a), B = this.b === this.a ? A : this.load(this.b); if (!A) return;
    const d = DPR(); gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.id); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (B || A).id); gl.activeTexture(gl.TEXTURE0);
    const one = (n, v) => gl.uniform1f(this.loc(n), v);
    gl.uniform1i(this.loc('ta'), 0); gl.uniform1i(this.loc('tb'), 1);
    gl.uniform2f(this.loc('R'), this.cv.width, this.cv.height); gl.uniform2f(this.loc('lens'), u.lens[0] * d, u.lens[1] * d); gl.uniform2f(this.loc('lev'), ...u.lev);
    for (const n of ['cell', 'lr', 'curt', 'wob']) one(n, u[n] * d);
    for (const n of ['inv', 'rev', 'dark', 'tm', 'lit']) one(n, u[n]); one('mx', B ? u.mx : 0); one('dpr', d);
    for (const [n, v] of [['ra', this.rect(this.a)], ['rb', this.rect(B ? this.b : this.a)], ['ink', u.ink], ['paper', u.paper], ['fe', u.fe]]) gl.uniform4f(this.loc(n), ...v);
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.dirty = false;
    if (!this.shown) { this.shown = true; this.box.classList.add('on'); this.ready?.(); }
  }
}

/* ---------- Один общий цикл кадров: спит, когда рисовать нечего ---------- */
const all = [], steps = []; let hold = false, raf = 0, was = 0, dt = 1 / 60;
const ease = rate => 1 - Math.exp(-dt * rate); // одинаково плавно и на 60, и на 120 герцах
const wake = () => { raf ||= requestAnimationFrame(tick); };
const tick = now => { raf = 0; if (hold) return; dt = clamp((now - was) / 1000, .004, .12); was = now; let go = false; for (const s of steps) go = s(now) || go; for (const d of all) if (d.live && (d.dirty || d.busy)) { d.draw(); go = go || d.busy; } if (go) wake(); };
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { all.forEach(d => { d.rects = null; d.dirty = true; }); wake(); });

/* Проявка: цвет заливает фото целиком от точки касания и так же уходит обратно.
   Мышкой навести, пальцем нажать; один раз фото проявляется само */
const bloom = (dots, zone, o = {}) => {
  const B = { v: 0, to: 0, x: 0, y: 0, own: false, t: 0 }, spot = o.spot || [.5, .4];
  const far = () => { const w = dots.box.clientWidth, h = dots.box.clientHeight, x = Math.max(B.x, w - B.x), y = Math.max(B.y, h - B.y); return Math.hypot(x, y) + Math.min(w, h) * .31; };
  const set = (on, e) => { if (!!B.to === on) return; const b = dots.box.getBoundingClientRect(); if (e) { B.x = e.clientX - b.left; B.y = e.clientY - b.top; } B.to = +on; wake(); };
  const over = e => { const r = dots.rect(o.item || 0), b = dots.box.getBoundingClientRect(), d = DPR(), x = (e.clientX - b.left) * d - r[0], y = (e.clientY - b.top) * d - r[1]; return x > r[2] * (o.pad || 0) && x < r[2] * (1 - (o.pad || 0)) && y > 0 && y < r[3]; };
  zone.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const on = over(e); if (on) B.own = true; if (B.own) set(on, e); }, { passive: true });
  zone.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && B.own) set(false, e); });
  zone.addEventListener('click', e => { if (matchMedia('(hover:hover)').matches || e.target.closest('a,button') || !over(e)) return; B.own = true; set(!B.to, e); });
  return (now, on) => { // on: фото на месте, можно проявлять
    if (!on) { B.t = 0; B.to = 0; }
    else if (!B.own) { B.t ||= now; const t = (now - B.t) / 1000, a = o.after ?? .9, hold = o.hold ?? 3.2; if (!B.to && t > a && t < a + hold) { const r = dots.rect(o.item || 0), d = DPR(); B.x = (r[0] + r[2] * spot[0]) / d; B.y = (r[1] + r[3] * spot[1]) / d; B.to = 1; } else if (B.to && t > a + hold) B.to = 0; }
    B.v = clamp(B.v + (B.to ? 1 : -1) * dt / (on ? 1.1 : .35));
    dots.u.lens = [B.x, B.y]; dots.u.lr = B.v ? far() * (B.v * B.v * (3 - 2 * B.v)) : 0;
  };
};

/* ---------- Первый экран ---------- */
const hero = $('#hero'), me = $('#hero-screen img');
let last = [], first = [];
const heroDots = new Dots($('#hero-screen'), { rev: calm ? 1 : 0, curt: calm ? innerWidth * .71 : -40, wob: 0, lev: [.03, .8] });
const heroBloom = bloom(heroDots, hero, { spot: [.33, .22], pad: .12, after: 2.1 }), heroStage = $('.stage'), heroBtn = $('.hero-btn');
let hp = 0, t0 = 0, heroOn = true, lastHp = 0, sway = 0;
const heroRest = () => innerWidth * (small.matches ? .64 : .71);
seen(hero, on => { heroOn = on; if (on) wake(); });
heroDots.busy = !calm;
steps.push(now => {
  if (flat || !heroOn || !heroDots.ok) return false;
  const W = innerWidth, run = (hero.offsetHeight - heroStage.offsetHeight) * .95, goal = calm ? 0 : clamp(scrollY / Math.max(run, 1)), u = heroDots.u;
  hp += (goal - hp) * ease(small.matches ? 22 : 8.5); if (Math.abs(goal - hp) < .0004) hp = goal;
  const v = hp - lastHp; lastHp = hp; sway += (Math.min(Math.abs(v) / dt * 15, 26) - sway) * ease(6);
  if (!t0 && heroDots.shown) t0 = now;
  const T = calm ? 9 : t0 ? (now - t0) / 1000 : 0, open = 1 - Math.pow(1 - part(T, .15, 1.45), 4);
  const shut = soft(part(hp, 0, .5)), rest = heroRest();
  u.curt = -40 + (rest + 40) * open; u.curt += (-60 - u.curt) * shut;
  u.wob = (small.matches ? 5 : 9) + sway + 16 * Math.sin(Math.PI * open) + 14 * Math.sin(Math.PI * shut);
  u.tm = calm ? 0 : now / 1000; u.rev = calm ? 1 : part(T, .35, 1.7);
  const z = part(hp, .42, .96), base = small.matches ? 4.4 : clamp(W / 250, 5, 8);
  u.cell = base * Math.pow(small.matches ? 26 : 34, z * z); u.dark = soft(part(hp, .74, .97));
  if (!calm) heroBloom(now, hp < .36 && T > .2); heroBtn.classList.toggle('off', hp > .6);
  if (!calm) (small.matches ? first.concat(last) : last).forEach((s, i, l) => { const o = i / l.length * .13, q = soft(part(hp, .5 + o, .76 + o)); s.style.fontWeight = Math.round(900 - 800 * q); s.style.transform = q ? `translateY(${(-q * q * 26).toFixed(2)}%)` : ''; s.style.opacity = 1 - part(hp, .74 + o, .82 + o); });
  heroDots.dirty = true; return true;
});

/* ---------- FruitLens: сканер едет по фото, рамки возвращают фруктам цвет ---------- */
const FRUIT = {
  trick: { boxes: [[12.4, 48.2, 19.8, 26.1], [34.1, 50.2, 18.1, 24.6], [72.0, 46.3, 24.1, 31.2]], ru: ['Третий слева помидор. Модель его не тронула.', 'Три яблока и помидор на подоконнике'], en: ['The third one from the left is a tomato. The model left it alone.', 'Three apples and a tomato on a windowsill'] },
  dark: { boxes: [[33.6, 5.3, 29.1, 30.0], [59.5, 2.1, 26.4, 29.7], [15.6, 25.7, 27.8, 33.1], [53.3, 18.7, 30.8, 41.0], [19.5, 29.5, 49.8, 68.4]], ru: ['Почти без света, и всё равно нашлись все пять.', 'Пять яблок почти в полной темноте'], en: ['Almost no light, and it still found all five.', 'Five apples in near darkness'] },
  light: { boxes: [[33.7, 1.5, 27.4, 37.2], [58.7, 1.4, 27.1, 35.5], [13.8, 22.4, 27.0, 31.6], [44.9, 26.4, 28.5, 39.2], [8.8, 44.0, 40.2, 54.4]], ru: ['Те же пять яблок при свете.', 'Пять яблок на старом стуле'], en: ['The same five apples in good light.', 'Five apples on an old chair'] },
};
{
  const photo = $('#photo'), box = $('#fruit-screen'), sweep = $('#sweep'), boxes = $('#boxes'), num = $('#num');
  const imgs = { trick: $('img', box) };
  const url = n => small.matches ? `img/m/fruit-${n}.webp?v=2` : `img/fruit-${n}.webp`;
  for (const n of ['dark', 'light']) { const im = new Image(); im.decoding = 'async'; im.alt = ''; im.hidden = false; imgs[n] = im; im.dataset.lazy = url(n); im.loading = 'lazy'; box.append(im); im.src = url(n); }
  const names = Object.keys(FRUIT), dots = new Dots(box, { cell: 7, lev: [.02, .82] }); let shot = 'trick', ride = 0, x = 100;
  const plain = () => names.forEach(n => imgs[n].style.opacity = n === shot ? 1 : 0); plain();
  const at = v => {
    x = v; photo.style.setProperty('--x', v); let n = 0;
    [...boxes.children].forEach((el, i) => { const [bx, , bw] = FRUIT[shot].boxes[i], on = v >= bx + bw * .5; el.classList.toggle('on', on); n += on; });
    if (num.textContent !== '' + n) { num.textContent = n; unit(); if (!calm) num.animate([{ transform: 'translateY(-12%) scaleY(1.25)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }); }
  };
  const unit = () => { const n = +num.textContent; $('#unit').textContent = en ? (n === 1 ? 'apple' : 'apples') : n === 1 ? 'яблоко' : n > 1 && n < 5 ? 'яблока' : 'яблок'; };
  const say = () => { const f = FRUIT[shot][en ? 'en' : 'ru']; unit(); $('#note').textContent = f[0]; imgs.trick.alt = f[1]; $$('span', boxes).forEach(s => s.textContent = en ? 'apple' : 'яблоко'); };
  const build = () => {
    boxes.textContent = ''; const src = url(shot);
    FRUIT[shot].boxes.forEach(([l, t, w, h]) => { const d = document.createElement('div'); d.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%;background-image:url(${src});background-size:${1e4 / w}% ${1e4 / h}%;background-position:${l / (100 - w) * 100}% ${t / (100 - h) * 100}%`; d.append(document.createElement('span')); boxes.append(d); });
    say();
  };
  const stop = () => { cancelAnimationFrame(ride); ride = 0; };
  const roll = () => { stop(); if (calm) return at(100); const t = performance.now(), f = now => { const k = clamp((now - t) / 2600); at(k < .5 ? 200 * k * k : 100 - 200 * (1 - k) * (1 - k)); sweep.value = x; ride = k < 1 ? requestAnimationFrame(f) : 0; }; at(0); ride = requestAnimationFrame(f); };
  $('#picks').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const next = b.dataset.shot;
    $$('#picks button').forEach(o => o.setAttribute('aria-pressed', o === b));
    dots.a = names.indexOf(shot); dots.b = names.indexOf(next); shot = next; plain(); build(); at(0);
    if (calm || !dots.ok) { dots.a = dots.b; dots.dirty = true; wake(); return roll(); }
    dots.u.mx = 0; morph(dots, 700); setTimeout(roll, 420);
  });
  sweep.addEventListener('input', () => { stop(); at(+sweep.value); });
  sweep.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { stop(); const r = photo.getBoundingClientRect(); at(clamp((e.clientX - r.left) / r.width * 100, 0, 100)); sweep.value = x; } });
  onLang.push(say); build(); at(100); if (!calm) { at(0); once(photo, roll, .45); }
}
/* Точки одной картинки перерастают в точки другой */
function morph(d, ms, done) { const t = performance.now(), f = now => { const k = clamp((now - t) / ms); d.u.mx = soft(k); d.dirty = true; wake(); if (k < 1) d.m = requestAnimationFrame(f); else { d.a = d.b; d.u.mx = 0; done?.(); } }; cancelAnimationFrame(d.m); d.m = requestAnimationFrame(f); }

/* ---------- Довод: лупа по договору ---------- */
{
  const paper = $('#paper'), sheet = $('#sheet'), stamp = $('#stamp'), x = sheet.cloneNode(true), rim = document.createElement('span'), found = new Set();
  x.removeAttribute('id'); x.classList.add('xray'); x.setAttribute('aria-hidden', 'true'); rim.className = 'rim'; rim.setAttribute('aria-hidden', 'true'); sheet.after(rim, x);
  const src = $$('[data-en]', sheet), dst = $$('[data-en]', x); const same = () => src.forEach((s, i) => dst[i].textContent = s.textContent); onLang.push(same);
  const marks = $$('mark', sheet), R = () => small.matches ? 38 : 46; let cy = 0, r = 0, my = null, live = false, t0 = 0;
  const hit = f => { if (found.has(f)) return; found.add(f); $$(`[data-find=${f}]`).forEach(e => e.classList.add('on')); if (found.size === 3) setTimeout(() => stamp.classList.add('on'), calm ? 0 : 450); };
  if (calm) { ['a', 'b', 'c'].forEach(hit); rim.hidden = true; }
  paper.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') my = e.clientY; }, { passive: true }); paper.addEventListener('pointerleave', () => { my = null; t0 = 0; });
  if (!calm) {
    seen(paper, on => { live = on; wake(); });
    steps.push(now => { // мышкой полосу можно вести, на телефоне она едет вместе с прокруткой, иначе читает сама
      if (!live) { t0 = 0; return false; }
      const b = paper.getBoundingClientRect(), h = b.height, old = cy; let to, size = R();
      if (my !== null) to = my - b.top;
      else if (small.matches) { const p = part(b.top, innerHeight * .72, innerHeight * .5 - h * .82); to = h * p; if (p > .97 || !p) size = 0; }
      else { if (b.top > innerHeight * .55) return false; t0 ||= now; to = h * (.5 - .5 * Math.cos((now - t0) / 1000 * .95)); }
      to = clamp(to, R(), h - R()); cy += (to - cy) * ease(my !== null ? 16 : 9); r += (size - r) * ease(6);
      paper.style.setProperty('--y', cy.toFixed(1) + 'px'); paper.style.setProperty('--r', r.toFixed(1) + 'px');
      marks.forEach(m => { if (found.has(m.dataset.find)) return; const q = m.getBoundingClientRect(), y = (q.top + q.bottom) / 2 - b.top; if (y > Math.min(old, cy) - r * .5 && y < Math.max(old, cy) + r * .5) hit(m.dataset.find); });
      return true;
    });
  }
}

/* ---------- Афиши: у каждой своя маленькая анимация ---------- */
{
  const wall = $('#posters'), posters = $$('.poster', wall); posters.forEach((p, i) => p.style.setProperty('--i', i));
  if (!calm) { wall.classList.add('hang'); once(wall, () => { wall.classList.add('go'); wall.classList.remove('hang'); setTimeout(() => wall.classList.remove('go'), 1300); }, .25); }
  // Глаза кавычки следят за мышкой
  const pupils = $$('.pupil', wall), q = $('.p-ready svg');
  addEventListener('pointermove', e => { const b = q.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const a = Math.atan2(e.clientY - (b.top + b.height * .41), e.clientX - (b.left + b.width / 2)); pupils.forEach(p => p.style.transform = `translate(${(Math.cos(a) * 11).toFixed(1)}px,${(Math.sin(a) * 11).toFixed(1)}px)`); }, { passive: true });
  // Звёздная карта: красные навыки держатся на одном человеке
  const P = [[40, 60], [104, 28], [170, 74], [248, 44], [70, 138], [138, 158], [214, 132], [268, 190], [44, 232], [112, 252], [186, 232], [246, 270]], LN = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [2, 5], [5, 6], [6, 7], [5, 9], [9, 10], [10, 6], [2, 6]], lone = [3, 7, 8, 11], NS = 'http://www.w3.org/2000/svg', sky = $('#stars');
  const add = (n, o) => { const e = document.createElementNS(NS, n); for (const k in o) e.setAttribute(k, o[k]); sky.append(e); return e; };
  LN.forEach(([a, b], i) => { add('line', { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], pathLength: 1 }).style.transitionDelay = i * 70 + 'ms'; });
  P.forEach(([x, y], i) => { const l = lone.includes(i); if (l) add('circle', { cx: x, cy: y, r: 15, class: 'halo' }).style.animationDelay = -i * .37 + 's'; add('circle', { cx: x, cy: y, r: l ? 10 : 6 + i % 3 * 3, class: l ? 'lone' : '' }); });
  const show = () => sky.classList.add('on'); calm ? show() : once(sky, () => setTimeout(show, 700)); sky.closest('.poster').addEventListener('pointerenter', () => { if (calm) return; sky.classList.remove('on'); sky.getBoundingClientRect(); requestAnimationFrame(show); });
  // Сетка отделений: точка растёт там, где тратят лишнее
  const cv = $('#grid'), c = cv.getContext('2d'); let live = false; const HOT = [[2, 2], [5, 4], [3, 6], [6, 1]];
  const paint = now => {
    const d = DPR(), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); const n = 8, s = w / n, m = Math.floor(h / s), t = now / 1000, cur = Math.floor(t / 2.4) % HOT.length, f = t / 2.4 % 1, up = Math.sin(Math.PI * clamp(f * 1.15)), [hx, hy] = [HOT[cur][0], HOT[cur][1] % m];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const hot = i === hx && j === hy, far = Math.hypot(i - hx, j - hy), r = hot ? s * (.2 + .75 * up) : s * (.13 + .07 * Math.sin(i * 1.7 + j * 2.3 + t)) * (1 - .75 * up * clamp(1.7 - far)); c.fillStyle = hot ? '#e3182a' : '#fff'; c.beginPath(); c.arc((i + .5) * s, (j + .5) * s + (h - m * s) / 2, Math.max(r, .5), 0, 7); c.fill(); }
  };
  seen(cv, on => { live = on; if (on) { paint(performance.now()); wake(); } }); if (!calm) steps.push(now => { if (live) paint(now); return live; });
  new ResizeObserver(() => paint(calm ? 1200 : performance.now())).observe(cv);

}

/* ---------- Окна: карточка проекта и диплом выезжают снизу целиком, страница под ними замирает, чтобы ничего не дёргалось ---------- */
const drawer = (box, before) => {
  let moving = false; box.tabIndex = -1;
  const slide = async show => {
    if (calm) return;
    moving = true;
    const way = innerHeight - box.getBoundingClientRect().top + 10, o = { duration: show ? 520 : 300, easing: show ? 'cubic-bezier(.2,.9,.25,1)' : 'cubic-bezier(.5,0,.9,.5)', fill: 'both' };
    const down = { transform: `translateY(${way}px)` }, up = { transform: 'none' }, off = { opacity: 0 }, lit = { opacity: 1 };
    const a = [box.animate(show ? [down, up] : [up, down], o)];
    try { a.push(box.animate(show ? [off, lit] : [lit, off], { ...o, easing: 'linear', pseudoElement: '::backdrop' })); } catch { }
    await a[0].finished.catch(() => { });
    if (!show) box.close();
    a.forEach(x => x.cancel()); moving = false;
  };
  const open = async p => {
    if (moving || box.open) return;
    moving = true; await Promise.race([before(p), new Promise(r => setTimeout(r, 350))]);
    const bar = innerWidth - root.clientWidth; root.style.overflow = 'hidden'; if (bar) document.body.style.paddingRight = bar + 'px'; hold = true;
    box.showModal(); box.scrollTop = 0; box.focus({ preventScroll: true }); moving = false; await slide(true);
  };
  const shut = async () => { if (moving || !box.open) return; await slide(false); if (box.open) box.close(); };
  box.addEventListener('close', () => { root.style.overflow = document.body.style.paddingRight = ''; hold = false; wake(); });
  $('.shut', box).addEventListener('click', shut); box.addEventListener('click', e => { if (e.target === box) shut(); }); box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  return open;
};
{
  const box = $('#more-box'), shots = $$('.shot img', box), film = $('video', box), wall = $('#posters');
  const load = im => im.ready ??= (im.loading = 'eager', im.decode().catch(() => { }).then(() => im.classList.add('in')));
  seen(wall, (on, io) => { if (on) { io.disconnect(); shots.forEach(load); film.preload = 'auto'; } }, { rootMargin: '150% 0px' });
  const open = drawer(box, p => {
    const card = $(`[data-card=${p.dataset.open}]`, box), im = $('.shot img', card);
    $$('article', box).forEach(a => { a.classList.toggle('on', a === card); if (a === card) $('h3', a).id = 'box-title'; else $('h3', a).removeAttribute('id'); });
    if (!im && !calm) { film.currentTime = 0; film.play().catch(() => { film.controls = true; }); }
    return im ? load(im) : 0;
  });
  if (calm) film.controls = true; else film.addEventListener('click', () => film.paused ? film.play() : film.pause());
  box.addEventListener('close', () => film.pause());
  $$('.poster', wall).forEach(p => p.addEventListener('click', () => open(p)));
}
{ // Дипломы листаются кнопками, стрелками и пальцем
  const box = $('#proof-box'), pic = $('#proof-pic'), name = $('#proof-name'), rows = [
    ['nto', 'Победитель НТО, 2026', 'Winner, National Technology Olympiad, 2026'], ['dok', 'Лучший докладчик, 2025', 'Best speaker, 2025'], ['opp', 'Лучший оппонент, 2026', 'Best opponent, 2026'], ['atom', 'AtomAI Hack, II степень, 2026', 'AtomAI Hack, second degree, 2026'],
    ['alisa', 'Хакатон Алисы, второе место, 2023', 'Alice hackathon, second place, 2023'], ['hod', '«Ход мысли», первое место, 2025', 'Khod Mysli, first place, 2025'], ['start', '«Научный старт», II степень, 2026', 'Nauchny Start, second degree, 2026'], ['sib', 'Сибирский турнир физиков, 2025', "Siberian Physicists' Tournament, 2025"]]; let n = 0, x0 = null;
  const src = i => `img/d/${rows[(i + rows.length) % rows.length][0]}.webp`;
  const put = i => { n = (i + rows.length) % rows.length; pic.src = src(n); const t = rows[n][en ? 2 : 1]; name.innerHTML = `${t} <span>${n + 1} ${en ? 'of' : 'из'} ${rows.length}</span>`; pic.alt = (en ? 'Diploma: ' : 'Диплом: ') + t; return pic.decode().catch(() => { }); };
  const turn = async d => { await put(n + d); if (!calm) pic.animate([{ transform: `translateX(${d * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }); new Image().src = src(n + d); };
  const open = drawer(box, () => { new Image().src = src(1); return put(0); });
  $('#proofs').addEventListener('click', () => open()); $$('.turn', box).forEach(b => b.addEventListener('click', () => turn(+b.dataset.step)));
  box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) turn(d); });
  pic.draggable = false; $('.frame', box).addEventListener('pointerdown', e => x0 = e.clientX);
  $('.frame', box).addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) turn(d < 0 ? 1 : -1); }, { passive: true });
}

/* ---------- Победы: каждая строка набрана во всю ширину, как в старых афишах ---------- */
const squad = new Dots($('#team-screen'), { cell: 7, ink: INK, paper: NONE, lev: [.02, .62], fe: [.12, .22, 0, 0] });
if (squad.ok && !calm) {
  const L = bloom(squad, $('#squad'), { spot: [.42, .4], after: .5 });
  squad.busy = true; steps.push(now => { if (flat || !squad.live) return false; const r = squad.box.getBoundingClientRect(); L(now, r.top < innerHeight * .4 && r.bottom > innerHeight * .15); squad.dirty = true; return true; });
}
const fits = $$('.fit');
const fit = () => {
  fits.forEach(b => { const row = b.parentElement.clientWidth; b.style.transform = ''; b.style.fontSize = '100px'; const w = b.getBoundingClientRect().width; const fs = row / w * 100; b.style.fontSize = (flat ? Math.min(fs, 150) : fs).toFixed(2) + 'px'; });
};
if (!calm) {
  const pos = fits.map(() => 1);
  steps.push(() => {
    if (flat) return false; let go = false;
    fits.forEach((b, i) => { const r = b.parentElement.getBoundingClientRect(); if (r.top > innerHeight * 1.3 || r.bottom < -200) return; const g = 1 - part(r.top, innerHeight * 1.02, innerHeight * .62), goal = g * g, v = pos[i] += (goal - pos[i]) * ease(11); if (Math.abs(goal - v) > .001) go = true; b.style.transform = v > .001 ? `translateX(${((i % 2 ? 1 : -1) * v * 70).toFixed(2)}vw)` : ''; });
    return go;
  });
}

/* ---------- История: четыре картинки, точки одной перерастают в другую ---------- */
const path = $('.path'), beats = $$('#beats li'), pips = $$('#pips i'), ps = $('#path-screen');
const drawn = fn => { const c = document.createElement('canvas'); c.className = 'drawn'; c.width = 640; c.height = 480; const x = c.getContext('2d'); c.draw = t => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, 640, 480); x.fillStyle = x.strokeStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 0; fn(x, t); }; return c; };
const wave = drawn((x, t) => { // голос
  const off = small.matches ? 0 : 60; for (let i = 0; i < 21; i++) { const k = (i - 10) / 10, a = Math.abs(Math.sin(t * 2.6 + i * .9) * .55 + Math.sin(t * 4.1 - i * 1.7) * .45), h = 14 + 210 * (1 - k * k) * (.18 + .82 * a), X = 320 + off + k * (small.matches ? 150 : 215); const g = x.createLinearGradient(0, 230 - h, 0, 230 + h); g.addColorStop(0, '#444'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#444'); x.fillStyle = g; x.beginPath(); x.roundRect(X - 7, 215 - h / 2, 14, h, 7); x.fill(); } });
const atom = drawn((x, t) => { // атом
  const X = small.matches ? 320 : 410, Y = small.matches ? 215 : 222, r = small.matches ? 128 : 146; const g = x.createRadialGradient(X - 10, Y - 10, 2, X, Y, 44); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#ccc'); g.addColorStop(1, '#000'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, 44, 0, 7); x.fill();
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t * .12; x.save(); x.translate(X, Y); x.rotate(a); x.strokeStyle = '#8a8a8a'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, r, r * .36, 0, 0, 7); x.stroke(); const e = t * (1.5 + i * .3) + i * 2; for (let j = 0; j < 9; j++) { const q = e - j * .07; x.globalAlpha = 1 - j / 9; x.fillStyle = '#fff'; x.beginPath(); x.arc(Math.cos(q) * r, Math.sin(q) * r * .36, 15 - j, 0, 7); x.fill(); } x.restore(); } });
ps.append(wave, atom);
const story = new Dots(ps, { inv: 1, cell: 8, ink: NONE, paper: PAPER, lev: [.12, .95], fe: [.07, .3, 0, 0] });
const ORDER = [0, 2, 3, 1], shotOf = i => ORDER[i]; let beat = -1;
const turn = i => {
  if (i === beat) return; const was = beat; beat = i; beats.forEach((b, j) => b.classList.toggle('on', j === i)); pips.forEach((b, j) => b.classList.toggle('on', j === i));
  if (!story.ok) { story.items.forEach((el, j) => el.style.opacity = j === shotOf(i) ? 1 : 0); return; }
  story.b = shotOf(i); if (was < 0) { story.a = story.b; story.dirty = true; } else { if (story.u.mx > .5) story.a = shotOf(was); morph(story, 900); }
};
if (!calm) {
  const L = bloom(story, $('.path-stage'), { item: 1, spot: [.49, .45], after: .35, hold: 1e4 });
  const stage = $('.path-stage');
  story.busy = true;
  steps.push(now => { if (flat) return false; const r = path.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return false; turn(clamp(Math.floor(-r.top / (r.height - stage.offsetHeight) * 4.15), 0, 3)); if (small.matches) story.u.cell = 5; else story.u.cell = 8; L(now, beat === 3 && story.a === 1); story.dirty = true; return true; });
}

/* ---------- Конец: стою, смотрю на часы, жду ---------- */
const endDots = new Dots($('#end-screen'), { lev: [.1, .92], rev: calm ? 1 : 0 });
if (endDots.ok && !calm) { let s = 0; endDots.busy = true; const L = bloom(endDots, $('#contact'), { spot: [.5, .2], pad: .1, after: 1.5 }); steps.push(now => { if (flat || !endDots.live) return false; const r = $('#contact').getBoundingClientRect(); if (!s && r.top < innerHeight * .55) s = now; endDots.u.rev = s ? part(now - s, 0, 1300) : 0; endDots.u.cell = small.matches ? 4.4 : clamp(innerWidth / 250, 5, 8); L(now, !!s && r.top < innerHeight * .6); endDots.dirty = true; return true; }); }

/* ---------- Высота экранов: нужна, чтобы прошлый экран встал ровно, когда следующий начинает его закрывать ---------- */
{ const ro = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--h', e.target.offsetHeight + 'px'))); $$('.pin>section').forEach(el => ro.observe(el)); }

/* ---------- Быстрое меню: появляется после первого экрана и уходит у контактов ---------- */
{
  const dock = $('#dock'); let up = null; const end = $('#contact');
  steps.push(() => { const v = scrollY > hero.offsetHeight - innerHeight * (flat ? .6 : 1.2) && end.getBoundingClientRect().top > innerHeight * .75; if (v !== up) { up = v; dock.classList.toggle('up', v); dock.inert = !v; } return false; });
}
/* Цвет полоски браузера на телефоне под цвет экрана */
{ const tc = $('meta[name=theme-color]'), S = ['.fruit', '.dovod', '.wall', '.skills', '.wins', '.path', '.end'].map(q => $(q)); let was = ''; steps.push(() => { let c = 'rgb(255, 255, 255)'; for (const el of S) if (el.getBoundingClientRect().top < 60) c = getComputedStyle(el).backgroundColor; if (c !== was) tc.content = was = c; return false; }); }
/* Окно сузили или планшет повернули стоймя: переходим на телефонный вид, обратно он вернётся после перезагрузки */
small.addEventListener('change', () => {
  if (flat || !small.matches) return;
  flat = true; root.classList.add('flat'); all.forEach(d => { d.ok = d.busy = false; d.box.classList.remove('on'); });
  $$('.beats .big').forEach(b => { const w = b.getAttribute('aria-label'); if (w) b.textContent = w; }); fit(); wake();
});

/* ---------- Старт ---------- */
const letters = () => { first = split($('.first')); last = split($('.last')); split($('.wait')); if (!calm && !flat) $$('.beats .big').forEach(split); fit(); wake(); };
onLang.push(letters);
addEventListener('resize', fit);
let want = 'ru'; try { want = localStorage.lang || 'ru'; } catch { }
const q = new URLSearchParams(location.search).get('lang'); if (q) want = q;
document.fonts.load('900 100px "Noto Serif Display"', want === 'en' ? 'Mark' : 'Марк').catch(() => { }).then(() => { want === 'en' ? setLang(true) : letters();
  if (!calm && scrollY < 40) first.concat(last).forEach((s, i) => s.animate([{ transform: 'translateY(118%)', fontWeight: 100 }, { transform: 'none', fontWeight: 900 }], { duration: 1050, delay: 120 + i * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); });
document.fonts.ready.then(fit); wake();
})();
