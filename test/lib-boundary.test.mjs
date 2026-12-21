import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const LIB = new URL('../src/', import.meta.url).pathname;

const walk = dir => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap(d => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);

test('src imports no Node or file-system code', () => {
  const bad = /from ['"](node:|fs['"]|path['"]|pngjs|sharp)|\/scripts\//;
  const files = fs.existsSync(LIB) ? walk(LIB).filter(f => f.endsWith('.mjs')) : [];
  for (const f of files) {
    const hit = fs.readFileSync(f, 'utf8').split('\n').find(l => bad.test(l));
    assert.equal(hit, undefined, `${f}: ${hit}`);
  }
});
