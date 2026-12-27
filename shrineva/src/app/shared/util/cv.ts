/**
 * Sections below the first screen carry the class "cv" (content-visibility: auto, see styles.scss): the browser skips their layout until they come near the viewport.
 * Before a scripted (animated) jump to one of them, call this so every section is laid out and the distance to the target is exact.
 * It is not undone: once the page has been laid out in full, it behaves like any other page.
 */
export function layOutAllSections(): void {
  if (typeof document !== 'undefined') document.documentElement.classList.add('cv-off');
}
