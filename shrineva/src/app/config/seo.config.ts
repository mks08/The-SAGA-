/**
 * SHRINEVA — Route-level SEO configuration.
 * Consumed by SeoService (runtime) and by scripts/build-seo.js (static per-route
 * HTML shells, sitemap) so crawlers that do not run JavaScript still get the right
 * title, description, canonical and Open Graph tags for every URL.
 */
import { PROPERTY, PLAN } from './property.config';
import { HI } from './hindi.config';

export interface RouteSeo {
  path: string;
  title: string;
  description: string;
  h1: string;
  /** sitemap.xml */
  priority: number;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  /** Optional page-specific image (defaults to the façade render). */
  image?: string;
  imageAlt?: string;
  /** Page language (default en-IN). */
  lang?: 'en-IN' | 'hi-IN';
  /** sitemap.xml <lastmod> (YYYY-MM-DD): the date the page's content last really changed. Defaults to SITE_UPDATED. */
  lastmod?: string;
  /** hreflang links (also written to sitemap.xml): the English page and its Hindi equivalent point at each other. */
  alternates?: { hreflang: string; href: string }[];
}

const domain = PROPERTY.domain.canonical;

/**
 * The date the site's content last really changed (YYYY-MM-DD). It is the sitemap <lastmod> and the schema.org dateModified.
 * Search engines learn to ignore a lastmod that changes on every build, so change it only when a page's text, pictures or plans change.
 * The date of the building status is separate (PROJECT_STATUS.updatedISO in content.config.ts).
 */
export const SITE_UPDATED = '2026-12-29';

/**
 * IndexNow key (https://www.indexnow.org). Bing, Yandex and other engines that take IndexNow pings are told about new and
 * changed pages straight away instead of waiting to re-crawl; the key file is written to the site root by scripts/build-seo.js.
 * The key is public by design. Run `npm run indexnow` (or see README) after each upload.
 */
export const INDEXNOW_KEY = 'cbec100c58ec9d58d1b2b903b2ed6baf';
const LANG_ALTERNATES = [
  { hreflang: 'en-IN', href: `${domain}/` },
  { hreflang: 'hi-IN', href: `${domain}/${HI.path}` },
  { hreflang: 'x-default', href: `${domain}/` },
];

/**
 * Titles, one job each. Google takes the young name "shrineva" for a misspelling of "srinivas" until it has learnt it, so the pages people look for by name
 * (home, floor plans, brochure, location, about, walkthrough) carry the name and the city side by side: "SHRINEVA Varanasi". The other pages lead with what
 * people type when they do not know the building yet: commercial hall or floor, office space, clinic space, showroom and shop for rent in Varanasi.
 */
export const SEO_ROUTES: RouteSeo[] = [
  {
    path: '',
    title: 'SHRINEVA Varanasi | Commercial Space for Rent, Chandmari',
    description: 'SHRINEVA Varanasi: commercial space for rent in Bada Lalpur, Chandmari. Open floors of about 3,500 sq ft on a 24 m road, opposite the upcoming Apollo.',
    h1: 'Commercial space for rent & lease in Bada Lalpur, Chandmari, Varanasi',
    priority: 1.0,
    changefreq: 'weekly',
    alternates: LANG_ALTERNATES,
  },
  {
    path: 'floor-plans',
    title: 'SHRINEVA Varanasi Floor Plans | Commercial Building, PDF',
    description: 'Floor plans of SHRINEVA Varanasi: ground level with parking, three open floors of about 3,500 sq ft, fourth floor and terrace, with areas and a PDF.',
    h1: 'SHRINEVA floor plans',
    priority: 0.9,
    changefreq: 'monthly',
    image: `${domain}/assets/images/shrineva-varanasi-share.jpg`,
  },
  {
    path: 'healthcare-diagnostic-space',
    title: 'Clinic & Diagnostic Space for Rent, Varanasi | SHRINEVA',
    description: 'Space for rent for clinics, labs and diagnostic centres opposite the upcoming Apollo Hospital, Bada Lalpur, Chandmari, Varanasi. Open floors and a lift.',
    h1: 'Clinic, Pathology Lab & Diagnostic Space Opposite the Upcoming Apollo Hospital, Varanasi',
    priority: 0.9,
    changefreq: 'monthly',
  },
  {
    path: 'office-bank-coaching-space',
    title: 'Office Space for Rent in Varanasi, Chandmari | SHRINEVA',
    description: 'Office, bank and coaching space for rent in Bada Lalpur, Chandmari, Varanasi: open floors of about 3,500 sq ft, 50 ft frontage, lift and 12+ parking.',
    h1: 'Bare-Shell Office, Bank Branch & Coaching Institute Space in Varanasi',
    priority: 0.9,
    changefreq: 'monthly',
  },
  {
    path: 'retail-showroom-cafe-space',
    title: 'Showroom & Shop for Rent in Varanasi, Chandmari | SHRINEVA',
    description: 'Showroom, shop and café space for rent in Varanasi: 50 ft frontage in Bada Lalpur, Chandmari, near NIFT, with parking and a lift. Food needs approvals.',
    h1: 'Main-Road Showroom, Retail & Café Space Near NIFT Varanasi',
    priority: 0.9,
    changefreq: 'monthly',
  },
  {
    path: 'location-contact',
    title: 'SHRINEVA Varanasi Location: Map, NIFT & Upcoming Apollo',
    description: 'Find SHRINEVA Varanasi at Plot D-15, Bada Lalpur, Chandmari: map, distances to NIFT, the upcoming Apollo Hospital and Ring Road, and a visit form.',
    h1: 'Location, Map & Site Visit',
    priority: 0.9,
    changefreq: 'monthly',
  },
  {
    path: 'leasing',
    title: 'Commercial Hall & Floor for Rent in Varanasi | SHRINEVA',
    description: 'Commercial hall, showroom or office floor for rent in Varanasi: about 3,500 sq ft at SHRINEVA, Bada Lalpur, Chandmari, whole or in part, as open shell.',
    h1: 'A commercial hall or a whole floor for rent in Varanasi',
    priority: 0.9,
    changefreq: 'weekly',
  },
  {
    path: 'brochure',
    title: 'SHRINEVA Varanasi Brochure PDF | Commercial Space, Lalpur',
    description: 'Download the SHRINEVA Varanasi brochure and floor plans as PDF: commercial space for rent in Bada Lalpur, Chandmari. Every page, area and the map here.',
    h1: 'SHRINEVA brochure and floor plans',
    priority: 0.9,
    changefreq: 'monthly',
    image: `${domain}/assets/images/shrineva-varanasi-share.jpg`,
  },
  {
    path: 'about',
    title: 'About SHRINEVA Varanasi | Commercial Building for Lease',
    description: 'About SHRINEVA Varanasi, a commercial building leased directly by its owner in Bada Lalpur, Chandmari: open floors, parking, lift and how leasing works.',
    h1: 'About SHRINEVA',
    priority: 0.8,
    changefreq: 'monthly',
  },
  {
    path: 'walkthrough',
    title: 'SHRINEVA Varanasi Walkthrough | Film, Photos & 3D Views',
    description: 'Watch the 50-second SHRINEVA Varanasi film, walk from the road to the open floors in 3D views, and see photographs of the site in Bada Lalpur as it is.',
    h1: 'Walk through SHRINEVA before you visit',
    priority: 0.8,
    changefreq: 'monthly',
  },
  {
    path: HI.path,
    title: HI.title,
    description: HI.description,
    h1: HI.h1,
    priority: 0.8,
    changefreq: 'monthly',
    lang: 'hi-IN',
    alternates: LANG_ALTERNATES,
  },
  {
    path: 'privacy-disclaimer',
    title: 'Privacy Policy & Approvals Disclaimer | SHRINEVA, Varanasi',
    description: 'How SHRINEVA uses enquiry details, plus the approvals, construction status and rendering disclaimers for the Bada Lalpur, Chandmari, Varanasi building.',
    h1: 'Privacy Policy & Disclaimer',
    priority: 0.3,
    changefreq: 'yearly',
  },
  {
    path: 'terms',
    title: 'Terms of Use for the SHRINEVA Leasing Website | Varanasi',
    description: 'Terms of use for the SHRINEVA leasing website: information accuracy, indicative renders and enquiries for the building in Bada Lalpur, Chandmari, Varanasi.',
    h1: 'Terms of Use',
    priority: 0.2,
    changefreq: 'yearly',
  },
];

export function seoForPath(path: string): RouteSeo {
  const normalized = path.replace(/^\//, '').replace(/\/$/, '');
  return SEO_ROUTES.find((r) => r.path === normalized) ?? SEO_ROUTES[0];
}

export const SEO_DOMAIN = domain;
