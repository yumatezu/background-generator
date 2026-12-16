import { ART_RADIUS, ART_SIZE, SHAPES } from './shapes.js';

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Shared by the asset previews and exported vector artwork. */
export function shapeMarkup(variant, color) {
  return SHAPES[variant].map(({ type, ...attributes }) => {
    const attrs = Object.entries(attributes)
      .map(([key, value]) => `${key}="${escapeAttribute(value === '@color' ? color : value)}"`).join(' ');
    return `<${type} ${attrs}/>`;
  }).join('\n');
}

export function previewMarkup(variant, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_SIZE} ${ART_SIZE}" aria-hidden="true">${shapeMarkup(variant, color)}</svg>`;
}

/** Serialize the same geometry as canvas into reusable SVG groups. */
export function createSVG(config, points) {
  const { width, height, bgColor } = config;
  const parts = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="100%" height="100%" fill="${escapeAttribute(bgColor)}"/>`,
  ];
  // Reuse every distinct variant/colour combination rather than duplicating paths.
  const symbols = new Map();
  for (const p of points) {
    const key = `${p.variant}|${p.color}`;
    if (!symbols.has(key)) symbols.set(key, { id: `shape-${symbols.size}`, p });
  }
  parts.push('<defs>');
  for (const { id, p } of symbols.values()) {
    parts.push(`<g id="${id}">${shapeMarkup(p.variant, p.color)}</g>`);
  }
  parts.push('</defs>');
  const center = ART_SIZE / 2;
  for (const p of points) {
    const { id } = symbols.get(`${p.variant}|${p.color}`);
    const deg = (p.rotation * 180 / Math.PI).toFixed(3);
    const sc = (p.radius / ART_RADIUS).toFixed(6);
    parts.push(`<use href="#${id}" transform="translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) rotate(${deg}) scale(${sc}) translate(-${center} -${center})"/>`);
  }
  parts.push('</svg>');
  return parts.join('\n');
}
