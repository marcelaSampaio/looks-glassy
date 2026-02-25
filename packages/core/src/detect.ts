/**
 * Detect whether the current browser supports SVG filters
 * used as a `backdrop-filter` value (Chromium-only as of 2025).
 *
 * We create a temporary element, apply `backdrop-filter: url(#_lg_test)`,
 * and check whether the browser retains the value.
 */
let _cached: boolean | null = null;

export function supportsBackdropSvgFilter(): boolean {
  if (_cached !== null) return _cached;

  if (typeof document === 'undefined') {
    _cached = false;
    return false;
  }

  const el = document.createElement('div');
  el.style.cssText = 'backdrop-filter: url(#_lg_test)';
  // Chromium retains the value; Safari/Firefox drop it
  _cached = el.style.backdropFilter === 'url("#_lg_test")' ||
            el.style.backdropFilter === 'url(#_lg_test)';
  return _cached;
}
