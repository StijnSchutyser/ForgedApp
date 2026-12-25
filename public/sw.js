// Keeps the web version of Forged on the device, so it also opens without a connection (in the gym).
// Only the app itself: the user's data goes through src/lib/saved.ts. Registered in src/web/keepApp.web.ts.
//
// The page always comes from the internet when that answers in time, so a new version is there right away.
// The other files have their contents in their name (…-3f2a.js), so a kept one is never out of date.

const CACHE = 'forged-app';
const PAGE = '/';
/** With a bad connection, don't wait longer than this for the page. */
const PATIENCE_MS = 4000;

const isAppFile = (path) => path.startsWith('/_expo/static/') || path.startsWith('/assets/');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(page(request));
  else if (isAppFile(url.pathname)) event.respondWith(file(request));
});

// The page says which files it uses; it sends this after every start.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'keep') event.waitUntil(keep(event.data.files));
});

async function page(request) {
  const kept = await (await caches.open(CACHE)).match(PAGE);
  const fresh = fetch(request);
  if (!kept) return fresh;
  const late = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, null));
  const answer = await Promise.race([fresh, late]).catch(() => null);
  return answer?.ok ? answer : kept;
}

async function file(request) {
  return (await (await caches.open(CACHE)).match(request)) ?? fetch(request);
}

/** Keeps the page with every file it needs, and lets go of those of older versions. */
async function keep(used) {
  const cache = await caches.open(CACHE);
  const answer = await fetch(PAGE, { cache: 'no-cache' });
  if (!answer.ok) return;
  const html = await answer.clone().text();
  const files = new Set(used.filter(isAppFile));
  const add = async (path) => {
    files.add(path);
    if (await cache.match(path)) return;
    const response = await fetch(path);
    // For a file that is gone, the server answers with the page itself.
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error(`Not there: ${path}`);
    await cache.put(path, response);
  };

  const scripts = [...html.matchAll(/(?:src|href)="(\/_expo\/static\/[^"]+)"/g)].map((match) => match[1]);
  await Promise.all(scripts.map(add));
  // Each screen is a file of its own, named in the first ones.
  const texts = await Promise.all(scripts.map(async (path) => (await cache.match(path)).text()));
  const screens = texts.flatMap((text) => [...text.matchAll(/"(\/_expo\/static\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]));
  await Promise.all([...new Set([...screens, ...files])].map(add));

  // Only now everything is there. Until then the kept page is the one before, with its own files.
  await cache.put(PAGE, answer);
  // An older version is still open: it needs its own screens until the next start.
  if (!scripts.filter((path) => path.endsWith('.js')).every((path) => used.includes(path))) return;
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname !== PAGE && !files.has(pathname)) await cache.delete(request);
  }
}
