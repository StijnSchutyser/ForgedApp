/**
 * Keeps the web version itself on the device, so it also opens without a connection (public/sw.js).
 * Not during development: there the files change all the time.
 */
export function keepApp() {
  if (__DEV__ || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker
    .register('/sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(({ active }) => {
      const files = performance.getEntriesByType('resource').map(({ name }) => new URL(name));
      active?.postMessage({
        type: 'keep',
        files: files.filter(({ origin }) => origin === location.origin).map(({ pathname }) => pathname),
      });
    })
    // Private browsing, for example: then Forged only opens with a connection.
    .catch(() => {});
}
