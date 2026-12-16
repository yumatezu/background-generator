import { normalizePaletteSettings, DEFAULT_PALETTE_SIZE } from './core/palette.js';

/** User-editable defaults and palette definitions (no browser dependencies). */
export const PALETTES = {
  generated: { name: 'Random harmonious palette', colors: null },
  prismPop: { name: 'Prism Pop (Cyan, Mint, Pink, Lemon)', colors: ['#00FFFF', '#38BDF8', '#34D399', '#F472B6', '#FACC15', '#A78BFA', '#FB923C'] },
  pastel: { name: 'Soft Pastel Candy', colors: ['#93C5FD', '#A7F3D0', '#FBCFE8', '#FDE68A', '#DDD6FE', '#FED7AA', '#BAE6FD'] },
  cyberpunk: { name: 'Vibrant Neon', colors: ['#00F5D4', '#00BBF9', '#F15BB5', '#FEE440', '#9B5DE5', '#FF2A6D'] },
  oceanic: { name: 'Cool Aqua & Sky', colors: ['#00FFFF', '#22D3EE', '#38BDF8', '#60A5FA', '#2DD4BF', '#818CF8'] },
  full: { name: 'Full Spectrum Random', colors: null },
};

export const BACKGROUND_SWATCHES = [
  ['#FFFFFF', 'Pure White'], ['#F1F5F9', 'Soft Slate'], ['#0F172A', 'Deep Slate'],
  ['#18181B', 'Obsidian'], ['#FFFBEB', 'Warm Cream'], ['#ECFEFF', 'Ice Cyan'],
];
export const PRISM_SWATCHES = [
  ['#00FFFF', 'Electric Cyan'], ['#000000', 'Ink Black'], ['#FFFFFF', 'Pure White'],
  ['#38BDF8', 'Sky Blue'], ['#F472B6', 'Prism Pink'], ['#FACC15', 'Solar Yellow'],
];

export const RESOLUTIONS = [
  [1920, 1080, 'Full HD'], [2560, 1440, 'QHD'], [3840, 2160, '4K UHD'],
  [1080, 1080, 'Square'], [1080, 1920, 'Vertical / Mobile'],
];

export const DEFAULT_CONFIG = Object.freeze({
  width: 1920, height: 1080, baseImage: 'both',
  bgColor: '#0f172a', baseColor: '#00ffff', randomColors: true,
  colorPalette: 'prismPop', paletteHarmony: 'random', paletteSize: DEFAULT_PALETTE_SIZE, algorithm: 'poisson', prismSize: 50,
  randomSize: true, randomRotations: true, density: 80,
});

export const DEFAULT_SPEED = 30;
export const LIMITS = Object.freeze({
  width: [200, 7680], height: [200, 7680], prismSize: [20, 180],
  density: [1, 100], speed: [1, 100],
});

export function clampInteger(value, [min, max], fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

export function densityToClearance(density) {
  const t = (100 - density) / 99;
  return Math.round(2 + Math.pow(t, 1.45) * 118);
}

export function normalizeConfig(input = {}) {
  const config = { ...DEFAULT_CONFIG, ...input };
  for (const key of ['width', 'height', 'prismSize', 'density']) {
    config[key] = clampInteger(config[key], LIMITS[key], DEFAULT_CONFIG[key]);
  }
  for (const key of ['bgColor', 'baseColor']) {
    if (!/^#[0-9a-f]{6}$/i.test(config[key])) config[key] = DEFAULT_CONFIG[key];
  }
  if (!Object.hasOwn(PALETTES, config.colorPalette)) config.colorPalette = DEFAULT_CONFIG.colorPalette;
  if (!['both', 'filled', 'outline', 'circles'].includes(config.baseImage)) config.baseImage = DEFAULT_CONFIG.baseImage;
  const paletteSettings = normalizePaletteSettings(config.paletteHarmony, config.paletteSize);
  config.paletteHarmony = paletteSettings.harmony;
  config.paletteSize = paletteSettings.count;
  config.gap = densityToClearance(config.density);
  return Object.freeze(config);
}
