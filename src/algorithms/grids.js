/**
 * Structured layouts intentionally preserve the original fixed lattice:
 * randomized sizes can overlap. Organic layouts enforce circle clearance.
 */
const lattice = { collision: false };

export function* hexgrid(s) {
  const { width, height, prismSize, gap } = s.config;
  const dx = prismSize + gap, dy = dx * Math.sqrt(3) / 2;
  const margin = prismSize * 0.8;
  const rows = Math.ceil((height + margin * 2) / dy) + 2;
  const cols = Math.ceil((width + margin * 2) / dx) + 2;
  const startY = height / 2 - Math.floor(rows / 2) * dy;
  const startX = width / 2 - Math.floor(cols / 2) * dx;
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      yield s.place(startX + c * dx + (r % 2 ? dx / 2 : 0), startY + r * dy, s.radius(), lattice);
    }
  }
}

export function* honeycomb(s) {
  const { width, height, prismSize, gap } = s.config;
  const side = prismSize + gap, dx = side * 1.5, dy = side * Math.sqrt(3);
  const margin = prismSize * 0.8;
  const cols = Math.ceil((width + margin * 2) / dx) + 2;
  const rows = Math.ceil((height + margin * 2) / dy) + 2;
  const startX = width / 2 - Math.floor(cols / 2) * dx;
  const startY = height / 2 - Math.floor(rows / 2) * dy;
  for (let c = 0; c <= cols; c++) {
    for (let r = 0; r <= rows; r++) {
      const x = startX + c * dx, y = startY + r * dy + (c % 2 ? dy / 2 : 0);
      for (const [vx, vy] of [[x + side / 2, y - dy / 2], [x + side, y]]) {
        yield s.place(vx, vy, s.radius(), lattice);
      }
    }
  }
}

export function* squaregrid(s) {
  const { width, height, prismSize, gap } = s.config;
  const step = prismSize + gap, margin = prismSize * 0.8;
  const cols = Math.ceil((width + margin * 2) / step) + 2;
  const rows = Math.ceil((height + margin * 2) / step) + 2;
  const startX = width / 2 - Math.floor(cols / 2) * step;
  const startY = height / 2 - Math.floor(rows / 2) * step;
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      yield s.place(startX + c * step, startY + r * step, s.radius(), lattice);
    }
  }
}

export function* concentric(s) {
  const { width, height, prismSize, gap } = s.config;
  const cx = width / 2, cy = height / 2, step = prismSize + gap;
  const maxR = Math.hypot(cx, cy) + prismSize * 0.8;
  yield s.place(cx, cy, s.radius(), lattice);
  for (let r = step; r <= maxR; r += step) {
    const count = Math.max(6, Math.floor(2 * Math.PI * r / step));
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count;
      yield s.place(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, s.radius(), lattice);
    }
  }
}
