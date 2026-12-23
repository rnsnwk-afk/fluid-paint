import { $, load, store, toast, icons, calm, icon } from './kit.js';
import { group, slider, choice, palettes, dots, toggle, button, row, note, quiet, film, isFilming, png, fail, fullscreen } from './studio.js';
import { PALETTES, isDark } from './palettes.js';
import { random, seed, noise } from './rng.js';
import { light, absorb, groundFor } from './pigment.js';
import { TOOLS, scatter } from './marble.js';
import { createFluid } from './fluid.js';

const KEY = 'techenie', canvas = $('canvas'), view = $('.view'), root = document.documentElement;
const fluid = createFluid(canvas);
if (!fluid) fail('Краски не запустились', 'Этому браузеру не хватает WebGL2. Обновите его или откройте страницу в другом.');

const MODES = { glow: 'Свет', paint: 'Краска', marble: 'Мрамор' };
const FLOW = { glow: { swirl: 24, drag: 0.3, fade: 0.42 }, paint: { swirl: 5, drag: 1.1, fade: 0 }, marble: { swirl: 0, drag: 3.4, fade: 0 } };
const state = { mode: 'glow', palette: 6, solid: -1, size: 45, swirl: 50, thick: 50, shine: 55, tool: 'drop', auto: !calm, ...load(KEY, {}) };
let paused = false, pen = 0, look, inks = [], quality = 0, clock = 0;
const DETAIL = [900, 640, 420], LIMIT = [2, 1.5, 1];
const save = () => { clearTimeout(save.t); save.t = setTimeout(() => store(KEY, state), 300); };
const colorAt = (i) => inks[(((state.solid >= 0 ? state.solid : i) % inks.length) + inks.length) % inks.length];
const radius = () => 0.012 + (state.size / 100) ** 1.4 * 0.075;

// --- палец, мышь и «призраки», которые рисуют сами ---
const pens = new Map();
const spot = (e) => { const b = canvas.getBoundingClientRect(); return [((e.clientX - b.left) / b.height), 1 - (e.clientY - b.top) / b.height]; };
canvas.addEventListener('pointerdown', (e) => {
  if (e.button || !fluid) return;
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  hint(false);
  if (state.auto) { set({ auto: false }); ui.auto.set(false); ghosts.length = 0; }
  if (paused) pause(false);
  const at = spot(e);
  fluid.remember();
  refresh();
  if (state.mode === 'marble' && state.tool !== 'stick') { finish(); job = begin(at, state.tool); job.pointer = e.pointerId; return; }
  pens.set(e.pointerId, { from: at, to: at, ink: pen++, born: clock });
});
canvas.addEventListener('pointermove', (e) => {
  const p = pens.get(e.pointerId);
  if (p) p.to = spot(e);
  else if (job?.pointer === e.pointerId) drag(spot(e));
});
const lift = (e) => { const p = pens.get(e.pointerId); if (p) p.up = true; if (job?.pointer === e.pointerId) job.held = false; };
canvas.addEventListener('pointerup', lift);
canvas.addEventListener('pointercancel', lift);

function stroke(p, dt) {
  const [a, b] = [p.from, p.to], r = radius(), v = [(b[0] - a[0]) / dt, (b[1] - a[1]) / dt], fast = Math.hypot(...v), k = Math.min(1, 9 / (fast + 1e-6));
  if (state.mode === 'glow') {
    const drift = (clock - p.born) * 0.55, i = Math.floor(drift), t = drift - i, c = colorAt(p.ink + i).map((x, n) => x + (colorAt(p.ink + i + 1)[n] - x) * t);
    fluid.push(a, b, [v[0] * k * 0.9, v[1] * k * 0.9], r * 1.3);
    fluid.pour(a, b, c.map((x) => x * Math.min(0.42, dt * (3.6 + fast * 7))), 0, r);
  } else if (state.mode === 'paint') {
    fluid.push(a, b, [v[0] * k * 0.55, v[1] * k * 0.55], r * 1.4);
    fluid.pour(a, b, colorAt(p.ink), 1, r, 0.55);
  } else { const slow = Math.min(1, 3.6 / (fast + 1e-6)); fluid.push(a, b, [v[0] * slow * 0.8, v[1] * slow * 0.8], r * 0.55); }
  p.from = b;
}

// --- мрамор: приём считается от снимка, пока палец на экране ---
let job = null;
const KIND = { drop: 0, comb: 1, wave: 2, swirl: 3 };
function begin(at, tool, extra) {
  fluid.still();
  fluid.hold();
  const [r, g, b] = colorAt(pen++);
  return { tool, at, start: at, born: clock, held: true, amount: 0, turn: 0, want: 0, size: radius() * 1.5, ink: [r, g, b, 1], ...extra };
}
function drag(to) {
  const d = [to[0] - job.at[0], to[1] - job.at[1]], far = Math.hypot(...d);
  if (job.tool === 'drop') {
    if (far > job.size * 1.7) { const pointer = job.pointer; finish(); job = begin(to, 'drop'); job.pointer = pointer; }
  } else if (far > 0.012) {
    if (job.tool === 'swirl') { job.turn = d[0] < 0 ? 1 : -1; job.want = Math.min(9, far * 22); }
    else { job.turn = Math.PI / 2 - Math.atan2(d[1], d[0]); job.want = Math.min(1.6, far * 3); }
  }
}
function work(dt) {
  if (!job) return;
  const t = clock - job.born;
  if (job.tool === 'drop') {
    const grow = job.held && t > 0.4 ? Math.sqrt(1 + Math.min(5, (t - 0.4) * 2.2)) : Math.max(1, job.amount / job.size);
    job.amount = job.size * (t < 0.4 ? Math.sqrt(Math.sin((Math.min(1, t / 0.4) * Math.PI) / 2)) : grow);
  } else job.amount += (job.want - job.amount) * (1 - Math.exp(-dt * 14));
  fluid.warp(KIND[job.tool], job);
  if (!job.held && (job.tool === 'drop' ? t >= 0.4 : Math.abs(job.want - job.amount) < 0.004)) job = null;
}
function finish() {
  if (!job) return;
  job.amount = job.tool === 'drop' ? Math.max(job.size, job.amount) : job.want;
  fluid.warp(KIND[job.tool], job);
  job = null;
}

// --- рисует сама ---
const ghosts = [], path = noise('призрак');
let queue = [], wait = 0;
function haunt(dt) {
  if (!state.auto || paused) return;
  const w = fluid.ratio;
  if (state.mode !== 'marble') {
    const many = state.mode === 'glow' ? 2 : 1;
    while (ghosts.length < many) ghosts.push({ seed: Math.random() * 90, ink: pen++, born: clock, life: state.mode === 'glow' ? 5 : 1.5, from: null });
    ghosts.forEach((g, i) => {
      const t = clock * (state.mode === 'glow' ? 0.32 : 0.45), at = [w * (0.5 + 0.62 * path(g.seed, t)), 0.52 + 0.55 * path(t, g.seed + 7)];
      g.to = at;
      if (g.from) stroke(g, dt); else g.from = at;
      if (clock - g.born > g.life) ghosts[i] = { seed: Math.random() * 90, ink: pen++, born: clock, life: g.life, from: null };
    });
    return;
  }
  wait -= dt;
  if (job || wait > 0) return;
  if (!queue.length) {
    const r = random(seed());
    queue = [...scatter(r, w, 22).map((d) => ['drop', [d.x, d.y], { size: d.r }]), ['comb', [w / 2, 0.5], { turn: 0, want: 0.9 }], ['wave', [w / 2, 0.5], { turn: r.range(0, 3), want: 0.8 }], ['swirl', [w * r.range(0.35, 0.65), r.range(0.4, 0.65)], { turn: r.pick([-1, 1]), want: 5 }], null];
  }
  const next = queue.shift();
  if (!next) { wait = 6; fluid.remember(); return; }
  job = begin(next[1], next[0], { ...next[2], held: false });
  wait = next[0] === 'drop' ? 0.02 : 0.8;
}

// --- настройки ---
const ui = {};
group('Режим', 'drop',
  ui.mode = choice('', MODES, { value: state.mode, on: (v) => { set({ mode: v }); start(); } }),
  ui.about = note(''),
  ui.auto = toggle('Рисует сама', { value: state.auto, on: (v) => { set({ auto: v }); if (v) hint(false); }, note: 'Пока вы не коснётесь экрана' }));
group('Цвета', 'palette',
  ui.palette = palettes('Палитра', PALETTES, { value: state.palette, on: (v) => { set({ palette: v }); paint(); } }),
  ui.solid = dots('Цвет', PALETTES[state.palette].colors, { value: state.solid, auto: 'По очереди', on: (v) => set({ solid: v }) }));
group('Кисть', 'brush',
  slider('Размер', { min: 1, max: 100, value: state.size, on: (v) => set({ size: v }) }),
  slider('Густота', { value: state.thick, on: (v) => set({ thick: v }) }),
  slider('Вихри', { value: state.swirl, on: (v) => set({ swirl: v }) }),
  slider('Блеск', { value: state.shine, on: (v) => { set({ shine: v }); paint(); } }));
group('Сохранить', 'download',
  row(button('Картинка 4K', 'image', () => picture(3840), 'main'), button('Видео, 8 секунд', 'video', () => film(canvas, name(), { seconds: 8 }))),
  note('Чтобы поймать нужный миг, нажмите паузу вверху, а потом сохраняйте.'));

const ABOUT = { glow: 'Светящиеся струи на тёмном. Сами гаснут, экран всегда чистый.', paint: 'Краски на бумаге. Смешиваются как настоящие: жёлтый с синим дают зелёный.', marble: 'Старинный способ красить бумагу: капли раздвигают друг друга, палочка и гребень тянут узор.' };
const tools = choice('Инструмент', TOOLS, { value: state.tool, on: (v) => { set({ tool: v }); } });
tools.classList.add('tools');
view.append(tools);
$('span', tools).className = 'vh';

const name = () => `techenie-${new Date().toISOString().slice(0, 10)}`;
async function picture(long) {
  const k = long / Math.max(canvas.width, canvas.height), out = fluid.picture(look, Math.round(canvas.width * k), Math.round(canvas.height * k)) || fluid.picture(look, canvas.width, canvas.height);
  if (!out) return toast('Не хватило памяти на картинку');
  await png(out, `${name()}.png`);
}
function set(part) { Object.assign(state, part); save(); }
function hint(on) { $('.hint').classList.toggle('on', on); }
function pause(on) {
  paused = on;
  const b = $('#pause');
  b.innerHTML = icon(on ? 'play' : 'pause');
  b.setAttribute('aria-label', on ? 'Пустить' : 'Остановить');
}
function refresh() { $('#undo').disabled = !fluid.steps; }
/** Фон, цвета и кнопки по выбранному режиму и палитре. */
function paint() {
  const p = PALETTES[state.palette], ground = groundFor(state.mode, p), dark = isDark(ground);
  inks = p.colors.map(state.mode === 'paint' ? absorb : light);
  look = { mode: state.mode, ground: light(ground), shine: (state.shine / 100) * 1.6 };
  root.style.setProperty('--stage', ground);
  root.style.setProperty('--over', dark ? '#fff' : '#101418');
  const accent = p.colors.find((c) => isDark(c)) || '#101418';
  root.style.setProperty('--accent', accent);
  $('meta[name=theme-color]').content = ground;
  ui.solid.colors(p.colors);
  ui.about.textContent = ABOUT[state.mode];
  document.body.classList.toggle('marble', state.mode === 'marble');
}
/** Чистый лист в новом режиме. */
function start() {
  finish();
  pens.clear(); ghosts.length = 0; queue = []; wait = 0;
  fluid.clear();
  paint();
  refresh();
}

$('#undo').onclick = () => { job = null; queue = []; if (state.auto) { set({ auto: false }); ui.auto.set(false); } if (fluid.back()) toast('Шаг отменён'); refresh(); };
$('#pause').onclick = () => pause(!paused);
$('#clear').onclick = () => { finish(); fluid.remember(); fluid.clear(); queue = []; ghosts.length = 0; refresh(); toast('Лист чистый', { label: 'Вернуть', run: () => { fluid.back(); refresh(); } }); };
$('#full').onclick = () => { quiet(true); toast('Кнопки вернутся по двойному касанию'); };
canvas.addEventListener('dblclick', () => document.body.classList.contains('quiet') && quiet(false));
let tapped = 0;
canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && document.body.classList.contains('quiet')) { if (performance.now() - tapped < 320) quiet(false); tapped = performance.now(); } });
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,textarea')) return;
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); $('#undo').click(); }
  else if (e.ctrlKey || e.metaKey || e.altKey) return;
  else if (e.code === 'Space' && !e.target.closest?.('button')) { e.preventDefault(); pause(!paused); }
  else if (e.code === 'KeyC') $('#clear').click();
  else if (e.code === 'KeyH') quiet(!document.body.classList.contains('quiet'));
  else if (e.code === 'KeyF') fullscreen();
  else if (e.code === 'Escape') quiet(false);
});
icons();

let last = performance.now(), slow = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const raw = (now - last) / 1000, dt = Math.min(1 / 30, Math.max(1 / 240, raw));
  last = now;
  if (document.hidden) return;
  // слабому телефону уменьшаем подробность, чтобы движение осталось плавным
  slow = raw < 0.2 ? slow * 0.97 + (raw > 0.026 ? 1 : 0) * 0.03 : slow;
  let changed = fluid.fit(LIMIT[quality]);
  if (slow > 0.75 && quality < 2 && !isFilming()) { quality++; slow = 0; fluid.fit(LIMIT[quality]); changed = true; }
  if (changed) { finish(); fluid.resize(DETAIL[quality]); refresh(); }
  if (!paused) {
    clock += dt;
    haunt(dt);
    for (const [id, p] of pens) { stroke(p, dt); if (p.up) pens.delete(id); }
    work(dt);
    const f = FLOW[state.mode], thick = 2 ** ((state.thick - 50) / 20);
    fluid.step(dt, { mode: state.mode, swirl: (f.swirl * state.swirl) / 50, drag: f.drag * thick, fade: f.fade * (state.mode === 'glow' ? 2 ** ((50 - state.thick) / 40) : 1) });
  }
  fluid.draw(look);
}
if (fluid) {
  fluid.fit(2);
  fluid.resize(DETAIL[0]);
  pause(false);
  start();
  if (state.auto) hint(true);
  requestAnimationFrame(tick);
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); });
