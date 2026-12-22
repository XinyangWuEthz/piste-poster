import test from 'node:test';
import assert from 'node:assert/strict';
import { pngSize, steady } from '../src/browser/raster.mjs';

test('pngSize scales a big poster down to the pixel budget, keeping the aspect', () => {
  const { width, height } = pngSize(4961, 7016, { maxPixels: 16_000_000 });
  assert.ok(Number.isInteger(width) && Number.isInteger(height));
  assert.ok(width * height <= 16_000_000);
  assert.ok(Math.abs(width / height - 4961 / 7016) / (4961 / 7016) < 0.001);
});

test('pngSize leaves a poster within the budget unchanged', () => {
  assert.deepEqual(pngSize(4961, 7016, { maxPixels: 36_000_000 }), { width: 4961, height: 7016 });
});

// Safari loads the fonts and pictures inside an SVG image only once it is first drawn, each in its own time.
const drawings = list => { let n = 0; return { sample: () => list[Math.min(n++, list.length - 1)], count: () => n }; };

test('steady waits until a drawing has stopped changing', async () => {
  const d = drawings(['bare', 'bare', 'title', 'title', 'title', 'numerals', 'mountains']);
  assert.equal(await steady(d.sample, { same: 4, pause: 0 }), true);
  assert.equal(d.count(), 10, 'four drawings alike after the last change');
});

test('steady is done after a few drawings when nothing is missing', async () => {
  const d = drawings(['all']);
  assert.equal(await steady(d.sample, { same: 4, pause: 0 }), true);
  assert.equal(d.count(), 4);
});

test('steady gives up on a drawing that never settles', async () => {
  let n = 0;
  assert.equal(await steady(() => n++, { same: 4, pause: 1, limit: 30 }), false);
});
