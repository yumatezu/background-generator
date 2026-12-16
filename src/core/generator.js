import { Sampler } from './sampler.js';

/**
 * Schedules incremental generation independently of the DOM and rendering details.
 * The renderer owns visual animation; the sampler owns point placement.
 */
export class BackgroundGenerator {
  constructor(renderer, { onUpdate = () => {}, onError = console.error, speed = 30 } = {}) {
    this.renderer = renderer;
    this.onUpdate = onUpdate;
    this.onError = onError;
    this.speed = speed;
    this.status = 'idle';
    this.frame = null;
    this.lastTime = null;
    this.tick = this.tick.bind(this);
  }

  notify() {
    this.onUpdate({ status: this.status, count: this.sampler?.points.length ?? 0 });
  }

  cancel() {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  start(config) {
    this.cancel();
    try {
      this.sampler = new Sampler(config);
      this.renderer.reset(this.sampler.config);
      this.done = false;
      this.status = 'generating';
      this.lastTime = null;
      this.notify();
      this.schedule();
    } catch (error) {
      this.fail(error);
    }
  }

  schedule() {
    if (this.frame === null) this.frame = requestAnimationFrame(this.tick);
  }

  pause() {
    if (!['generating', 'finishing', 'paused'].includes(this.status)) return;
    if (this.status === 'paused') {
      this.status = this.resumeStatus ?? 'generating';
      this.lastTime = null;
      this.schedule();
    } else {
      this.resumeStatus = this.status;
      this.status = 'paused';
      this.cancel();
    }
    this.notify();
  }

  finish() {
    if (!['generating', 'paused'].includes(this.status)) return;
    this.renderer.flush();
    this.status = 'finishing';
    this.lastTime = null;
    this.notify();
    this.schedule();
  }

  tick(now) {
    this.frame = null;
    if (!['generating', 'finishing'].includes(this.status)) return;
    try {
      const fast = this.status === 'finishing';
      const limit = fast ? Infinity : Math.max(1, Math.round((this.speed / 18) ** 2.1));
      const budget = fast ? 12 : 8;
      const start = performance.now();
      let placed = 0;
      while (!this.done && placed < limit && performance.now() - start < budget) {
        const { done, point } = this.sampler.step();
        this.done = done;
        if (point) {
          this.renderer.add(point, !fast);
          placed++;
        }
      }
      const delta = this.lastTime === null ? 16.7 : Math.min(50, now - this.lastTime);
      this.lastTime = now;
      if (fast) this.renderer.paint();
      else this.renderer.render(delta);
      if (this.done && !this.renderer.animations.length) this.status = 'complete';
      this.notify();
      if (this.status !== 'complete') this.schedule();
    } catch (error) {
      this.fail(error);
    }
  }

  fail(error) {
    this.cancel();
    this.status = 'error';
    this.notify();
    this.onError(error);
  }
}
