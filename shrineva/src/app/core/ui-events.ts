/**
 * Small window events that let any button open the shared dialogs without importing them.
 *
 *  - openLeadPath(): the one enquiry dialog (a visit or a question: same form). The event keeps its original name,
 *    'open-booking-popup', so older call sites that dispatch it with no detail still open it. A request with path 'brochure'
 *    no longer opens a form: the PDF simply downloads (downloadBrochure), because a brochure should never sit behind a form.
 *  - openChaix(): the ChaiX assistant, optionally with a first question or the floor the visitor is looking at.
 *  - openLightbox(): the full-screen image viewer, for any picture that can be pressed to enlarge it.
 */
import { BROCHURE } from '../config/media.config';
import type { MediaItem } from '../config/media.config';

export type LeadPath = 'visit' | 'brochure' | 'query';

export interface LeadPathRequest {
  path?: LeadPath;
  /** Where the click came from (hero, explorer, mobile_bar, ...); sent with the enquiry and to analytics. */
  source?: string;
  /** What the visitor was looking at, e.g. "Second floor". Sent with the enquiry. */
  context?: string;
  /** Business category from an ad landing page (a LEAD_CATEGORIES value). */
  category?: string;
  /** Pre-filled message text. */
  message?: string;
}

export interface ChaixRequest {
  /** A question to ask straight away. */
  question?: string;
  source?: string;
}

export interface LightboxRequest {
  /** The pictures to browse. One picture is fine: the arrows and the counter are then hidden. */
  items: MediaItem[];
  /** Which one opens first (default: the first). */
  index?: number;
  /** Small print under the caption, e.g. "Indicative 3D render. Subject to change." */
  disclaimer?: string;
}

export const OPEN_LEAD_EVENT = 'open-booking-popup';
export const OPEN_CHAIX_EVENT = 'open-chaix';
export const OPEN_LIGHTBOX_EVENT = 'open-lightbox';

/**
 * Downloads the brochure PDF straight away, with no form. The link is attached to the page for the click so the one
 * delegated listener in AnalyticsService counts it as shrineva_brochure_download, with the given source.
 */
export function downloadBrochure(source = 'page', file: 'brochure' | 'plans' = 'brochure'): void {
  if (typeof document === 'undefined') return;
  const a = document.createElement('a');
  a.href = file === 'plans' ? BROCHURE.plansHref : BROCHURE.href;
  a.download = a.href.split('/').pop() || 'shrineva-brochure.pdf';
  a.rel = 'noopener';
  a.dataset['trackSource'] = source;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 0);
}

export function openLeadPath(req: LeadPathRequest = {}): void {
  if (typeof window === 'undefined') return;
  if (req.path === 'brochure') { downloadBrochure(req.source || 'page'); return; }
  window.dispatchEvent(new CustomEvent<LeadPathRequest>(OPEN_LEAD_EVENT, { detail: req }));
}

export const OPEN_FLOOR_EVENT = 'open-floor';
/** Opens a floor in the floors section of the page in view: 'third' = the opened floor, 'plan-third' = its plan. */
export function openFloor(fragment: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(OPEN_FLOOR_EVENT, { detail: fragment }));
}

export function openChaix(req: ChaixRequest = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ChaixRequest>(OPEN_CHAIX_EVENT, { detail: req }));
}

export function openLightbox(req: LightboxRequest): void {
  if (typeof window === 'undefined' || !req.items.length) return;
  window.dispatchEvent(new CustomEvent<LightboxRequest>(OPEN_LIGHTBOX_EVENT, { detail: req }));
}
