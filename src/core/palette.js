/**
 * Dependency-free, perceptual color palette generation.
 * Hue relationships are defined in OKLCH; colors are gamut-mapped to sRGB
 * and adjusted to contrast with the selected wallpaper background.
 */
export const HARMONIES = Object.freeze({
  random: 'Random harmony',
  analogous: 'Analogous',
  complementary: 'Complementary',
  splitComplementary: 'Split complementary',
  triadic: 'Triadic',
  tetradic: 'Tetradic',
  monochromatic: 'Monochromatic',
});

export const PALETTE_SIZE_RANGE = Object.freeze([3, 10]);
export const DEFAULT_PALETTE_SIZE = 5;
export const PALETTE_CONTRAST = 3;

const HUE_ANCHORS = {
  complementary: [0, 180],
  splitComplementary: [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
};

export function normalizePaletteSettings(harmony, count) {
  const value = Number.parseInt(count, 10);
  const mode = typeof harmony === 'string' && Object.hasOwn(HARMONIES, harmony) ? harmony : 'random';
  const min = mode === 'tetradic' ? 4 : PALETTE_SIZE_RANGE[0];
  return {
    harmony: mode,
    count: Number.isFinite(value)
      ? Math.max(min, Math.min(PALETTE_SIZE_RANGE[1], value))
      : DEFAULT_PALETTE_SIZE,
  };
}

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const degrees = angle => (angle % 360 + 360) % 360;

function linearize(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function encode(value) {
  const v = clamp(value);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

/** Relative luminance of a six-digit sRGB hex color. */
export function relativeLuminance(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new TypeError('Expected a six-digit hex color.');
  }
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => linearize(Number.parseInt(channel, 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(first, second) {
  const a = relativeLuminance(first), b = relativeLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Convert OKLCH via OKLab to linear sRGB.
function oklchToLinearRgb(lightness, chroma, hue) {
  const radians = hue * Math.PI / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function inGamut(rgb) {
  return rgb.every(channel => channel >= -1e-7 && channel <= 1 + 1e-7);
}

/** Reduce chroma, not hue or lightness, when a color is outside sRGB. */
export function oklchToHex(lightness, chroma, hue) {
  const L = clamp(lightness);
  let low = 0;
  let high = Math.max(0, chroma);
  let rgb = oklchToLinearRgb(L, high, degrees(hue));
  if (!inGamut(rgb)) {
    for (let i = 0; i < 20; i++) {
      const mid = (low + high) / 2;
      if (inGamut(oklchToLinearRgb(L, mid, degrees(hue)))) low = mid;
      else high = mid;
    }
    rgb = oklchToLinearRgb(L, low, degrees(hue));
  }
  return '#' + rgb.map(channel => Math.round(encode(channel) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hueOffset(harmony, index, count) {
  if (harmony === 'monochromatic') return 0;
  if (harmony === 'analogous') return -40 + index * 80 / (count - 1);

  const anchors = HUE_ANCHORS[harmony];
  const anchor = anchors[index % anchors.length];
  // Additional colors extend the anchor groups rather than introducing unrelated hues.
  const repetition = Math.floor(index / anchors.length);
  const spread = repetition ? (repetition % 2 ? 1 : -1) * Math.ceil(repetition / 2) * 9 : 0;
  return anchor + spread;
}

/**
 * Find the OKLCH lightness boundary at which the requested foreground reaches
 * the contrast target. Keep an interior margin to avoid rounding near the
 * boundary and reserve enough lightness range for distinctive swatches.
 */
function contrastBoundary(background, hue, chroma, lighter) {
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    const color = oklchToHex(middle, chroma, hue);
    const acceptable = contrastRatio(color, background) >= PALETTE_CONTRAST + 0.05;
    if (lighter) {
      if (acceptable) high = middle;
      else low = middle;
    } else {
      if (acceptable) low = middle;
      else high = middle;
    }
  }
  return lighter ? high : low;
}

function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Generate a new finite palette once per wallpaper.
 *
 * @param {{harmony?: string, count?: number, background?: string}} options
 * @param {() => number} random - Injectable RNG returning a value in [0, 1).
 * @returns {{harmony: string, colors: readonly string[]}}
 */
export function generatePalette(options = {}, random = Math.random) {
  const { harmony, count } = normalizePaletteSettings(options.harmony, options.count);
  const background = /^#[0-9a-f]{6}$/i.test(options.background) ? options.background : '#0F172A';
  const choices = Object.keys(HARMONIES).filter(key => key !== 'random' && !(count === 3 && key === 'tetradic'));
  const selected = harmony === 'random' ? choices[Math.floor(random() * choices.length)] : harmony;
  const seedHue = random() * 360;
  // Use the side with more usable contrast, including for mid-tone backgrounds.
  const lighter = contrastRatio(background, '#FFFFFF') >= contrastRatio(background, '#000000');
  // One common chroma character ties the colors together: gentle or vivid.
  const baseChroma = 0.09 + random() * 0.15;
  const levels = Array.from({ length: count }, (_, i) => i / (count - 1));
  if (selected !== 'monochromatic') shuffle(levels, random);
  const colors = [];

  for (let i = 0; i < count; i++) {
    const hue = degrees(seedHue + hueOffset(selected, i, count));
    const chroma = baseChroma * (0.85 + random() * 0.3);
    const boundary = contrastBoundary(background, hue, chroma, lighter);
    const level = levels[i];
    const lightness = lighter
      ? boundary + (1 - boundary) * (0.26 + 0.52 * level)
      : boundary * (0.35 + 0.56 * level);
    let color = oklchToHex(lightness, chroma, hue);

    // Quantization in sRGB can occasionally merge near-gamut colors. Move
    // progressively toward the high-contrast end until a distinct color exists.
    let adjustment = lightness;
    while (colors.includes(color) || contrastRatio(color, background) < PALETTE_CONTRAST) {
      adjustment = lighter ? Math.min(1, adjustment + 0.004) : Math.max(0, adjustment - 0.004);
      color = oklchToHex(adjustment, chroma, hue);
      if (adjustment === 0 || adjustment === 1) break;
    }
    colors.push(color);
  }
  return Object.freeze({ harmony: selected, colors: Object.freeze(colors) });
}
