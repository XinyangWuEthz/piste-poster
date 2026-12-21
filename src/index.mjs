// piste-poster in a page: import 'piste-poster/style.css', then mount(element).
import { start } from './browser/app.mjs';
import { posterHtml } from './browser/markup.mjs';

export { posterHtml };
export { ATTRIBUTION } from './compose.mjs';

const mounted = new WeakMap();   // element → its stop function

/** Starts the tool in root, which gets the class "piste-poster". An empty root is filled with posterHtml({ heading,
 *  intro }); one already holding that HTML, rendered at build time, is used as it is. One tool per page.
 *  fonts: { plex, plexExt, fondamento } URLs of the woff2 files put into downloads; resortsUrl: the resort list. Both
 *  default to the package's own files, each font on its own.
 *  → stop(): ends all work, lets go of the page and puts the element back as it was. Mounting an element that is
 *  running returns the same function. */
export function mount(root, { heading, intro, fonts, resortsUrl } = {}) {
  if (mounted.has(root)) return mounted.get(root);
  const before = root.innerHTML, hadClass = root.classList.contains('piste-poster');
  root.classList.add('piste-poster');
  if (!root.querySelector('#poster-preview')) root.innerHTML = posterHtml({ heading, intro });
  const end = start({ root, fonts, resortsUrl });
  const stop = () => {
    if (mounted.get(root) !== stop) return;
    mounted.delete(root);
    end();
    root.innerHTML = before;
    if (!hadClass) root.classList.remove('piste-poster');
  };
  mounted.set(root, stop);
  return stop;
}
