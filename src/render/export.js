import { createSVG } from './svg.js';

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function canvasBlob(canvas, type) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The browser could not encode this image.')), type, 0.95);
  });
}

/** Export a snapshot of the currently generated points, even while paused/running. */
export async function exportImage(format, sampler, renderer) {
  const { config, points } = sampler;
  const stem = `prism-background-${config.width}x${config.height}`;
  if (format === 'svg') {
    download(new Blob([createSVG(config, points)], { type: 'image/svg+xml;charset=utf-8' }), stem + '.svg');
  } else {
    renderer.flush();
    const blob = await canvasBlob(renderer.settled, format === 'jpeg' ? 'image/jpeg' : 'image/png');
    download(blob, stem + (format === 'jpeg' ? '.jpg' : '.png'));
  }
}
