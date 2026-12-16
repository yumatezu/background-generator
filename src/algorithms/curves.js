// Convert a Hilbert-curve distance to integer grid coordinates.
export function hilbertD2XY(n, d) {
  let x = 0, y = 0, t = d;
  for (let size = 1; size < n; size *= 2) {
    const rx = 1 & (t >> 1), ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) { x = size - 1 - x; y = size - 1 - y; }
      [x, y] = [y, x];
    }
    x += size * rx;
    y += size * ry;
    t >>= 2;
  }
  return { x, y };
}

export function* hilbert(s) {
  const { width, height, prismSize, gap } = s.config;
  const step = prismSize + gap;
  let order = 1;
  while ((1 << order) * step < Math.max(width, height) && order < 10) order++;
  const n = 1 << order;
  const ox = (width - n * step) / 2 + step / 2;
  const oy = (height - n * step) / 2 + step / 2;
  for (let i = 0; i < n * n; i++) {
    const { x, y } = hilbertD2XY(n, i);
    yield s.place(ox + x * step, oy + y * step);
  }
}

export function* phyllotaxis(s) {
  const { width, height, prismSize, gap } = s.config;
  const angle = Math.PI * (3 - Math.sqrt(5));
  const maxR = Math.hypot(width / 2, height / 2) + prismSize * 0.75;
  const c = (prismSize + gap) * 0.58;
  const maxIndex = Math.ceil((maxR / c) ** 2);
  for (let i = 0; i <= maxIndex; i++) {
    const r = c * Math.sqrt(i), theta = i * angle;
    yield s.place(width / 2 + r * Math.cos(theta), height / 2 + r * Math.sin(theta));
  }
}

export function* spiral(s) {
  const { width, height, prismSize, gap } = s.config;
  const step = prismSize + gap, arcStep = step * 0.92;
  const b = step / (2 * Math.PI);
  const maxR = Math.hypot(width / 2, height / 2) + prismSize * 0.75;
  for (let theta = 0; b * theta <= maxR; theta += arcStep / Math.max(b * theta, arcStep * 0.45)) {
    const r = b * theta;
    yield s.place(width / 2 + r * Math.cos(theta), height / 2 + r * Math.sin(theta));
  }
}
