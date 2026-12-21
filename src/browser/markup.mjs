// The tool's HTML: search, your days, title, paper, downloads, preview. A static shell that app.mjs fills and enables,
// so a site can render it at build time. The ids are fixed, so there can be one tool per page; app.mjs
// looks them up inside its own element.
import { ATTRIBUTION } from '../compose.mjs';
import { PAPER_SIZES, DEFAULT_PAPER } from '../paper.mjs';

export const HEADING = 'Ski poster';
export const INTRO = 'Pick up to nine resorts. Their pistes and lifts are drawn over the terrain, ready to download.';

const GROUPS = [['screen', 'Screen'], ['a', 'A sizes'], ['cm', 'Centimetres'], ['in', 'Inches']];
const escape = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paperOptions = () => GROUPS.map(([group, label]) => `<optgroup label="${label}">${
  PAPER_SIZES.filter(p => p.group === group)
    .map(p => `<option value="${p.id}"${p.id === DEFAULT_PAPER ? ' selected' : ''}>${escape(p.label)}</option>`).join('')
}</optgroup>`).join('');

// Combobox and listbox, the picked resorts as chips, the visitor's days, the title (also changed on the preview).
const picker = () => `
<section class="picker" aria-label="Pick resorts">
  <label class="field-label" for="resort-search">Resorts</label>
  <div class="search">
    <input id="resort-search" class="field" type="search" role="combobox" aria-autocomplete="list" aria-controls="resort-results"
      aria-expanded="false" autocomplete="off" spellcheck="false" placeholder="Loading resorts…" disabled>
    <ul id="resort-results" role="listbox" aria-label="Matching resorts" hidden></ul>
    <p id="resort-none" class="none" aria-live="polite"></p>
  </div>
  <p id="pick-note" class="note" aria-live="polite"></p>
  <ul id="picks" class="chips" aria-label="Picked resorts"></ul>
  ${days()}
  <div class="names">
    <div>
      <label class="field-label" for="poster-title">Title</label>
      <input id="poster-title" class="field" type="text" maxlength="120" autocomplete="off" placeholder="Pick a resort first" disabled>
    </div>
    <div id="byline-field" hidden>
      <label class="field-label" for="poster-byline">Byline</label>
      <input id="poster-byline" class="field" type="text" maxlength="48" autocomplete="off" placeholder="Your name (optional)">
    </div>
  </div>
</section>`;

// A drop area with a file picker (a drop anywhere on the page counts) and the list of what was read.
// The picker has no accept filter: iOS does not know .fit and greys the files out. Others are counted as ignored.
const days = () => `
  <section class="days" aria-label="Your days">
    <p class="field-label">Your days</p>
    <div id="days-drop" class="drop">
      <p>Drop GPX, FIT or CSV files here, or
        <input id="days-input" type="file" multiple><label for="days-input">choose files</label></p>
      <p class="small">Export them from your watch or Strava. Folders work too.</p>
      <p class="small">A Garmin activity CSV adds only its numbers, no runs on the map.</p>
    </div>
    <p id="days-note" class="small" aria-live="polite"></p>
    <div id="days-order-field" hidden>
      <label for="days-order">Day order</label>
      <select id="days-order"><option value="oldest">Oldest first</option><option value="newest">Newest first</option><option value="file">File order</option><option value="" disabled hidden>Sort by…</option></select>
      <p class="small">Drag the dots to reorder days. Maps follow the first day listed for each resort.</p>
    </div>
    <ul id="days-list" aria-label="Files read"></ul>
    <button id="days-clear" type="button" hidden>Clear all</button>
  </section>`;

// The button stays disabled until a resort is picked. The sharpness line says what the file will be at that size. The
// font note shows for SVG only: editors ignore the embedded fonts.
const downloads = () => `
<section class="downloads" aria-label="Download">
  <div class="paper">
    <div class="size-field">
      <label class="field-label" for="paper">Paper size</label>
      <select id="paper">${paperOptions()}</select>
    </div>
    <fieldset id="orientation">
      <legend class="field-label">Orientation</legend>
      <div class="choice">
        <label><input type="radio" name="poster-orientation" value="portrait" checked><span>Portrait</span></label>
        <label><input type="radio" name="poster-orientation" value="landscape"><span>Landscape</span></label>
      </div>
    </fieldset>
    <fieldset>
      <legend class="field-label">Poster style</legend>
      <div class="choice">
        <label><input type="radio" name="poster-design" value="atlas" checked><span>Atlas</span></label>
        <label><input type="radio" name="poster-design" value="stats"><span>Stats</span></label>
      </div>
    </fieldset>
  </div>
  <p id="cramped-note" class="small" hidden>Portrait gives these maps more room.</p>
  <div class="export">
    <fieldset>
      <legend class="field-label">Format</legend>
      <div class="choice formats">
        <label id="format-pdf"><input type="radio" name="poster-format" value="pdf" checked><span>PDF</span><span class="size" data-size="pdf"></span></label>
        <label><input type="radio" name="poster-format" value="jpg"><span>JPG</span><span class="size" data-size="jpg"></span></label>
        <label><input type="radio" name="poster-format" value="svg"><span>SVG</span><span class="size" data-size="svg"></span></label>
      </div>
    </fieldset>
    <button id="download" type="button" disabled>Download</button>
  </div>
  <p id="sharpness" class="small" aria-live="polite"></p>
  <p id="download-note" class="note" aria-live="polite"></p>
  <p id="font-note" class="small" hidden>In Illustrator or Inkscape, install IBM Plex Sans and Fondamento (both free), or use the PDF.</p>
  <p id="phone-note" class="small" hidden>On a phone the JPG and PDF are smaller (about 16 megapixels). Download the SVG to print it large.</p>
</section>`;

/** What goes inside the element with class "piste-poster". heading is text; intro is HTML from the page's author. */
export function posterHtml({ heading = HEADING, intro = INTRO } = {}) {
  return `
<header class="masthead">
  <h1>${escape(heading)}</h1>
  <p class="lede">${intro}</p>
</header>
<div class="controls">
  ${picker()}
  ${downloads()}
  <ul id="resort-status" class="status" aria-label="Map status" aria-live="polite"></ul>
  <p class="privacy">Your choices and files stay in this browser. The map data servers see which areas are drawn.</p>
</div>
<figure class="stage">
  <div class="sheet">
    <p id="preview-empty" class="empty">Pick a resort to start the poster.</p>
    <div id="poster-preview" class="preview" aria-label="Poster preview" role="group"></div>
  </div>
  <figcaption><p id="edit-hint" class="hint" hidden>Click any text on the poster to change it.</p></figcaption>
</figure>
<p class="credit">${escape(ATTRIBUTION)}.</p>`;
}
