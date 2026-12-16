import { ART_RADIUS, ART_SIZE, SHAPES } from './shapes.js';

const SPRITE_SIZE = 320;
const MAX_SPRITES = 96;

// All geometry comes from shapes.js rather than duplicating the SVG paths.
function makePath(primitive) {
  const p = new Path2D();
  switch (primitive.type) {
    case 'path': return new Path2D(primitive.d);
    case 'circle':
      p.arc(+primitive.cx, +primitive.cy, +primitive.r, 0, 2 * Math.PI);
      break;
    case 'ellipse':
      p.ellipse(+primitive.cx, +primitive.cy, +primitive.rx, +primitive.ry, 0, 0, 2 * Math.PI);
      break;
    case 'line':
      p.moveTo(+primitive.x1, +primitive.y1);
      p.lineTo(+primitive.x2, +primitive.y2);
      break;
    case 'polyline': {
      const coordinates = primitive.points.trim().split(/\s+/).map(pair => pair.split(',').map(Number));
      coordinates.forEach(([x, y], i) => i === 0 ? p.moveTo(x, y) : p.lineTo(x, y));
      break;
    }
    default: throw new Error(`Unsupported artwork primitive: ${primitive.type}`);
  }
  return p;
}

const easeOutBack = t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.settled = document.createElement('canvas');
    this.settledCtx = this.settled.getContext('2d');
    if (!this.ctx || !this.settledCtx) throw new Error('Canvas 2D is unavailable.');
    this.cache = new Map();
    this.paths = Object.fromEntries(Object.entries(SHAPES).map(([variant, shapes]) =>
      [variant, shapes.map(shape => ({ shape, path: makePath(shape) }))]));
    this.animations = [];
  }

  reset(config) {
    this.canvas.width = this.settled.width = config.width;
    this.canvas.height = this.settled.height = config.height;
    this.animations = [];
    this.settledCtx.fillStyle = config.bgColor;
    this.settledCtx.fillRect(0, 0, config.width, config.height);
    this.paint();
  }

  sprite(variant, color) {
    const key = `${variant}:${color}`;
    if (this.cache.has(key)) {
      const hit = this.cache.get(key);
      this.cache.delete(key);
      this.cache.set(key, hit);
      return hit;
    }

    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = SPRITE_SIZE;
    const ctx = sprite.getContext('2d');
    ctx.scale(SPRITE_SIZE / ART_SIZE, SPRITE_SIZE / ART_SIZE);
    const resolve = value => value === '@color' ? color : value;
    for (const { shape, path } of this.paths[variant]) {
      if (shape.fill && shape.fill !== 'none') {
        ctx.fillStyle = resolve(shape.fill);
        ctx.fill(path);
      }
      if (shape.stroke && shape.stroke !== 'none') {
        ctx.strokeStyle = resolve(shape.stroke);
        ctx.lineWidth = +(shape['stroke-width'] ?? 1);
        ctx.lineCap = shape['stroke-linecap'] ?? 'butt';
        ctx.lineJoin = shape['stroke-linejoin'] ?? 'miter';
        ctx.stroke(path);
      }
    }

    if (this.cache.size >= MAX_SPRITES) this.cache.delete(this.cache.keys().next().value);
    this.cache.set(key, sprite);
    return sprite;
  }

  draw(ctx, p, factor = 1) {
    const size = p.radius / ART_RADIUS * ART_SIZE * factor;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.drawImage(this.sprite(p.variant, p.color), -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  add(point, animate = true) {
    if (animate) this.animations.push({ point, elapsed: 0 });
    else this.draw(this.settledCtx, point);
  }

  paint() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(this.settled, 0, 0);
  }

  render(deltaMs) {
    const remaining = [];
    for (const anim of this.animations) {
      anim.elapsed += deltaMs;
      if (anim.elapsed >= 115) this.draw(this.settledCtx, anim.point);
      else remaining.push(anim);
    }
    this.animations = remaining;
    this.paint();
    for (const { point, elapsed } of remaining) this.draw(this.ctx, point, easeOutBack(elapsed / 115));
  }

  flush() {
    for (const { point } of this.animations) this.draw(this.settledCtx, point);
    this.animations = [];
    this.paint();
  }
}
