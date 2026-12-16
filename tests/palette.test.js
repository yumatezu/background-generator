import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HARMONIES, PALETTE_CONTRAST, contrastRatio, generatePalette,
  normalizePaletteSettings, oklchToHex,
} from '../src/core/palette.js';
import { DEFAULT_CONFIG, PALETTES, normalizeConfig } from '../src/config.js';
import { Sampler } from '../src/core/sampler.js';

function seededRandom(seed = 12345) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test('palette configuration normalizes harmony and size', () => {
  assert.deepEqual(normalizePaletteSettings('invalid', 2), { harmony: 'random', count: 3 });
  assert.deepEqual(normalizePaletteSettings('triadic', 15), { harmony: 'triadic', count: 10 });
  assert.deepEqual(normalizePaletteSettings(undefined, NaN), { harmony: 'random', count: 5 });
  const config = normalizeConfig({ colorPalette: 'generated', paletteHarmony: 'analogous', paletteSize: '7' });
  assert.equal(config.paletteHarmony, 'analogous');
  assert.equal(config.paletteSize, 7);
  assert.equal(config.colorPalette, 'generated');
  assert.equal(DEFAULT_CONFIG.colorPalette, 'prismPop');
  assert.deepEqual(normalizePaletteSettings('tetradic', 3), { harmony: 'tetradic', count: 4 });
});

test('OKLCH conversion creates valid sRGB hex colors, even outside gamut', () => {
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.equal(oklchToHex(1, 0, 0), '#FFFFFF');
  assert.match(oklchToHex(0.72, 1, 180), /^#[0-9A-F]{6}$/);
  assert.equal(contrastRatio('#FFFFFF', '#000000'), 21);
});

for (const harmony of Object.keys(HARMONIES)) {
  test(`${harmony}: generated palettes contain distinct, contrasting colors`, () => {
    for (const background of ['#0F172A', '#FFFFFF', '#808080', '#FF0000', '#2222FF']) {
      for (const count of [3, 5, 10]) {
        for (let seed = 1; seed <= 5; seed++) {
          const palette = generatePalette({ harmony, background, count }, seededRandom(seed * 32749));
          const expected = normalizePaletteSettings(harmony, count).count;
          assert.equal(palette.colors.length, expected);
          assert.equal(new Set(palette.colors).size, expected);
          assert.ok(Object.hasOwn(HARMONIES, palette.harmony));
          if (harmony !== 'random') assert.equal(palette.harmony, harmony);
          assert.ok(Object.isFrozen(palette.colors));
          for (const color of palette.colors) {
            assert.match(color, /^#[0-9A-F]{6}$/);
            assert.ok(contrastRatio(color, background) >= PALETTE_CONTRAST, `${color} on ${background}`);
          }
        }
      }
    }
  });
}

test('palette generation is reproducible with an injected RNG and changes with another seed', () => {
  const options = { harmony: 'random', count: 5, background: '#0f172a' };
  const first = generatePalette(options, seededRandom(1));
  assert.deepEqual(first, generatePalette(options, seededRandom(1)));
  assert.notDeepEqual(first, generatePalette(options, seededRandom(999)));
});

function sampleAll(config) {
  const sampler = new Sampler({
    algorithm: 'squaregrid', width: 400, height: 300, prismSize: 20, density: 100, ...config,
  }, seededRandom(328921));
  const initial = sampler.palette;
  for (let i = 0; i < 100000; i++) {
    const { done } = sampler.step();
    if (done) {
      assert.equal(sampler.palette, initial);
      return sampler;
    }
  }
  assert.fail('Sampling did not terminate.');
}

test('generated palette is resolved once per generation and used by every prism', () => {
  const sampler = sampleAll({ colorPalette: 'generated', paletteSize: 7, paletteHarmony: 'triadic' });
  assert.equal(sampler.palette.colors.length, 7);
  assert.equal(sampler.palette.harmony, 'triadic');
  assert.ok(sampler.points.length > 50);
  assert.ok(sampler.points.every(point => sampler.palette.colors.includes(point.color)));
  assert.equal(new Set(sampler.points.map(point => point.color)).size, 7);
});

test('preset, fixed, and full spectrum modes continue to behave independently', () => {
  const preset = sampleAll({ colorPalette: 'pastel' });
  assert.ok(preset.points.every(point => PALETTES.pastel.colors.includes(point.color)));

  const fixed = sampleAll({ colorPalette: 'generated', randomColors: false, baseColor: '#ABCDEF' });
  assert.deepEqual(fixed.palette.colors, ['#ABCDEF']);
  assert.ok(fixed.points.every(point => point.color === '#ABCDEF'));

  const full = sampleAll({ colorPalette: 'full' });
  assert.equal(full.palette.colors, null);
  assert.ok(full.points.every(point => /^hsl\(\d+, 88%, 62%\)$/.test(point.color)));
  assert.ok(new Set(full.points.map(point => point.color)).size > 10);
});
