// Мраморирование (эбру): капля раздвигает краску вокруг, гребень и волна её тянут.
// Эти же формулы стоят в шейдере warp. Здесь они для проверки и для движения пальца.

/** Куда уходит точка, когда в центр c падает капля радиуса r. Площадь каждого пятна сохраняется. */
export function push([x, y], [cx, cy], r) {
  const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy, k = Math.sqrt(1 + (r * r) / Math.max(d2, 1e-12));
  return [cx + dx * k, cy + dy * k];
}
/** Обратное: откуда взять цвет точки после падения капли. null — точка внутри капли. */
export function pull([x, y], [cx, cy], r) {
  const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
  if (d2 <= r * r) return null;
  const k = Math.sqrt(1 - (r * r) / d2);
  return [cx + dx * k, cy + dy * k];
}

export const TOOLS = { drop: 'Капли', stick: 'Палочка', comb: 'Гребень', wave: 'Волна', swirl: 'Завиток' };

/** Капли для россыпи: крупные сначала, чтобы мелкие легли поверх. */
export function scatter(random, ratio, count = 26) {
  return Array.from({ length: count }, (_, i) => ({ x: random.range(0.04, 0.96) * ratio, y: random.range(0.04, 0.96), r: (0.17 - 0.12 * (i / count)) * random.range(0.6, 1.15) }));
}
