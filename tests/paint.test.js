import test from 'node:test';
import assert from 'node:assert/strict';
import { light, absorb, through, groundFor, PAPER } from '../pigment.js';
import { push, pull, scatter, TOOLS } from '../marble.js';
import { PALETTES, isDark } from '../palettes.js';
import { random } from '../rng.js';

const blend = (a, b) => absorb(a).map((v, i) => (v + absorb(b)[i]) / 2 * 1.4);

test('жёлтый с синим дают зелёный, а не серый', () => {
  const [r, g, b] = through('#ffffff', blend('#ffdf20', '#1f9be0'));
  assert.ok(g > r + 0.1 && g > b + 0.1, `получилось ${[r, g, b].map((v) => v.toFixed(2))}`);
});
test('красный с жёлтым дают оранжевый', () => {
  const [r, g, b] = through('#ffffff', blend('#ff3b2f', '#ffdf20'));
  assert.ok(r > g && g > b);
});
test('чем толще слой, тем темнее, без краски видна бумага', () => {
  const sum = (c) => c.reduce((a, b) => a + b), layer = absorb('#d7263d');
  assert.ok(sum(through(PAPER, layer.map((v) => v * 2))) < sum(through(PAPER, layer)));
  through(PAPER, [0, 0, 0]).forEach((v, i) => assert.ok(Math.abs(v - parseInt(PAPER.slice(1 + i * 2, 3 + i * 2), 16) / 255) < 0.004));
});
test('поглощение конечно даже у чисто чёрного и белого', () => {
  for (const c of ['#000000', '#ffffff', '#00ff00']) assert.ok(absorb(c).every((v) => Number.isFinite(v) && v > 0));
  assert.deepEqual(light('#ffffff'), [1, 1, 1]);
});
test('у каждого режима подходящий фон', () => {
  for (const p of PALETTES) {
    assert.ok(isDark(groundFor('glow', p)), `${p.name}: свет на светлом`);
    assert.ok(!isDark(groundFor('paint', p)), `${p.name}: краска на тёмном`);
    assert.equal(groundFor('marble', p), p.ground);
  }
});
test('капля: обратное движение возвращает точку на место', () => {
  const r = random('капля');
  for (let i = 0; i < 500; i++) {
    const c = [r(), r()], size = r.range(0.02, 0.3), p = [r(), r()], back = pull(push(p, c, size), c, size);
    assert.ok(back && Math.hypot(back[0] - p[0], back[1] - p[1]) < 1e-6);
  }
  assert.equal(pull([0.5, 0.5], [0.52, 0.5], 0.1), null);
});
test('капля раздвигает краску, но не меняет площадь пятен', () => {
  const ring = Array.from({ length: 4000 }, (_, i) => { const a = (i / 4000) * Math.PI * 2; return [0.6 + 0.08 * Math.cos(a), 0.4 + 0.08 * Math.sin(a)]; });
  const area = (q) => Math.abs(q.reduce((s, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return s + x * v - u * y; }, 0) / 2);
  assert.ok(Math.abs(area(ring.map((p) => push(p, [0.42, 0.5], 0.15))) / area(ring) - 1) < 0.002);
});
test('россыпь: крупные капли раньше мелких, все на листе', () => {
  const list = scatter(random('россыпь'), 0.5, 40), mean = (a) => a.reduce((s, d) => s + d.r, 0) / a.length;
  assert.equal(list.length, 40);
  assert.ok(list.every((d) => d.x > 0 && d.x < 0.5 && d.y > 0 && d.y < 1 && d.r > 0.02 && d.r < 0.2));
  assert.ok(mean(list.slice(0, 10)) > mean(list.slice(-10)) * 1.4);
  assert.deepEqual(Object.keys(TOOLS), ['drop', 'stick', 'comb', 'wave', 'swirl']);
});
