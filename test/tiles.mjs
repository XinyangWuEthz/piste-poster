// Terrain tiles from disk and PNG data URLs, for the terrain tests.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

export const diskTiles = (dir, z) => (tx, ty) => PNG.sync.read(fs.readFileSync(path.join(dir, `${z}_${tx}_${ty}.png`))).data;

export function pngDataUrl({ width, height, rgba }) {
  const png = new PNG({ width, height });
  png.data.set(rgba);
  return `data:image/png;base64,${PNG.sync.write(png).toString('base64')}`;
}
