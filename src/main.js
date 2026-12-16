import { CanvasRenderer } from './render/canvas.js';
import { exportImage } from './render/export.js';
import { BackgroundGenerator } from './core/generator.js';
import { Controls } from './ui/controls.js';
import { Workspace } from './ui/workspace.js';

// Application composition: this is the only file that wires the UI to the engine.
const controls = new Controls();
const workspace = new Workspace();
try {
  const renderer = new CanvasRenderer(workspace.canvas);
  const generator = new BackgroundGenerator(renderer, {
    onUpdate: state => workspace.update(state),
    onError: error => workspace.showError('Generation error', error.message),
    speed: controls.getSpeed(),
  });

  function regenerate() {
    generator.start(controls.read());
    if (generator.status !== 'error') controls.showPalette(generator.sampler.palette, generator.sampler.config);
    workspace.fit();
    if (workspace.mobile.matches) workspace.setSidebar(false);
  }

  document.getElementById('btnStart').addEventListener('click', regenerate);
  document.getElementById('btnPause').addEventListener('click', () => generator.pause());
  document.getElementById('btnInstant').addEventListener('click', () => generator.finish());
  controls.speed.addEventListener('input', () => { generator.speed = controls.getSpeed(); });

  for (const button of document.querySelectorAll('[data-export]')) {
    button.addEventListener('click', async () => {
      try {
        await exportImage(button.dataset.export, generator.sampler, renderer);
      } catch (error) {
        workspace.showError('Export error', error.message);
      }
    });
  }

  regenerate();
} catch (error) {
  workspace.update({ status: 'error', count: 0 });
  workspace.showError('Unable to start', error.message);
}
