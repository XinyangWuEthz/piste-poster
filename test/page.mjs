// A page for the mount tests: jsdom, with the browser parts it lacks and no network but the resort list.
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const RESORTS = fs.readFileSync(new URL('../data/resorts.json', import.meta.url), 'utf8');

/** body: the host page's HTML. → { window, document, workers, fetched, restore }; restore puts the globals back. */
export function openPage(body) {
  const { window } = new JSDOM(`<!doctype html><body>${body}</body>`, { url: 'https://example.org/', pretendToBeVisual: true });
  const workers = [], fetched = [];
  class Worker {
    constructor() { this.jobs = []; this.running = true; workers.push(this); }
    postMessage(job) { this.jobs.push(job); }
    terminate() { this.running = false; }
  }
  const fetch = async (url, { signal } = {}) => {
    fetched.push(String(url));
    if (String(url).endsWith('/resorts.json')) return new Response(RESORTS);
    if (String(url).endsWith('.woff2')) return new Response('font');
    if (String(url).endsWith('.png')) return new Response(null, { status: 404 });   // no terrain tile here
    return new Promise((_, reject) => signal?.addEventListener('abort', () => reject(new Error('aborted'))));   // Overpass never answers
  };
  window.HTMLAnchorElement.prototype.click = () => {};   // a download would navigate
  const globals = { window, document: window.document, location: window.location, Option: window.Option, AbortController: window.AbortController, Worker, fetch, matchMedia: () => ({ matches: false }) };
  const before = Object.fromEntries(Object.keys(globals).map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const [k, value] of Object.entries(globals)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  const restore = () => {
    for (const [k, d] of Object.entries(before)) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k];
    window.close();
  };
  return { window, document: window.document, workers, fetched, restore };
}

export async function until(check, what) {
  for (let i = 0; i < 400; i++) { if (check()) return; await new Promise(r => setTimeout(r, 5)); }
  throw new Error(`timed out waiting for ${what}`);
}
