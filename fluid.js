// Расчёт жидкости на видеокарте: скорость, давление, вихри и перенос краски.
// Единица длины — высота экрана, поэтому картинка одинакова на любом размере.
import { open, FULL, HEAD, toCanvas } from './gl.js';

const NEAR = 'uniform sampler2D v;uniform vec2 px;\n#define L texture(v,uv-vec2(px.x,0.0))\n#define R texture(v,uv+vec2(px.x,0.0))\n#define B texture(v,uv-vec2(0.0,px.y))\n#define T texture(v,uv+vec2(0.0,px.y))\n';
// Плавная выборка (Катмулл — Ром): краска не расплывается от тысяч переносов
const CUBIC = `vec4 cubic(sampler2D s, vec2 p, vec2 size) {
  vec2 q = p * size - 0.5, f = fract(q), i = floor(q) + 0.5;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w = w1 + w2;
  vec2 a = (i - 1.0) / size, b = (i + w2 / w) / size, c = (i + 2.0) / size;
  vec4 r = texture(s, vec2(b.x, a.y)) * w.x * w0.y + texture(s, vec2(a.x, b.y)) * w0.x * w.y + texture(s, b) * w.x * w.y + texture(s, vec2(c.x, b.y)) * w3.x * w.y + texture(s, vec2(b.x, c.y)) * w.x * w3.y;
  return max(r / (w.x * w0.y + w0.x * w.y + w.x * w.y + w3.x * w.y + w.x * w3.y), 0.0);
}
`;
const SHADERS = {
  copy: 'uniform sampler2D a;void main(){color=texture(a,uv);}',
  scale: 'uniform sampler2D a;uniform float k;void main(){color=texture(a,uv)*k;}',
  curl: NEAR + 'void main(){color=vec4(0.5*((R.y-L.y)-(T.x-B.x)),0,0,1);}',
  swirl: NEAR + `uniform sampler2D c;uniform float force,dt;void main(){
    float l=abs(texture(c,uv-vec2(px.x,0)).x),r=abs(texture(c,uv+vec2(px.x,0)).x),b=abs(texture(c,uv-vec2(0,px.y)).x),t=abs(texture(c,uv+vec2(0,px.y)).x);
    vec2 n=vec2(t-b,l-r);n/=length(n)+1e-4;
    color=vec4(clamp(texture(v,uv).xy+n*force*texture(c,uv).x*dt,-12.0,12.0),0,1);}`,
  divergence: NEAR + `void main(){vec2 m=texture(v,uv).xy;float l=L.x,r=R.x,b=B.y,t=T.y;
    if(uv.x<px.x)l=-m.x;if(uv.x>1.0-px.x)r=-m.x;if(uv.y<px.y)b=-m.y;if(uv.y>1.0-px.y)t=-m.y;
    color=vec4(0.5*(r-l+t-b),0,0,1);}`,
  pressure: NEAR + 'uniform sampler2D d;void main(){color=vec4((L.x+R.x+B.x+T.x-texture(d,uv).x)*0.25,0,0,1);}',
  gradient: NEAR + 'uniform sampler2D w;void main(){color=vec4(texture(w,uv).xy-0.5*vec2(R.x-L.x,T.x-B.x),0,1);}',
  advect: 'uniform sampler2D v,a;uniform float dt,ratio,fade;void main(){vec2 p=uv-dt*texture(v,uv).xy*vec2(1.0/ratio,1.0);color=texture(a,p)/(1.0+fade*dt);}',
  carry: CUBIC + 'uniform sampler2D v,a;uniform float dt,ratio,fade;uniform vec2 size;void main(){vec2 p=uv-dt*texture(v,uv).xy*vec2(1.0/ratio,1.0);color=cubic(a,p,size)/(1.0+fade*dt);}',
  // мазок от точки до точки: быстрый палец не оставляет разрывов
  splat: `uniform sampler2D a;uniform vec2 from,to;uniform float ratio,radius,over;uniform vec4 add;void main(){
    vec2 p=uv*vec2(ratio,1),e=to-from;float k=clamp(dot(p-from,e)/max(dot(e,e),1e-9),0.0,1.0);vec2 d=p-from-e*k;
    float g=exp(-dot(d,d)/(radius*radius));vec4 c=texture(a,uv);color=over>0.0?mix(c,add,g*over):c+add*g;}`,
  // мрамор: капля, гребень, волна, завиток. Всё считается от снимка, поэтому края остаются чёткими
  warp: CUBIC + `uniform sampler2D a;uniform int kind;uniform vec2 at,size;uniform float ratio,amount,turn;uniform vec4 ink;void main(){
    vec2 p=uv*vec2(ratio,1),q=p;float inside=0.0;
    if(kind==0){vec2 d=p-at;float r2=amount*amount,l2=dot(d,d),e=1.2/size.y;inside=1.0-smoothstep(amount-e,amount+e,sqrt(l2));q=at+d*sqrt(max(1.0-r2/max(l2,1e-9),0.0));}
    else if(kind==1){mat2 m=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));vec2 r=m*(p-at);float gap=0.085,i=floor(r.x/gap),d=abs(fract(r.x/gap)-0.5)*gap;r.y-=amount*0.2*(mod(i,2.0)*2.0-1.0)*exp(-d*55.0);q=transpose(m)*r+at;}
    else if(kind==2){mat2 m=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));vec2 r=m*(p-at);r.x-=amount*0.055*sin(r.y*22.0);r.y-=amount*0.03*sin(r.x*17.0);q=transpose(m)*r+at;}
    else {vec2 d=p-at;float l=length(d),t=amount*turn*exp(-l*4.2);q=at+mat2(cos(t),sin(t),-sin(t),cos(t))*d;}
    color=mix(cubic(a,q/vec2(ratio,1),size),ink,inside);}`,
  blur: 'uniform sampler2D a;uniform vec2 dir;void main(){vec4 s=texture(a,uv)*0.227;s+=(texture(a,uv+dir*1.385)+texture(a,uv-dir*1.385))*0.316;s+=(texture(a,uv+dir*3.231)+texture(a,uv-dir*3.231))*0.0703;color=s;}',
  show: CUBIC + `uniform sampler2D a,glow;uniform vec3 ground;uniform int mode;uniform vec2 size;uniform float shine,ratio;
    float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 screen(vec3 c){c=clamp(c,0.0,1.0);return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));}
    float thick(vec2 p){vec4 c=texture(a,p);return mode==2?dot(c.rgb,vec3(0.5,0.8,0.3))*c.a:c.a;}
    void main(){
      vec4 c=cubic(a,uv,size);vec3 o;
      vec2 e=1.5/size;vec2 g=vec2(thick(uv+vec2(e.x,0))-thick(uv-vec2(e.x,0)),thick(uv+vec2(0,e.y))-thick(uv-vec2(0,e.y)));
      vec3 n=normalize(vec3(-g*shine*2.6,1.0));
      float spot=pow(max(dot(n,normalize(vec3(-0.42,0.58,0.95))),0.0),36.0),slope=dot(n.xy,normalize(vec2(-0.6,0.8)));
      if(mode==0){vec3 h=texture(glow,uv).rgb;o=ground+1.0-exp(-(c.rgb*1.35+h*0.55));o+=shine*slope*0.35*(1.0-exp(-c.rgb*2.0));}
      else if(mode==1){o=ground*exp(-c.rgb);o*=1.0+shine*slope*0.5;o+=shine*(spot-0.35)*0.10*smoothstep(0.0,0.6,c.a);}
      else{o=mix(ground,c.rgb/max(c.a,1e-3),clamp(c.a,0.0,1.0));o*=1.0+shine*slope*0.28;}
      color=vec4(screen(o)+(grain(gl_FragCoord.xy)-0.5)/200.0,1);}`,
};
const MODES = ['glow', 'paint', 'marble'];

export function createFluid(canvas) {
  const g = open(canvas);
  if (!g) return null;
  const { gl } = g, run = Object.fromEntries(Object.entries(SHADERS).map(([name, code]) => [name, g.program(FULL, HEAD + code)]));
  let speed, pressure, curl, divergence, ink, snap, glow, ratio = 1, warm = 0;
  const undo = [];

  /** Подбирает размеры сеток под экран. Нарисованное растягивается на новый размер. */
  function resize(detail = 900) {
    const w = canvas.width, h = canvas.height;
    ratio = w / h;
    const grid = (short) => (ratio > 1 ? [Math.round(short * ratio), short] : [short, Math.round(short / ratio)]);
    const [sw, sh] = grid(144), [dw, dh] = grid(Math.min(detail, Math.min(w, h))), old = ink;
    for (const t of [speed, pressure, curl, divergence, snap, glow]) t?.drop();
    speed = g.pair(sw, sh, { kind: '16rg' });
    pressure = g.pair(sw, sh, { kind: '16r', filter: gl.NEAREST });
    curl = g.target(sw, sh, { kind: '16r', filter: gl.NEAREST });
    divergence = g.target(sw, sh, { kind: '16r', filter: gl.NEAREST });
    snap = g.target(dw, dh, { kind: '16' });
    glow = g.pair(Math.ceil(dw / 6), Math.ceil(dh / 6), { kind: '16' });
    ink = g.pair(dw, dh, { kind: '16' });
    if (old) { run.copy.set({ a: old.read }); g.fill(ink.write); ink.swap(); old.drop(); }
    undo.splice(0).forEach((t) => t.drop());
    return speed.ok && ink.ok && pressure.ok;
  }
  const pass = (program, values, pair) => { program.set(values); g.fill(pair.write); pair.swap(); };

  function step(dt, { swirl, drag, fade, mode }) {
    gl.disable(gl.BLEND);
    if (warm > 0) {
      warm -= dt;
      const px = speed.px;
      if (swirl) {
        run.curl.set({ v: speed.read, px }); g.fill(curl);
        pass(run.swirl, { v: speed.read, c: curl, px, force: swirl, dt }, speed);
      }
      run.divergence.set({ v: speed.read, px }); g.fill(divergence);
      pass(run.scale, { a: pressure.read, k: 0.8 }, pressure);
      for (let i = 0; i < 20; i++) pass(run.pressure, { v: pressure.read, d: divergence, px }, pressure);
      pass(run.gradient, { v: pressure.read, w: speed.read, px }, speed);
      pass(run.advect, { v: speed.read, a: speed.read, dt, ratio, fade: drag }, speed);
      pass(run.carry, { v: speed.read, a: ink.read, dt, ratio, fade, size: [ink.width, ink.height] }, ink);
    } else if (fade) pass(run.scale, { a: ink.read, k: 1 / (1 + fade * dt) }, ink);
    if (mode === 'glow') {
      run.copy.set({ a: ink.read }); g.fill(glow.write); glow.swap();
      for (const k of [1, 2]) for (const dir of [[k / glow.width, 0], [0, k / glow.height]]) pass(run.blur, { a: glow.read, dir }, glow);
    }
  }

  return {
    get ratio() { return ratio; }, get moving() { return warm > 0; }, get steps() { return undo.length; },
    resize, step, fit: g.fit, gl,
    /** Толкает жидкость вдоль отрезка. */
    push(from, to, [x, y], radius) { warm = 7; pass(run.splat, { a: speed.read, from, to, ratio, radius, over: 0, add: [x, y, 0, 0] }, speed); },
    /** Кладёт краску вдоль отрезка. over больше нуля — перекрывает старую. */
    pour(from, to, color, alpha, radius, over = 0) { pass(run.splat, { a: ink.read, from, to, ratio, radius, over, add: [...color, alpha] }, ink); },
    /** Мраморный приём от снимка: hold() запоминает рисунок, warp() рисует его изменённым. */
    hold() { run.copy.set({ a: ink.read }); g.fill(snap); },
    warp(kind, { at, amount, turn = 0, ink: color = [0, 0, 0, 0] }) { pass(run.warp, { a: snap, kind, at, amount, turn, ink: color, ratio, size: [snap.width, snap.height] }, ink); },
    still() { warm = 0; pass(run.scale, { a: speed.read, k: 0 }, speed); pass(run.scale, { a: pressure.read, k: 0 }, pressure); },
    clear() { this.still(); pass(run.scale, { a: ink.read, k: 0 }, ink); },
    /** Запоминает рисунок для отмены, не больше шести шагов. */
    remember() {
      const t = undo.length >= 6 ? undo.shift() : g.target(ink.width, ink.height, { kind: '16' });
      run.copy.set({ a: ink.read }); g.fill(t);
      undo.push(t);
    },
    back() {
      const t = undo.pop();
      if (!t) return false;
      this.still();
      run.copy.set({ a: t }); g.fill(ink.write); ink.swap(); t.drop();
      return true;
    },
    draw({ mode, ground, shine }, place = null) {
      gl.disable(gl.BLEND);
      run.show.set({ a: ink.read, glow: glow.read, ground, mode: MODES.indexOf(mode), size: [ink.width, ink.height], shine, ratio });
      g.fill(place);
    },
    picture(look, width, height) {
      const place = g.target(width, height);
      if (!place.ok) { place.drop(); return null; }
      this.draw(look, place);
      const out = toCanvas(gl, place);
      place.drop();
      return out;
    },
  };
}
