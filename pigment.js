// Цвета красок. В режиме «Краска» цвета смешиваются как пигменты: жёлтый с синим дают зелёный, а не серый.
import { vec, isDark } from './palettes.js';

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const screen = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const light = (hex) => vec(hex).map(linear);

/** Сколько света каждого цвета краска поглощает. Бумага светится сквозь слой: чем толще, тем темнее. */
export const absorb = (hex) => light(hex).map((v) => -Math.log(Math.min(0.97, Math.max(0.02, v))));
/** Цвет слоя краски на бумаге. */
export const through = (paper, layer) => light(paper).map((v, i) => screen(v * Math.exp(-layer[i])));

export const PAPER = '#fbf6ea';
/** Фон для режима: свет лучше виден на тёмном, краска только на светлой бумаге. */
export function groundFor(mode, palette) {
  const dark = isDark(palette.ground);
  if (mode === 'glow') return dark ? palette.ground : '#0b0c14';
  if (mode === 'paint') return dark ? PAPER : palette.ground;
  return palette.ground;
}
