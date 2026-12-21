// piste-poster in a page: import 'piste-poster/style.css', then mount(element).
import { start } from './browser/app.mjs';
import { posterHtml } from './browser/markup.mjs';

export { posterHtml };
export { ATTRIBUTION } from './compose.mjs';

/** Starts the tool in root, which gets the class "piste-poster". An empty root is filled with posterHtml({ heading,
 *  intro }); one already holding that HTML, rendered at build time, is used as it is. One tool per page.
 *  fonts: { plex, plexExt, fondamento } URLs of the woff2 files put into downloads; resortsUrl: the resort list. Both
 *  default to the package's own files. */
export function mount(root, { heading, intro, fonts, resortsUrl } = {}) {
  root.classList.add('piste-poster');
  if (!root.querySelector('#poster-preview')) root.innerHTML = posterHtml({ heading, intro });
  start({ doc: root.ownerDocument, fonts, resortsUrl });
}
