// PNG output for the browser: a pure size cap, an RGBA -> PNG data URL encoder that runs in a
// worker, and SVG -> PNG Blob on the main thread. Browser globals are touched only inside functions.

// Largest PNG the device can be trusted to build: phones (coarse pointer) get a lower cap.
export const maxPixels = () => matchMedia('(pointer: coarse)').matches ? 16_000_000 : 36_000_000;

// Scale width x height down, proportionally and to whole pixels, until it fits maxPixels.
export function pngSize(w, h, { maxPixels: cap }) {
  if (w * h <= cap) return { width: w, height: h };
  const k = Math.sqrt(cap / (w * h));
  return { width: Math.floor(w * k), height: Math.floor(h * k) };
}

const bytesToBase64 = bytes => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

// encodePng for renderMap: { width, height, rgba } -> Promise<'data:image/png;base64,...'>. DOM-free.
export async function browserPng({ width, height, rgba }) {
  const canvas = new OffscreenCanvas(width, height);
  const px = new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.byteLength);
  canvas.getContext('2d').putImageData(new ImageData(px, width, height), 0, 0);
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return `data:image/png;base64,${bytesToBase64(new Uint8Array(await blob.arrayBuffer()))}`;
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/** Calls sample() until it has given the same value `same` times in a row, `pause` ms apart → true; false once `limit`
 *  ms have passed without that. */
export async function steady(sample, { same = 6, pause = 100, limit = 10_000 } = {}) {
  const end = performance.now() + limit;
  let last = sample();
  for (let alike = 1; alike < same;) {
    if (performance.now() > end) return false;
    await wait(pause);
    const next = sample();
    alike = next === last ? alike + 1 : 1;
    last = next;
  }
  return true;
}

// Safari calls an SVG image decoded before the fonts and pictures inside it are there, and starts on the fonts only
// when it is first drawn. So it is drawn small until nothing more appears; the first full drawing could lack its texts.
async function drawnInFull(img, width, height) {
  const k = 480 / Math.max(width, height), canvas = document.createElement('canvas');
  const w = canvas.width = Math.ceil(width * k), h = canvas.height = Math.ceil(height * k);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return steady(() => {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    let hash = 0;
    for (const v of new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer)) hash = (Math.imul(hash, 31) + v) | 0;
    return hash;
  });
}

// Main thread: SVG markup -> image Blob (PNG, or `type` such as image/jpeg at `quality`) of exactly width x height.
// The SVG needs width/height (or a viewBox) and may embed fonts and images as data URLs.
export async function rasterise(svg, width, height, { type = 'image/png', quality } = {}) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    await drawnInFull(img, width, height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(b => b ? resolve(b) : reject(new Error('image encoding failed (canvas too large?)')), type, quality));
  } finally {
    URL.revokeObjectURL(url);
  }
}
