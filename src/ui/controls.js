import {
  DEFAULT_CONFIG, DEFAULT_SPEED, LIMITS, PALETTES, RESOLUTIONS, BACKGROUND_SWATCHES, PRISM_SWATCHES,
  clampInteger, densityToClearance, normalizeConfig,
} from '../config.js';
import { HARMONIES, PALETTE_SIZE_RANGE, normalizePaletteSettings } from '../core/palette.js';
import { ALGORITHM_GROUPS } from '../algorithms/index.js';
import { previewMarkup } from '../render/svg.js';

const element = id => document.getElementById(id);

function option(value, label) {
  return new Option(label, value);
}

function configureRange(input, key) {
  const [min, max] = LIMITS[key];
  input.min = min;
  input.max = max;
}

/** Owns the settings panel, with no knowledge of the renderer or sampler. */
export class Controls {
  constructor() {
    this.fields = {
      width: element('resW'), height: element('resH'), baseImage: element('baseImage'),
      bgColor: element('bgColor'), baseColor: element('baseColor'), randomColors: element('randomColors'),
      colorPalette: element('colorPalette'), paletteHarmony: element('paletteHarmony'),
      paletteSize: element('paletteSize'), algorithm: element('algorithm'), prismSize: element('prismSize'),
      randomSize: element('randomSize'), randomRotations: element('randomRotations'), density: element('density'),
    };
    this.speed = element('animSpeed');
    this.preset = element('resPreset');
    this.filled = element('basePreviewFilled');
    this.outline = element('basePreviewOutline');
    this.initializeOptions();
    this.setDefaults();
    this.bindSettings();
  }

  initializeOptions() {
    for (const [width, height, label] of RESOLUTIONS) {
      this.preset.append(option(`${width}x${height}`, `${width} × ${height} (${label})`));
    }
    this.preset.append(option('custom', 'Custom dimensions…'));
    for (const [id, palette] of Object.entries(PALETTES)) this.fields.colorPalette.append(option(id, palette.name));
    for (const [id, label] of Object.entries(HARMONIES)) this.fields.paletteHarmony.append(option(id, label));
    for (let count = PALETTE_SIZE_RANGE[0]; count <= PALETTE_SIZE_RANGE[1]; count++) {
      this.fields.paletteSize.append(option(count, `${count}`));
    }
    for (const group of ALGORITHM_GROUPS) {
      const optgroup = document.createElement('optgroup');
      optgroup.label = group.label;
      for (const algo of group.algorithms) optgroup.append(option(algo.id, algo.label));
      this.fields.algorithm.append(optgroup);
    }
    this.filled.querySelector('.preview-art').innerHTML = previewMarkup('filled', '#00ffff');
    this.outline.querySelector('.preview-art').innerHTML = previewMarkup('outline', '#000000');

    for (const key of ['width', 'height', 'prismSize', 'density']) configureRange(this.fields[key], key);
    configureRange(this.speed, 'speed');
    this.addSwatches('bgSwatches', BACKGROUND_SWATCHES, 'bgColor');
    this.addSwatches('prismSwatches', PRISM_SWATCHES, 'baseColor');
  }

  setDefaults() {
    for (const [key, field] of Object.entries(this.fields)) {
      if (field.type === 'checkbox') field.checked = DEFAULT_CONFIG[key];
      else field.value = DEFAULT_CONFIG[key];
    }
    if (window.matchMedia('(orientation: portrait)').matches) {
      this.fields.width.value = 1080;
      this.fields.height.value = 1920;
    }
    this.speed.value = DEFAULT_SPEED;
    this.syncPreset();
    this.refreshLabels();
    this.syncColorMode();
    this.syncArtwork();
  }

  addSwatches(containerId, swatches, key) {
    const container = element(containerId);
    for (const [color, name] of swatches) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'swatch';
      button.title = `${name} (${color})`;
      button.setAttribute('aria-label', `Set ${key === 'bgColor' ? 'background' : 'prism'} color to ${name}`);
      button.dataset.color = color.toLowerCase();
      button.style.setProperty('--swatch-color', color);
      button.addEventListener('click', () => {
        this.fields[key].value = color.toLowerCase();
        if (key === 'baseColor') this.fields.randomColors.checked = false;
        this.syncColorMode();
      });
      container.append(button);
    }
  }

  syncColorMode() {
    this.syncPaletteOptions();
    const isRandom = this.fields.randomColors.checked;
    this.fields.colorPalette.disabled = !isRandom;
    const isGenerated = isRandom && this.fields.colorPalette.value === 'generated';
    element('generatedPaletteControls').hidden = !isGenerated;
    this.fields.paletteHarmony.disabled = !isGenerated;
    this.fields.paletteSize.disabled = !isGenerated;
    element('baseColorWrapper').classList.toggle('is-muted', isRandom);
    for (const [id, key] of [['bgSwatches', 'bgColor'], ['prismSwatches', 'baseColor']]) {
      for (const button of element(id).querySelectorAll('button')) {
        const pressed = button.dataset.color === this.fields[key].value && (key !== 'baseColor' || !isRandom);
        button.setAttribute('aria-pressed', String(pressed));
      }
    }
  }

  syncPaletteOptions() {
    const harmony = this.fields.paletteHarmony.value;
    for (const option of this.fields.paletteSize.options) {
      option.disabled = normalizePaletteSettings(harmony, option.value).count !== Number(option.value);
    }
    this.fields.paletteSize.value = normalizePaletteSettings(harmony, this.fields.paletteSize.value).count;
  }

  showPalette(palette, config) {
    const wrapper = element('activePalette');
    const strip = element('activePaletteSwatches');
    // The preview reflects the wallpaper in use, not unapplied settings.
    wrapper.hidden = !palette.colors;
    strip.replaceChildren();
    if (!palette.colors) return;
    const name = palette.harmony ? HARMONIES[palette.harmony]
      : config.randomColors ? PALETTES[config.colorPalette].name : 'Single color';
    element('activePaletteName').textContent = name;
    strip.setAttribute('aria-label', `Current palette: ${palette.colors.join(', ')}`);
    for (const color of palette.colors) {
      const swatch = document.createElement('span');
      swatch.style.backgroundColor = color;
      swatch.title = color;
      swatch.setAttribute('aria-hidden', 'true');
      strip.append(swatch);
    }
  }

  syncArtwork() {
    const mode = this.fields.baseImage.value;
    const filled = ['both', 'filled'].includes(mode);
    const outline = ['both', 'outline'].includes(mode);
    this.filled.setAttribute('aria-pressed', String(filled));
    this.outline.setAttribute('aria-pressed', String(outline));
    element('basePreviewHint').textContent = {
      both: '50 / 50 Random Mix', filled: 'Simple Prism Only',
      outline: 'Outline Only', circles: 'Circles Mode',
    }[mode];
  }

  toggleArtwork(variant) {
    const mode = this.fields.baseImage.value;
    let filled = ['both', 'filled'].includes(mode), outline = ['both', 'outline'].includes(mode);
    if (variant === 'filled') filled = !filled;
    else outline = !outline;
    this.fields.baseImage.value = filled ? (outline ? 'both' : 'filled') : (outline ? 'outline' : 'circles');
    this.syncArtwork();
  }

  syncPreset() {
    const value = `${this.fields.width.value}x${this.fields.height.value}`;
    this.preset.value = [...this.preset.options].some(o => o.value === value) ? value : 'custom';
  }

  refreshLabels() {
    const speed = +this.speed.value;
    const name = speed <= 15 ? 'Slow' : speed <= 40 ? 'Normal' : speed <= 75 ? 'Fast' : 'Turbo';
    element('speedVal').textContent = `${name} (${speed})`;
    element('prismSizeVal').textContent = `${this.fields.prismSize.value}px`;
    const density = +this.fields.density.value;
    element('densityVal').textContent = `${density} (${densityToClearance(density)}px gap)`;
  }

  bindSettings() {
    this.fields.baseImage.addEventListener('change', () => this.syncArtwork());
    this.filled.addEventListener('click', () => this.toggleArtwork('filled'));
    this.outline.addEventListener('click', () => this.toggleArtwork('outline'));
    this.preset.addEventListener('change', () => {
      if (this.preset.value !== 'custom') {
        [this.fields.width.value, this.fields.height.value] = this.preset.value.split('x');
      }
    });
    for (const field of [this.fields.width, this.fields.height]) {
      field.addEventListener('input', () => this.syncPreset());
    }
    element('btnSwapDims').addEventListener('click', () => {
      [this.fields.width.value, this.fields.height.value] = [this.fields.height.value, this.fields.width.value];
      this.syncPreset();
    });
    this.fields.bgColor.addEventListener('input', () => this.syncColorMode());
    this.fields.baseColor.addEventListener('input', () => {
      this.fields.randomColors.checked = false;
      this.syncColorMode();
    });
    this.fields.randomColors.addEventListener('change', () => this.syncColorMode());
    this.fields.colorPalette.addEventListener('change', () => this.syncColorMode());
    this.fields.paletteHarmony.addEventListener('change', () => this.syncPaletteOptions());
    for (const range of [this.speed, this.fields.density, this.fields.prismSize]) {
      range.addEventListener('input', () => this.refreshLabels());
    }
  }

  read() {
    const data = Object.fromEntries(Object.entries(this.fields).map(([key, field]) =>
      [key, field.type === 'checkbox' ? field.checked : field.value]));
    const config = normalizeConfig(data);
    this.fields.width.value = config.width;
    this.fields.height.value = config.height;
    this.syncPreset();
    return config;
  }

  getSpeed() {
    return clampInteger(this.speed.value, LIMITS.speed, DEFAULT_SPEED);
  }
}
