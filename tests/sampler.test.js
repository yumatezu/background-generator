import test from 'node:test';
import assert from 'node:assert/strict';
import { ALGORITHM_GROUPS } from '../src/algorithms/index.js';
import { Sampler } from '../src/core/sampler.js';
import { SpatialGrid, isVisible } from '../src/core/spatial-grid.js';
import { densityToClearance, normalizeConfig } from '../src/config.js';
import { createSVG, shapeMarkup } from '../src/render/svg.js';

// Inject a deterministic random source so test results do not depend on chance.
function seededRandom(seed = 12345) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
function run(sampler) {
  for (let step = 0; step < 100000; step++) if (sampler.step().done) return;
  assert.fail('Algorithm failed to terminate');
}

test('configuration limits and density mapping', () => {
  assert.equal(densityToClearance(1), 120);
  assert.equal(densityToClearance(100), 2);
  const c = normalizeConfig({ width: '10', height: '9000', density: NaN, bgColor: '<invalid>' });
  assert.equal(c.width, 200);
  assert.equal(c.height, 7680);
  assert.equal(c.density, 80);
  assert.equal(c.bgColor, '#0f172a');
  assert.equal(c.gap, densityToClearance(80));
});

test('spatial grid checks clearance and visibility', () => {
  const config = normalizeConfig({ width: 200, height: 200, randomSize: false, prismSize: 40, density: 100 });
  const grid = new SpatialGrid(config);
  grid.insert({ x: 50, y: 50, radius: 20 });
  assert.equal(grid.canPlace(90, 50, 20), false);
  assert.equal(grid.canPlace(92, 50, 20), true);
  assert.equal(grid.canPlace(-21, 10, 20), false);
  assert.equal(grid.nearestDistanceSquared(70, 50), 400);
});

for (const [groupIndex, group] of ALGORITHM_GROUPS.entries()) {
  for (const { id } of group.algorithms) {
    test(`${id}: terminates and generates valid placements`, () => {
      const s = new Sampler({ algorithm: id, width: 360, height: 240, prismSize: 35, density: 95 }, seededRandom());
      run(s);
      assert.ok(s.points.length > 0);
      for (const [index, point] of s.points.entries()) {
        assert.ok(isVisible(point.x, point.y, point.radius, 360, 240));
        assert.ok(point.radius >= 35 * .25 && point.radius <= 35 * .75);
        assert.ok(['filled', 'outline'].includes(point.variant));
        if (groupIndex === 0) {
          for (let i = 0; i < index; i++) {
            const other = s.points[i];
            assert.ok(Math.hypot(point.x - other.x, point.y - other.y) + 1e-8 >= point.radius + other.radius + s.config.gap);
          }
        }
      }
    });
  }
}

test('single shape, fixed colors, fixed size and no rotation are honored', () => {
  const s = new Sampler({ algorithm: 'squaregrid', width: 240, height: 200, baseImage: 'circles',
    randomSize: false, randomRotations: false, randomColors: false, baseColor: '#123456', prismSize: 40 }, seededRandom());
  run(s);
  assert.ok(s.points.length > 0);
  for (const point of s.points) {
    assert.equal(point.variant, 'circles');
    assert.equal(point.radius, 20);
    assert.equal(point.rotation, 0);
    assert.equal(point.color, '#123456');
  }
});

test('SVG uses actual vector geometry, correct dimensions and reusable groups', () => {
  const config = normalizeConfig({ width: 320, height: 200 });
  const p = { x: 40, y: 80, radius: 20, rotation: 0, variant: 'filled', color: '#00ffff' };
  const svg = createSVG(config, [p, { ...p, x: 120 }]);
  assert.match(svg, /viewBox="0 0 320 200"/);
  assert.match(svg, /<path d="M 500 180/);
  assert.equal((svg.match(/<g id="shape-/g) ?? []).length, 1);
  assert.equal((svg.match(/<use href="#shape-/g) ?? []).length, 2);
  assert.match(shapeMarkup('outline', '#123456'), /stroke="#123456"/);
  assert.doesNotMatch(svg, /@color/);
});
