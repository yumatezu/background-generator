import { PALETTES, normalizeConfig } from '../config.js';
import { createAlgorithm } from '../algorithms/index.js';
import { SpatialGrid, isVisible } from './spatial-grid.js';
import { generatePalette } from './palette.js';

/** Each sampler owns one generation. Algorithms yield a point or null per work step. */
export class Sampler {
  constructor(config, random = Math.random) {
    this.config = normalizeConfig(config);
    this.random = random;
    this.points = [];
    const c = this.config;
    // Resolve the palette exactly once. All placed prisms and exports share it.
    this.palette = !c.randomColors
      ? Object.freeze({ harmony: null, colors: Object.freeze([c.baseColor]) })
      : c.colorPalette === 'generated'
        ? generatePalette({ harmony: c.paletteHarmony, count: c.paletteSize, background: c.bgColor }, random)
        : Object.freeze({ harmony: null, colors: PALETTES[c.colorPalette].colors });
    this.grid = new SpatialGrid(this.config);
    this.iterator = createAlgorithm(this.config.algorithm, this);
  }

  radius() {
    const { prismSize, randomSize } = this.config;
    return prismSize * 0.5 * (randomSize ? 0.5 + this.random() : 1);
  }

  /** Used by algorithms to accept candidates, recording them in the spatial index. */
  place(x, y, radius = this.radius(), { collision = true } = {}) {
    const c = this.config;
    if (collision ? !this.grid.canPlace(x, y, radius) : !isVisible(x, y, radius, c.width, c.height)) return null;

    const palette = this.palette.colors;
    const color = !c.randomColors ? c.baseColor : palette
      ? palette[Math.floor(this.random() * palette.length)]
      : `hsl(${Math.floor(this.random() * 360)}, 88%, 62%)`;
    const variant = c.baseImage === 'both' ? (this.random() < 0.5 ? 'filled' : 'outline') : c.baseImage;
    const point = { x, y, radius, variant, color, rotation: c.randomRotations ? this.random() * Math.PI * 2 : 0 };
    this.points.push(point);
    this.grid.insert(point);
    return point;
  }

  step() {
    const { value, done } = this.iterator.next();
    return { point: value ?? null, done };
  }
}
