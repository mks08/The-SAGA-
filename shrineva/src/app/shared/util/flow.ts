/**
 * The scroll flow of the home page (src/scripts/flow.js). The script stands in the pre-rendered home page and runs before the app; when a visitor comes to the
 * home page from another page of the site, it is fetched here.
 */
interface Flow { paper: number; mount(): void; unmount(): void; refresh(): void; top(e: Element): number | null; }
const flow = (): Flow | undefined => (typeof window === 'undefined' ? undefined : (window as unknown as { __svFlow?: Flow }).__svFlow);

export function mountFlow(doc: Document): void {
  const f = flow();
  if (f) { f.mount(); return; }
  if (doc.getElementById('sv-flow')) return;
  const s = doc.createElement('script');
  s.id = 'sv-flow'; s.src = '/assets/js/flow.js'; s.async = true;                // written by scripts/prerender.js
  doc.head.appendChild(s);
}
export function unmountFlow(): void { flow()?.unmount(); }
/** Where to scroll so that an element held by the flow is in view; null for every other element. */
export const flowTop = (e: Element): number | null => flow()?.top(e) ?? null;
