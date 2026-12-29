import { layOutAllSections } from './cv';
import { flowTop } from './flow';

/**
 * Scrolls to a part of the page that is open. The link itself must carry the page's own path (for example "/leasing#enquiry"):
 * with <base href="/"> a bare "#enquiry" would lead to the home page.
 */
export function jumpTo(ev: Event, id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  ev.preventDefault();
  layOutAllSections();
  // 80 px: the bar at the top of the screen, the same offset the router uses (app.component.ts)
  const bar = Math.max(80, parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  scrollTo({ top: flowTop(el) ?? el.getBoundingClientRect().top + scrollY - bar, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}
