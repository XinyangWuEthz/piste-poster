// Checks on the tool's markup and stylesheet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { posterHtml, ATTRIBUTION } from '../src/index.mjs';

const html = posterHtml();
const text = html.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const css = fs.readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

test('it has the resort search', () => {
  assert.match(html, /<input[^>]*id="resort-search"[^>]*>/);
  assert.match(html.match(/<input[^>]*id="resort-search"[^>]*>/)?.[0] ?? '', /type="search"/);
  assert.match(html, /role="listbox"[^>]*id="resort-results"|id="resort-results"[^>]*role="listbox"/);
});

test('it has the editable title, the preview and the downloads', () => {
  assert.match(html, /<input[^>]*id="poster-title"/);
  assert.match(html, /id="poster-preview"/);
  for (const label of ['PDF', 'SVG', 'JPG']) assert.ok(text.includes(`>${label}<`), label);
  assert.doesNotMatch(html, /Maps only|name="dl-kind"|id="download-panel/);
});

test('an empty search result has a place to say so, read out when it changes', () => {
  const none = html.match(/<p[^>]*id="resort-none"[^>]*>/)?.[0];
  assert.ok(none, 'no-results note');
  assert.match(none, /aria-live="polite"/);
  const rule = css.match(/\.none[^{]*:empty\s*\{[^}]*\}/)?.[0] ?? '';
  assert.ok(rule, 'the empty rule is found');
  assert.doesNotMatch(rule, /display:\s*none/, 'stays in the accessibility tree while empty');
});

test('the status list announces changes politely', () =>
  assert.match(html.match(/<ul[^>]*id="resort-status"[^>]*>/)?.[0] ?? '', /aria-live="polite"/));

test('no overview status row: the Mountains row is made by the script', () => {
  assert.doesNotMatch(text, /Overview/i);
  assert.doesNotMatch(html, /id="[^"]*overview[^"]*"/i);
});

test('it has a place for the download notes', () => assert.match(html, /<p[^>]*id="download-note"[^>]*aria-live="polite"/));

test('downloads start disabled: nothing is composed without a resort', () => {
  const button = html.match(/<button[^>]*id="download"[^>]*>/)?.[0];
  assert.ok(button, 'download button');
  assert.match(button, /\sdisabled/);
});

test('for SVG it says how to keep the fonts in an editor', () => {
  const note = html.match(/<p[^>]*id="font-note"[^>]*>[\s\S]*?<\/p>/)?.[0];
  assert.ok(note, 'font note');
  assert.match(note.match(/<p[^>]*>/)[0], /\shidden/, 'hidden: PDF is the default format');
  assert.ok(text.includes('In Illustrator or Inkscape, install IBM Plex Sans and Fondamento (both free), or use the PDF.'));
});

test('it states what the map servers see', () =>
  assert.ok(text.includes('Your choices and files stay in this browser. The map data servers see which areas are drawn.')));

test('it credits OpenStreetMap, OpenSkiMap and the terrain sources', () => assert.ok(text.includes(ATTRIBUTION)));

test('no Chinese text on the page', () => assert.doesNotMatch(html, /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/));

test('paper: phone first, then twelve print sizes in three groups, A2 selected', () => {
  const select = html.match(/<select[^>]*id="paper"[^>]*>[\s\S]*?<\/select>/)?.[0];
  assert.ok(select, 'paper select');
  assert.deepEqual([...select.matchAll(/<optgroup label="([^"]+)"/g)].map(m => m[1]), ['Screen', 'A sizes', 'Centimetres', 'Inches']);
  const options = [...select.matchAll(/<option[^>]*>/g)].map(m => m[0]);
  assert.equal(options.length, 13);
  assert.match(options[0], /value="phone"/);
  assert.deepEqual(options.filter(o => /\sselected/.test(o)).map(o => o.match(/value="([^"]+)"/)[1]), ['A2']);
});

test('orientation: portrait or landscape, portrait checked', () => {
  const radios = [...html.matchAll(/<input[^>]*name="poster-orientation"[^>]*>/g)].map(m => m[0]);
  assert.deepEqual(radios.map(r => r.match(/value="([^"]+)"/)[1]), ['portrait', 'landscape']);
  assert.match(radios[0], /\schecked/);
});

test('every choice has a label people can see', () => {
  const legends = [...html.matchAll(/<fieldset[^>]*>\s*<legend class="field-label">([^<]+)<\/legend>/g)].map(m => m[1]);
  assert.deepEqual(legends, ['Orientation', 'Poster style', 'Format']);
  assert.match(html, /<fieldset id="orientation">/, 'hidden as a whole for a phone screen');
  assert.match(html, /<label class="field-label" for="paper">Paper size<\/label>/);
  assert.doesNotMatch(html, /visually-hidden/);
});

test('formats: PDF, JPG, SVG, PDF checked; no PNG', () => {
  const radios = [...html.matchAll(/<input[^>]*name="poster-format"[^>]*>/g)].map(m => m[0]);
  assert.deepEqual(radios.map(r => r.match(/value="([^"]+)"/)[1]), ['pdf', 'jpg', 'svg']);
  assert.match(radios[0], /\schecked/);
  assert.ok(text.includes('>PDF<'));
  const section = html.match(/<section[^>]*aria-label="Download"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, 'downloads section');
  assert.doesNotMatch(section, /png/i);
});

test('the sharpness line is read out when it changes', () =>
  assert.match(html.match(/<p[^>]*id="sharpness"[^>]*>/)?.[0] ?? '', /aria-live="polite"/));

test('the portrait hint and the phone note say it plainly', () => {
  const hint = html.match(/<p[^>]*id="cramped-note"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(hint, 'portrait hint');
  assert.match(hint[0], /\shidden/);
  assert.equal(hint[1].trim(), 'Portrait gives these maps more room.');
  assert.ok(text.includes('On a phone the JPG and PDF are smaller (about 16 megapixels). Download the SVG to print it large.'));
});

test('each format has a place for its size, empty until a resort is picked', () => {
  const labels = [...html.matchAll(/<label[^>]*>(?:(?!<\/label>)[\s\S])*name="poster-format"[\s\S]*?<\/label>/g)].map(m => m[0]);
  assert.equal(labels.length, 3);
  for (const [i, f] of ['pdf', 'jpg', 'svg'].entries()) {
    assert.ok(labels[i].includes(`value="${f}"`), f);
    assert.match(labels[i], new RegExp(`<span class="size" data-size="${f}"[^>]*></span>`));
  }
});

test('your days: a drop area with a file picker, the list, Clear all and a note that is read out', () => {
  assert.match(html, /<[a-z]+[^>]*id="days-drop"/);
  const input = html.match(/<input[^>]*id="days-input"[^>]*>/)?.[0] ?? '';
  assert.match(input, /type="file"/);
  assert.match(input, /\smultiple/);
  assert.doesNotMatch(input, /accept/, 'iPhones grey out the .fit files a filter names');
  assert.match(html, /<label[^>]*for="days-input"[^>]*>choose files<\/label>/);
  assert.match(html, /<ul[^>]*id="days-list"/);
  assert.match(html, /<div[^>]*id="days-order-field"[^>]*\shidden/);
  assert.match(html, /<label[^>]*for="days-order"[^>]*>Day order<\/label>/);
  const sort = html.match(/<select[^>]*id="days-order"[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? '';
  assert.deepEqual([...sort.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]), ['oldest', 'newest', 'file']);
  assert.match(sort, /<option value="" disabled hidden[^>]*>Sort by…<\/option>/);
  assert.match(html.match(/<button[^>]*id="days-clear"[^>]*>/)?.[0] ?? '', /\shidden/);
  assert.match(html.match(/<p[^>]*id="days-note"[^>]*>/)?.[0] ?? '', /aria-live="polite"/);
  for (const t of ['Your days', 'Drop GPX, FIT or CSV files here, or', 'Export them from your watch or Strava. Folders work too.',
    'A Garmin activity CSV adds only its numbers, no runs on the map.']) assert.ok(text.includes(t), t);
});

test('the words are changed on the preview: a hint under it, and no separate list of names', () => {
  assert.match(html.match(/<p[^>]*id="edit-hint"[^>]*>/)?.[0] ?? '', /\shidden/, 'hidden until a resort is picked');
  assert.ok(text.includes('Click any text on the poster to change it.'));
  assert.doesNotMatch(html, /Names on the maps|poster-names/);
  const preview = html.match(/<div[^>]*id="poster-preview"[^>]*>/)?.[0] ?? '';
  assert.doesNotMatch(preview, /role="img"/, 'an image would hide its texts from the keyboard and screen readers');
});

test('a page can put in its own heading and intro', () => {
  const own = posterHtml({ heading: 'Snow & <ice>', intro: 'See the <a href="/atlas/">atlas</a>.' });
  assert.ok(own.includes('<h1>Snow &amp; &lt;ice&gt;</h1>'));
  assert.ok(own.includes('<p class="lede">See the <a href="/atlas/">atlas</a>.</p>'));
});

test('every id the script looks up is in the markup, once', () => {
  const app = fs.readFileSync(new URL('../src/browser/app.mjs', import.meta.url), 'utf8');
  const ids = [...new Set([...app.matchAll(/\$\('([a-z-]+)'\)/g)].map(m => m[1]))];
  assert.ok(ids.length > 20);
  for (const id of ids) assert.equal(html.split(` id="${id}"`).length, 2, id);
});

test('no rule of the stylesheet reaches the rest of a site', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{/g, '');
  const selectors = [...rules.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(/,(?![^(]*\))/)).map(s => s.trim()).filter(Boolean);
  assert.ok(selectors.length > 100);
  assert.deepEqual(selectors.filter(s => !s.startsWith('.piste-poster')), []);
});

test('the fonts and the resort list come with the package', async () => {
  const { FONT_FILES, RESORTS_URL } = await import('../src/browser/app.mjs');
  for (const url of [...Object.values(FONT_FILES), RESORTS_URL]) assert.ok(fs.existsSync(new URL(url)), url);
});

test('--poster-top and --poster-chrome may be set on the element or anywhere above it', () => {
  for (const [name, fallback] of [['--poster-top', '24px'], ['--poster-chrome', '76px']]) {
    assert.doesNotMatch(css, new RegExp(`[;{]\\s*${name}\\s*:`), 'a value set here would hide an inherited one');
    const uses = [...css.matchAll(new RegExp(`var\\(${name}([^)]*)\\)`, 'g'))].map(m => m[1]);
    assert.ok(uses.length && uses.every(u => u === `, ${fallback}`), name);
  }
});
