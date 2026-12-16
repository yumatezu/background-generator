/** Organic algorithms; each yield is a bounded unit of work for animation. */
export function* poisson(s) {
  const { width, height, gap } = s.config;
  const rng = s.random;
  const seed = s.place(width * (0.25 + rng() * 0.5), height * (0.25 + rng() * 0.5));
  if (!seed) return;
  const active = [seed];
  yield seed;
  while (active.length) {
    const index = Math.floor(rng() * active.length);
    const origin = active[index];
    let point = null;
    for (let attempt = 0; attempt < 28; attempt++) {
      const radius = s.radius();
      const distance = (origin.radius + radius + gap) * (1 + rng() * 0.45);
      const angle = rng() * Math.PI * 2;
      point = s.place(origin.x + Math.cos(angle) * distance, origin.y + Math.sin(angle) * distance, radius);
      if (point) break;
    }
    if (point) active.push(point);
    else {
      active[index] = active[active.length - 1];
      active.pop();
    }
    yield point;
  }
}

export function* flowfield(s) {
  const { width, height, prismSize, gap } = s.config;
  const rng = s.random;
  const freq = 0.0022 + rng() * 0.0018;
  const phase = rng() * Math.PI * 2;
  const distance = prismSize * 0.75 + gap * 0.5;
  let walker = null, steps = 0, failedStreams = 0;
  while (failedStreams < 220) {
    if (!walker || steps > 45) {
      walker = s.place(rng() * width, rng() * height);
      if (walker) { steps = 1; failedStreams = 0; }
      else failedStreams++;
      yield walker;
      continue;
    }
    const angle = Math.sin(walker.x * freq + phase) * Math.PI + Math.cos(walker.y * freq - phase) * Math.PI;
    walker = s.place(walker.x + Math.cos(angle) * distance, walker.y + Math.sin(angle) * distance);
    if (walker) steps++;
    yield walker;
  }
}

export function* mitchell(s) {
  const { width, height, prismSize, gap } = s.config;
  const rng = s.random;
  const targetCount = Math.ceil(width * height / ((prismSize + gap) ** 2 * 0.85));
  let fails = 0;
  while (fails < 160 && s.points.length < targetCount) {
    const radius = s.radius();
    let best = null, bestDistance = -1;
    for (let i = 0; i < 18; i++) {
      const x = rng() * width, y = rng() * height;
      const distance = s.grid.nearestDistanceSquared(x, y);
      if (distance > bestDistance) {
        best = { x, y };
        bestDistance = distance;
      }
    }
    const point = best && s.place(best.x, best.y, radius);
    fails = point ? 0 : fails + 1;
    yield point;
  }
}

export function* rejection(s) {
  const { width, height } = s.config;
  const rng = s.random;
  let fails = 0;
  while (fails < 2500) {
    const point = s.place(rng() * width, rng() * height);
    fails = point ? 0 : fails + 1;
    yield point;
  }
}
