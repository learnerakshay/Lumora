/**
 * Holds a #fragment target in place while the page is still moving under it: late web fonts, the workflow's
 * pin spacer. Stops as soon as the reader does anything, or after a few seconds. Returns the cleanup.
 * (`document.fonts.ready` alone is not enough: it can resolve before the fonts have even been requested.)
 */
export function followHash(target: HTMLElement): () => void {
  const stop = new AbortController();
  const jump = () => {
    if (!stop.signal.aborted) target.scrollIntoView({ behavior: 'instant' });
  };
  const resized = new ResizeObserver(jump);
  const timer = setTimeout(() => stop.abort(), 4000);
  stop.signal.addEventListener('abort', () => {
    resized.disconnect();
    clearTimeout(timer);
  });
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(type, () => stop.abort(), { signal: stop.signal, passive: true });
  }
  window.addEventListener('mn:layout', jump, { signal: stop.signal });
  jump();
  resized.observe(document.body);
  return () => stop.abort();
}
