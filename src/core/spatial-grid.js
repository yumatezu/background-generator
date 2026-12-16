/** Broad-phase acceleration for circle-based collision and nearest-neighbor queries. */
export function isVisible(x, y, radius, width, height) {
  return x + radius >= 0 && x - radius <= width && y + radius >= 0 && y - radius <= height;
}

export class SpatialGrid {
  constructor(config) {
    this.config = config;
    this.maxRadius = config.prismSize * (config.randomSize ? 0.75 : 0.5);
    this.cellSize = Math.max(24, this.maxRadius * 2 + config.gap);
    this.cols = Math.ceil(config.width / this.cellSize) + 2;
    this.rows = Math.ceil(config.height / this.cellSize) + 2;
    this.cells = new Map();
  }

  coords(x, y) {
    return [
      Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.cellSize) + 1)),
      Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.cellSize) + 1)),
    ];
  }

  insert(point) {
    const [x, y] = this.coords(point.x, point.y);
    const key = y * this.cols + x;
    if (!this.cells.has(key)) this.cells.set(key, []);
    this.cells.get(key).push(point);
  }

  canPlace(x, y, radius) {
    const { width, height, gap } = this.config;
    if (!isVisible(x, y, radius, width, height)) return false;
    const [gx, gy] = this.coords(x, y);
    const range = Math.ceil((radius + this.maxRadius + gap) / this.cellSize);
    for (let cy = Math.max(0, gy - range); cy <= Math.min(this.rows - 1, gy + range); cy++) {
      for (let cx = Math.max(0, gx - range); cx <= Math.min(this.cols - 1, gx + range); cx++) {
        for (const other of this.cells.get(cy * this.cols + cx) ?? []) {
          const minDist = radius + other.radius + gap;
          if ((x - other.x) ** 2 + (y - other.y) ** 2 < minDist ** 2) return false;
        }
      }
    }
    return true;
  }

  nearestDistanceSquared(x, y) {
    if (!this.cells.size) return Infinity;
    const [gx, gy] = this.coords(x, y);
    let best = Infinity;
    for (let ring = 0; ring < Math.max(this.rows, this.cols); ring++) {
      for (let cy = Math.max(0, gy - ring); cy <= Math.min(this.rows - 1, gy + ring); cy++) {
        for (let cx = Math.max(0, gx - ring); cx <= Math.min(this.cols - 1, gx + ring); cx++) {
          if (Math.max(Math.abs(cx - gx), Math.abs(cy - gy)) !== ring) continue;
          for (const p of this.cells.get(cy * this.cols + cx) ?? []) {
            best = Math.min(best, (x - p.x) ** 2 + (y - p.y) ** 2);
          }
        }
      }
      if ((Math.max(0, ring - 1) * this.cellSize) ** 2 > best) break;
    }
    return best;
  }
}
