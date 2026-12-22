<h1 align="center">Piste Poster</h1>

<p align="center">
  <strong>Turn your ski season into a print worth framing.</strong><br>
  Choose from 3,800+ ski resorts or bring your own GPS tracks. Free in your browser.
</p>

<p align="center">
  <a href="https://xinyangwuethz.github.io/ski/make/"><strong>Make your poster →</strong></a>
  &nbsp; · &nbsp; <a href="https://xinyangwuethz.github.io/ski/">Explore the Ski Atlas</a>
  &nbsp; · &nbsp; <a href="#make-your-first-poster">How it works</a>
</p>

[![Three engraved peaks above piste maps of Saas-Fee, Stubai Glacier and Zinal / Grimentz, with ski tracks in Klein blue](https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/landscape.jpg)](https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/landscape.jpg)

<p align="center"><em>Three days in the Alps · Switzerland and Austria · 124.7 km skied</em></p>

**The more you ski a run, the deeper the blue.** Add your GPS tracks and the pistes fade to grey.
Each descent leaves a translucent stroke of Klein blue, so you can spot your favourite run from across the room.

Above the maps, Piste Poster draws each peak as an engraving based on local elevation data.
Pale contours, pinpoints of vermilion and a hint of paper grain give the print the feel of an old Alpine atlas.

## Make your first poster

1. **Pick a mountain.** [Open the editor](https://xinyangwuethz.github.io/ski/make/) and search for a resort. Try *Saas Fee* to see the Weissmies appear above the slopes. Combine up to nine resorts. No account or GPS file needed.
2. **Add your runs if you like.** Drop GPX or FIT files from your watch or Strava into **Your days**. Your files stay in your browser. Check the resort matches and drag the days to reorder them.
3. **Make it yours.** Choose **Atlas** for a byline or **Stats** for larger figures. Click text on the preview to edit it. For a friend who always wants another lap, try *One Last Run, Five Times*.
4. **Choose a size and format.** Wait for the maps and peaks to finish drawing, then click **Download**.

<p align="center">
  <img src="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/example.jpg" width="52%" alt="Portrait print of Zermatt, Verbier and Grindelwald with pistes coloured by difficulty, made without GPS tracks">
  &nbsp;
  <img src="https://github.com/user-attachments/assets/e2c80a7c-6d27-4789-94dc-df6c7e1714a8" width="41%" alt="Phone wallpaper with engraved peaks and blue tracks from three ski days">
</p>
<p align="center"><em>A Swiss piste map for the wall &nbsp; · &nbsp; Three ski days for the lock screen</em></p>

| Where it goes | What to choose |
| --- | --- |
| On the wall | **PDF** in portrait or landscape. Choose A4–A1, 30 × 40 to 60 × 80 cm, or 11 × 14 to 24 × 36 in. |
| In the group chat | **JPG** for a copy everyone can open. |
| On your lock screen | **Phone** gives you a 1080 × 1920 portrait wallpaper in JPG or SVG. |
| Into a design app | **SVG** keeps the map lines editable. Install IBM Plex Sans and Fondamento for matching type in Illustrator or Inkscape. |

For a large print, check the resolution shown below **Download**. PDF and JPG target 300 dpi, with a limit of
36 megapixels on desktop and 16 on mobile. SVG keeps the linework sharp at larger sizes.

<details>
<summary><strong>See the editor in action</strong> · Reorder days, edit the title and switch to a wallpaper</summary>

<a href="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.mp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo-still.webp">
    <img src="https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.webp" alt="Piste Poster demo showing how to reorder ski days, edit the title and switch from a landscape poster to a phone wallpaper">
  </picture>
</a>

[Download the 54-second demo (MP4)](https://raw.githubusercontent.com/XinyangWuEthz/piste-poster/main/docs/demo.mp4)

</details>

<details>
<summary><strong>Which activity files can I use?</strong></summary>

- **GPX and FIT** draw your runs and the lifts you took, alongside days skied, distance and vertical descent. You can drop whole folders or gzipped files such as `.fit.gz`. Unpack ZIP archives first.
- **Garmin Connect CSV** for one ski activity adds distance and descent. Enter the date and resort yourself. The CSV has no coordinates, so it cannot draw a route.

Overlapping ski areas may share a map. The order of the maps follows the first day listed for each resort.

</details>

<details>
<summary><strong>What stays private?</strong></summary>

Your activity files are read in your browser and never uploaded. Map services receive requests for the resort areas being drawn. They do not receive your track points.

Before drawing a track, Piste Poster trims 300 m from each end and around recording breaks. A break means a gap of at least 30 minutes, or at least 5 minutes if recording resumes near the same spot. Check the preview for any details you want to keep private before you share it.

</details>

**[Make your own poster →](https://xinyangwuethz.github.io/ski/make/)** · [Explore 40 ski days across nine Alpine regions in the Ski Atlas](https://xinyangwuethz.github.io/ski/)

## For developers

[![CI](https://github.com/XinyangWuEthz/piste-poster/actions/workflows/ci.yml/badge.svg)](https://github.com/XinyangWuEthz/piste-poster/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/piste-poster.svg)](https://www.npmjs.com/package/piste-poster)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

<details>
<summary><strong>Run locally or deploy a static site</strong></summary>

Use Node.js 24 and npm. CI also runs on Node.js 20.

```bash
git clone https://github.com/XinyangWuEthz/piste-poster.git
cd piste-poster
npm ci
npm run dev
```

Run `npm test` for the test suite and `npm run build` to generate a static site in `dist/`. You can serve it from a subdirectory.

The drawing modules in [src/](src/) are plain JavaScript with no DOM or Node.js dependencies. The editor lives in [src/browser/](src/browser/).
Imports under `piste-poster/lib/<name>.mjs` are internal and may change in any release.

</details>

<details>
<summary><strong>Embed the editor in your site</strong></summary>

Use a bundler such as Vite that supports CSS imports and `new URL('…', import.meta.url)`.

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

For Vite, keep the package out of dependency pre-bundling so the editor can find its worker, fonts and resort list alongside its own files.

```js
// vite.config.js
export default {
  optimizeDeps: {
    exclude: ['piste-poster'],
    include: ['piste-poster > d3-contour', 'piste-poster > fit-file-parser'],
  },
};
```

`mount(element, options)` returns a cleanup function. Call it when leaving the page in a single-page app to stop background work and restore the original element. Mount one editor per page.

| Option | Behaviour |
| --- | --- |
| `heading` | Defaults to `Ski poster`. |
| `intro` | Replaces the default introduction. Use trusted HTML only. Never pass visitor input here. |
| `fonts` | Pass WOFF2 URLs as `{ plex, plexExt, fondamento }` for downloads. Omitted fonts use the bundled files. |
| `resortsUrl` | Overrides the bundled resort list URL. |

For static rendering, place `posterHtml({ heading, intro })` inside an element with the class `piste-poster`.
Call `mount` on that element in the browser to reuse the markup.

Styles are scoped to `.piste-poster`. The background is transparent so you can match the paper with `#fbfaf7`.
For fixed headers or footers, set `--poster-top` (sticky preview offset) and `--poster-chrome` (total space to reserve) on a parent element or `:root`.
You can omit `fonts.css` if your site already serves IBM Plex Sans and Fondamento.

</details>

<details>
<summary><strong>Map data and resort index</strong></summary>

- **Pistes, lifts and peaks** come from [OpenStreetMap](https://www.openstreetmap.org/copyright) via [public Overpass servers](src/overpass.mjs). The editor tries them in turn and caches responses for 30 days. Use your own instance for high traffic.
- **Contours and mountain views** use [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- **Resort search** uses a bundled index derived from [OpenSkiMap](https://openskimap.org/). To refresh it, download [ski_areas.geojson](https://tiles.openskimap.org/geojson/ski_areas.geojson) and supply the download date.

```bash
npm run resorts -- --in ski_areas.geojson --out data/resorts.json --date YYYY-MM-DD
```

</details>

## Licence and credits

Code by [Xinyang Wu](https://xinyangwuethz.github.io/) under the [MIT licence](LICENSE).
The [resort index](data/README.md) is © OpenStreetMap contributors under the Open Database License.
[IBM Plex Sans and Fondamento](fonts/) use the SIL Open Font License.

Please keep the map credits on posters you print or share.
