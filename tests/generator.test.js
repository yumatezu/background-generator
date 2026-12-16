import test from 'node:test';
import assert from 'node:assert/strict';
import { BackgroundGenerator } from '../src/core/generator.js';

test('generation lifecycle schedules a single frame, pauses, resumes and finishes', () => {
  let frameId = 0;
  const pending = new Map();
  const previousRequest = globalThis.requestAnimationFrame;
  const previousCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = callback => {
    pending.set(++frameId, callback);
    return frameId;
  };
  globalThis.cancelAnimationFrame = id => pending.delete(id);
  const renderer = {
    animations: [], settled: [],
    reset(config) { this.config = config; this.animations = []; this.settled = []; },
    add(p, animate) { (animate ? this.animations : this.settled).push(p); },
    render() { this.flush(); },
    paint() {},
    flush() { this.settled.push(...this.animations); this.animations = []; },
  };
  const statuses = [];
  const tick = () => {
    assert.equal(pending.size, 1);
    const [id, cb] = pending.entries().next().value;
    pending.delete(id);
    cb(performance.now());
  };
  try {
    const generator = new BackgroundGenerator(renderer, { onUpdate: state => statuses.push(state), onError: error => { throw error; }, speed: 100 });
    generator.start({ algorithm: 'squaregrid', width: 320, height: 240, prismSize: 35, density: 100 });
    tick();
    generator.pause();
    assert.equal(generator.status, 'paused');
    assert.equal(pending.size, 0);
    generator.pause();
    assert.equal(generator.status, 'generating');
    assert.equal(pending.size, 1);
    generator.finish();
    assert.equal(generator.status, 'finishing');
    assert.equal(pending.size, 1);
    for (let i = 0; i < 1000 && generator.status !== 'complete'; i++) tick();
    assert.equal(generator.status, 'complete');
    assert.equal(pending.size, 0);
    assert.equal(renderer.settled.length, generator.sampler.points.length);
    assert.ok(statuses.some(s => s.status === 'paused'));
    assert.ok(statuses.some(s => s.status === 'finishing'));

    const previousSampler = generator.sampler;
    generator.start({ width: 200, height: 200 });
    assert.notEqual(generator.sampler, previousSampler);
    assert.equal(renderer.settled.length, 0);
    assert.equal(pending.size, 1);
    generator.cancel();
    assert.equal(pending.size, 0);
  } finally {
    globalThis.requestAnimationFrame = previousRequest;
    globalThis.cancelAnimationFrame = previousCancel;
  }
});
