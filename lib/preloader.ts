/**
 * The boot script (lib/motion-boot.ts) puts this class on <html> before first paint when the
 * preloader should play. CSS shows the overlay and locks scrolling for as long as it is there.
 */
const PLAYING = "preload";
const DONE = "preloader:done";

/** Set once the preloader has played, so it is skipped for the rest of the session. */
export const SEEN_KEY = "preloader-seen";

export const isPreloading = () => document.documentElement.classList.contains(PLAYING);

/** Hides the overlay and unlocks the page. */
export function releasePreloader() {
  document.documentElement.classList.remove(PLAYING);
}

export function announcePreloaderDone() {
  window.dispatchEvent(new Event(DONE));
}

/** Resolves when the overlay is gone and the page has been measured. */
export const preloaderDone = () =>
  new Promise<void>((resolve) => window.addEventListener(DONE, () => resolve(), { once: true }));

/**
 * The hero film's start signal: fired once, when the preloader's brush-wipe exit begins. When the
 * preloader is skipped (a repeat visit, reduced motion) it fires on mount, and it fires anyway six
 * seconds after mount if nothing else has. Late subscribers are called at once.
 */
const FILM_START = "hwgd:preloader-done";
let filmStarted = false;

export function signalPreloaderDone() {
  if (filmStarted) return;
  filmStarted = true;
  window.dispatchEvent(new Event(FILM_START));
}

/** Calls `fn` once the signal has fired (now, if it already has). Returns an unsubscribe. */
export function onPreloaderDone(fn: () => void) {
  if (filmStarted) {
    fn();
    return () => undefined;
  }
  const handler = () => fn();
  window.addEventListener(FILM_START, handler, { once: true });
  return () => window.removeEventListener(FILM_START, handler);
}
