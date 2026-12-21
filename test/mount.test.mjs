// mount in a page that has a life of its own: other elements, other frameworks, more than one visit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mount, posterHtml } from '../src/index.mjs';
import { openPage, until } from './page.mjs';
import { skiPoints, gpx } from './ski-day.mjs';

async function withPage(body, run) {
  const page = openPage(body), stops = [];
  try { await run({ ...page, mount: (...args) => { const stop = mount(...args); stops.push(stop); return stop; } }); } finally {
    for (const stop of stops) stop?.();
    page.restore();
  }
}
const ready = root => until(() => !root.querySelector('#resort-search').disabled, 'the resort list');
async function pick(root, window, name) {
  const search = root.querySelector('#resort-search');
  search.value = name;
  search.dispatchEvent(new window.Event('input'));
  root.querySelector('#resort-results li').click();
  await until(() => root.querySelector('#poster-preview svg'), 'the preview');
}
function drop(window) {
  const file = new File([gpx(skiPoints())], 'day.gpx');
  const event = new window.Event('drop', { bubbles: true, cancelable: true });
  event.dataTransfer = { types: ['Files'], items: [], files: [file] };
  window.dispatchEvent(event);
  return event;
}

const HOST = `<a id="download">Brochure</a><p id="paper">News</p><span data-size="M">Medium</span>
  <input type="radio" name="design" value="shirt" checked><input type="radio" name="orientation" value="north" checked><div id="here"></div>`;

test('the rest of the page keeps its texts, ids and choices', () => withPage(HOST, async ({ window, document, mount }) => {
  const root = document.getElementById('here');
  mount(root);
  await ready(root);
  await pick(root, window, 'Zermatt');
  assert.equal(document.querySelector('[data-size="M"]').textContent, 'Medium');
  assert.ok([...document.querySelectorAll('body > input')].every(i => i.checked));
  assert.equal(document.querySelector('a#download').textContent, 'Brochure');
  assert.equal(root.querySelector('#download').disabled, false);
  assert.match(root.querySelector('[data-size="pdf"]').textContent, /MB/);
}));

test('it can be mounted before it is in the page, and in a shadow root', () => withPage('<div id="host"></div>', async ({ window, document, mount }) => {
  const loose = document.createElement('div');
  mount(loose);
  await ready(loose);
  const inside = document.createElement('div');
  document.getElementById('host').attachShadow({ mode: 'open' }).append(inside);
  mount(inside);
  await ready(inside);
  await pick(inside, window, 'Zermatt');
}));

test('a second mount on the same element changes nothing', () => withPage('<div id="here"></div>', async ({ window, document, mount }) => {
  const root = document.getElementById('here');
  const stop = mount(root);
  assert.equal(typeof stop, 'function');
  assert.equal(mount(root), stop);
  await ready(root);
  drop(window);
  await until(() => root.querySelector('#picks li'), 'the day');
  assert.equal(root.querySelectorAll('#days-list li').length, 1);
}));

test('stop ends all of it, and the element can be mounted again', () => withPage('<div id="here"></div>', async ({ window, document, workers, mount }) => {
  const root = document.getElementById('here');
  const stop = mount(root);
  await ready(root);
  await pick(root, window, 'Zermatt');
  await until(() => workers.length, 'a terrain job');
  stop();
  stop();
  assert.ok(workers.every(w => !w.running));
  assert.equal(root.innerHTML, '');
  assert.equal(drop(window).defaultPrevented, false, 'a file dropped now is not for the poster');
  const count = workers.length;
  await new Promise(r => setTimeout(r, 200));
  assert.equal(workers.length, count, 'no worker comes back');

  mount(root);
  await ready(root);
  assert.equal(drop(window).defaultPrevented, true);
  await until(() => root.querySelector('#picks li'), 'the day');
  assert.equal(root.querySelectorAll('#days-list li').length, 1);
}));

test('stop leaves markup rendered at build time as it was', () => withPage(`<div id="here" class="piste-poster">${posterHtml({ heading: 'Mine' })}</div>`, async ({ window, document, mount }) => {
  const root = document.getElementById('here'), before = root.innerHTML;
  const stop = mount(root);
  await ready(root);
  await pick(root, window, 'Zermatt');
  stop();
  assert.equal(root.innerHTML, before);
  mount(root);
  await ready(root);
  assert.equal(root.querySelector('h1').textContent, 'Mine');
}));

test('a stop before the resort list has arrived is quiet', () => withPage('<div id="here"></div>', async ({ document, mount }) => {
  const errors = [], { error } = console;
  console.error = (...args) => errors.push(args);
  try {
    mount(document.getElementById('here'))();
    await new Promise(r => setTimeout(r, 100));
  } finally { console.error = error; }
  assert.deepEqual(errors, []);
}));

test('a download embeds the page\'s own font and the package\'s others; low ground gets contours', () => withPage('<div id="here"></div>', async ({ window, document, workers, fetched, mount }) => {
  const root = document.getElementById('here');
  mount(root, { heading: 'Snow', fonts: { plex: 'https://example.org/mine.woff2' } });
  assert.equal(root.querySelector('h1').textContent, 'Snow');
  await ready(root);
  await pick(root, window, 'Romme Alpin');
  await until(() => workers[0]?.jobs.length, 'a terrain job');
  assert.equal(workers[0].jobs[0].terrain.lowest, 0);
  const svg = root.querySelector('input[value="svg"]');
  svg.checked = true;
  svg.dispatchEvent(new window.Event('change'));
  root.querySelector('#download').click();
  await until(() => fetched.filter(u => u.endsWith('.woff2')).length === 3, 'three fonts');
  assert.ok(fetched.includes('https://example.org/mine.woff2'));
  assert.ok(fetched.some(u => u.endsWith('/fonts/fondamento-latin-400-normal.woff2')));
}));
