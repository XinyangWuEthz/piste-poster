# piste-poster

[![CI](https://github.com/XinyangWuEthz/piste-poster/actions/workflows/ci.yml/badge.svg)](https://github.com/XinyangWuEthz/piste-poster/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/piste-poster.svg)](https://www.npmjs.com/package/piste-poster)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Pick up to nine ski resorts and download a poster of their piste maps: pistes and lifts over contours and relief, with
an engraved mountain for each map. Add GPX or FIT files and your own runs are drawn on it. Everything happens in the
browser.

**[Try it](https://xinyangwuethz.github.io/ski/make/)** · [Download the demo (MP4, 54 seconds)](https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.mp4)

<a href="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.mp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo-still.webp">
    <img src="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.webp" alt="Piste Poster demo showing how to reorder ski days, edit the title and switch from a landscape poster to a phone wallpaper">
  </picture>
</a>

<p align="center">
  <img src="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/example.jpg" alt="Portrait poster of three Swiss ski resorts" width="25%">
  <img src="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/landscape.jpg" alt="Landscape poster with ski tracks at Saas Fee, Stubaier Gletscher and Zinal / Grimentz" width="50%">
  <img src="https://github.com/user-attachments/assets/e2c80a7c-6d27-4789-94dc-df6c7e1714a8" alt="Phone wallpaper showing the same three ski days" width="20%">
</p>

## Run it yourself

```bash
git clone https://github.com/XinyangWuEthz/piste-poster.git
cd piste-poster
npm install
npm run dev
```

`npm run build` writes a static site to `dist/` that works from any path.

## Put it in your own site

```bash
npm install piste-poster
```

```html
<main id="poster"></main>
<script type="module">
  import 'piste-poster/style.css';
  import 'piste-poster/fonts.css';
  import { mount } from 'piste-poster';

  mount(document.getElementById('poster'));
</script>
```

This needs a bundler that handles CSS imports and `new URL('…', import.meta.url)`, such as Vite. Vite's dev server must
not pre-bundle the package, because it looks for its worker, fonts and resort list next to its own files:

```js
// vite.config.js
export default {
  optimizeDeps: {
    exclude: ['piste-poster'],
    include: ['piste-poster > d3-contour', 'piste-poster > fit-file-parser'],
  },
};
```

`mount(element, options)` returns a function that stops the tool and puts the element back as it was; call it when a
single-page app leaves the page. The options are:

| Option | Default |
| --- | --- |
| `heading` | `Ski poster` |
| `intro` | A sentence on what the tool does. This is inserted as HTML, so never pass text from visitors. |
| `fonts` | `{ plex, plexExt, fondamento }`, the URLs of the woff2 files embedded in downloads. The package's own for any you leave out. |
| `resortsUrl` | The URL of the resort list. The package's own. |

To render the page at build time, put `posterHtml({ heading, intro })` inside an element with the class `piste-poster`
and call `mount` on it in the browser. It then uses the markup that is already there. There can be one tool per page.

All styles sit under `.piste-poster`. It draws no background; the paper colour is `#fbfaf7`. If your site has a fixed
header or a footer, set `--poster-top` (where the preview sticks) and `--poster-chrome` (the height to keep free around
it), on `:root` or any element around the tool. Leave out `fonts.css` if you already serve IBM Plex Sans and Fondamento.

## What it does

- **Your days.** Drop GPX or FIT files (also gzipped, and whole folders, but not zip archives). Each day is matched to a
  resort, and its runs and lifts are drawn over grey pistes with the days, distance and descent. Every resort
  has a map of its own; two share one only if at least half of the smaller one's area lies in the other. The first and
  last 300 m of a track are cut off, so a poster does not show where you stayed. The same goes for the 300 m around a
  break in the recording: 30 minutes or more, or 5 minutes or more if it goes on at the same place.
- **Garmin CSV.** The CSV that Garmin Connect exports for one ski activity adds its numbers. It has no positions and no
  date, so you set the date and the resort yourself.
- **Your words.** Click any text on the preview to change it. Only the data credit is fixed, because OpenStreetMap's
  licence requires it.
- **Paper.** A4 to A1, 30 × 40 to 60 × 80 cm and 11 × 14 to 24 × 36 in, portrait or landscape, or a phone screen.
- **Files.** PDF, JPG or SVG. PDF and JPG aim for 300 dpi, up to 36 megapixels on a computer and 16 on a phone.

## Privacy

There is no server of its own. Your files are read in the browser and never uploaded. The map requests contain only the
areas of the chosen resorts.

## Data

- Pistes, lifts and peaks: OpenStreetMap, fetched from public Overpass servers (`src/overpass.mjs`). They are shared and
  sometimes busy; the tool tries them in turn and keeps answers for 30 days. For a busy site, run your own.
- Terrain: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- Resort list: [OpenSkiMap](https://openskimap.org). To rebuild it, download
  `https://tiles.openskimap.org/geojson/ski_areas.geojson` and run:

```bash
npm run resorts -- --in ski_areas.geojson --out data/resorts.json --date YYYY-MM-DD
```

## Development

```bash
npm test
```

The drawing code in `src/` is plain JavaScript without DOM or Node code; the page is in `src/browser/`. The modules can be
imported as `piste-poster/lib/<name>.mjs`, but they may change in any release.

## Licence

The code is [MIT](LICENSE). `data/resorts.json` is under the [Open Database License](data/README.md), © OpenStreetMap
contributors. IBM Plex Sans and Fondamento are under the SIL Open Font License (`fonts/`). Posters carry the credit for
their map data; keep it when you share them.
