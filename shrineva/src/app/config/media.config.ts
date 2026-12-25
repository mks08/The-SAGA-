/**
 * SHRINEVA — image catalogue: the finalised 3D renders, the architect's floor plans (as printed in the brochure),
 * the real photographs of the building as it stands today, the location map and the brochure download.
 * Every render is an indicative 3D visualisation and is subject to change. Photographs show construction progress.
 */

export interface MediaItem {
  id: string;
  group: string;
  title: string;
  caption: string;
  alt: string;
  /** Full-size image for the lightbox / large display. */
  src: string;
  /** Small image for grids. */
  thumb: string;
  width: number;
  height: number;
  /** Optional larger image shown when the visitor zooms in the lightbox. */
  zoomSrc?: string;
  zoomWidth?: number;
}

const R = 'assets/images/renders/';
const P = 'assets/images/plans/';
const F = 'assets/images/photos/';
const H = 'assets/images/hero/';

/** Hero: the building from the 24 m road (800 / 1400 px wide). One image, preloaded, so it is the first thing that paints. */
export const HERO = {
  src960: `${H}building-800.webp`, src1920: `${H}building-1400.webp`,
  alt: '3D render of the SHRINEVA commercial building in Bada Lalpur, Varanasi, seen from the 24 m road: covered ground level and three glass-fronted floors',
};
export const HERO_W = 1400;
export const HERO_H = 1330;
/** The same building, wide, for the social card and the film poster fallbacks. */
export const WIDE = { src: `${H}building-wide-1920.webp`, sm: `${H}building-wide-960.webp`, w: 1920, h: 1080 };

const render = (id: string, title: string, caption: string, alt: string, height = 829): MediaItem => ({
  id, group: 'Walkthrough', title, caption, alt,
  src: `${R}${id}.webp`, thumb: `${R}${id}-sm.webp`, width: 1600, height,
});

/**
 * The guided walkthrough: from the road to the upper floor. Final renders, unretouched; order tells the story.
 * No time-of-day labels: every stop is simply a view of the building.
 */
export const TOUR_STOPS: MediaItem[] = [
  render('road', 'From the road', 'The building from the 24 m road: covered ground level and three glass-fronted floors.',
    '3D render of the SHRINEVA building seen from the 24 m road, with three glass-fronted floors above a covered ground level', 900),
  render('front', 'The front', 'About 50 ft of frontage, facing north, with a name board over the ground level.',
    '3D render of the SHRINEVA building seen straight on from across the road', 900),
  render('gate', 'The way in', 'An open forecourt with planting; cars and people enter under the building.',
    '3D render of the SHRINEVA forecourt with planting, the name board and the way in under the building', 900),
  render('east-walkway', 'East walkway', 'A covered, lit walkway along the east side of the ground level.',
    'Indicative 3D render of the covered east walkway with a timber-slat ceiling, stone cladding and a planted wall'),
  render('ground-level', 'The ground level', 'Open ground level with parking for 12+ cars and clear sight lines to the road.',
    'Indicative 3D render of the open ground level with columns, linear lighting and parking space'),
  render('lift-lobby', 'Lift and stair lobby', 'The lift and stair core that serves every floor, with a clearly marked first-floor entry.',
    'Indicative 3D render of the lift and stair lobby with a stone-clad staircase and the first-floor lift entrance'),
];

/**
 * Approximate camera positions for the walkthrough's "you are here" mini plan, in feet from the plot's north-west corner
 * (x east, y south; negative y is on the road). They show roughly where each view is taken, not a surveyed position.
 */
export const TOUR_PINS: Record<string, { x: number; y: number; chapter: string }> = {
  'road': { x: 6, y: -14, chapter: 'Outside' },
  'front': { x: 24.7, y: -14, chapter: 'Outside' },
  'gate': { x: 40, y: -8, chapter: 'Arrival' },
  'east-walkway': { x: 46, y: 20, chapter: 'Arrival' },
  'ground-level': { x: 20, y: 46, chapter: 'Inside' },
  'lift-lobby': { x: 35, y: 58, chapter: 'Inside' },
};

/** The finalised renders, for structured data and landing pages. */
export const RENDERS: MediaItem[] = TOUR_STOPS;

const plan = (id: string, group: string, title: string, caption: string, alt: string, width: number, height: number): MediaItem => ({
  id, group, title, caption, alt, src: `${P}${id}.webp`, thumb: `${P}${id}-sm.webp`, width, height,
});

export const PLAN_LEVELS = [
  {
    id: 'ground',
    tab: 'Ground level',
    title: 'Ground level',
    views: [
      { id: '2d', label: 'Floor plan', item: plan('plan-ground-sheet-2', 'Ground level', 'Ground level: floor plan',
        'Ground-level plan with the lift and stair core, entries and the open frontage. About 3,000 sq ft.',
        'Architect\'s floor plan of the SHRINEVA ground level with column grid, lift and stair core and entries', 1432, 2874) },
      { id: '3d', label: '3D view', item: plan('ground-3d', 'Ground level', 'Ground level: 3D view',
        'Open ground level with the lift and stair core, west and east entries and the open frontage.',
        '3D cutaway of the SHRINEVA ground level showing the lift and stair core, entries and open frontage', 1300, 814) },
    ],
  },
  {
    id: 'typical',
    tab: 'Floors 1–3',
    title: 'Floors 1, 2 and 3 (identical)',
    views: [
      { id: '2d', label: 'Floor plan', item: plan('plan-typical-sheet-2', 'Floors 1–3', 'Floors 1–3: floor plan',
        'One open floor plate, about 3,500 sq ft gross and about 3,100 sq ft carpet, repeated on Floors 1, 2 and 3.',
        'Architect\'s typical floor plan of SHRINEVA for Floors 1 to 3 showing the open floor plate, glass front, lift and stair core and fire exit', 1348, 2494) },
      { id: '3d', label: '3D view', item: plan('typical-3d-2', 'Floors 1–3', 'Floors 1–3: 3D view',
        'Open floor plate with a glass front on the road, lift and staircase.',
        '3D cutaway of a typical SHRINEVA upper floor showing the open floor plate, glass front, lift and staircase', 1337, 940) },
    ],
  },
];

/**
 * The 50-second walkthrough film. The mp4 and its poster live on the web server only (added there on 24 Nov 2026) and are not in this
 * repository: an upload must never delete assets/video/ on the server.
 */
export const FILM = {
  src: 'assets/video/shrineva-walkthrough.mp4',
  poster: WIDE.src,
  title: 'SHRINEVA walkthrough: the building, the floors and the neighbourhood (50 seconds)',
  description: 'A 50-second walkthrough of the SHRINEVA commercial building in Bada Lalpur, Varanasi: the road frontage, the entrance, the open ground level, the east walkway, the lift lobby, the upper floors, the site today and the nearby Apollo Hospital (upcoming), NIFT, Varanasi Trade Centre and Ring Road.',
  seconds: 50,
  uploaded: '2026-11-24',
  chapters: [
    { label: 'The plot', at: 6.2 }, { label: 'Arrival', at: 11.4 }, { label: 'Ground level', at: 16 }, { label: 'East walkway', at: 20.6 },
    { label: 'Lift and stairs', at: 25.2 }, { label: 'Floors 1–3', at: 29.6 }, { label: 'On site today', at: 33.8 }, { label: 'Neighbourhood', at: 37.8 },
  ],
};

/** The floor plan PDF: page 1 the Google location, page 2 the ground level, page 3 floors 1 to 3 (A3). The two single sheets are also available. */
export const PLANS_PDF = {
  href: 'assets/shrineva-floor-plans.pdf',
  ground: 'assets/shrineva-ground-level-plan.pdf',
  typical: 'assets/shrineva-floors-1-to-3-plan.pdf',
  size: '2 MB',
  pages: 3,
};
export const FLOOR_PLANS_PDF = PLANS_PDF.href;

/** The brochure (PDF, 5 pages, A4) and its website card. */
export const BROCHURE = {
  href: 'assets/shrineva-brochure.pdf',
  plansHref: FLOOR_PLANS_PDF,
  cover: 'assets/images/brochure-cover.webp',
  coverWidth: 909,
  coverHeight: 1287,
  size: '2.3 MB',
  pages: 5,
};

/** Real photographs, taken on site. They show construction progress, not the finished building. */
const photo = (id: string, title: string, caption: string, alt: string, width: number, height: number): MediaItem => ({
  id, group: 'On site', title, caption, alt, src: `${F}${id}.webp`, thumb: `${F}${id}-sm.webp`, width, height,
});

export const SITE_PHOTOS: MediaItem[] = [
  photo('front-day', 'The building today', 'The concrete frame of the upper floors, seen from the road.',
    'The SHRINEVA building under construction, seen from the road: the concrete frame of three upper floors', 1088, 1500),
  photo('ground-level', 'Ground level', 'The open ground level as built so far.',
    'The open ground level of the SHRINEVA building under construction', 1600, 1200),
  photo('upper-floor-south', 'Upper floor, looking south', 'An upper floor as built so far, looking south.',
    'An upper floor of the SHRINEVA building under construction, looking south', 1600, 1200),
  photo('upper-floor-north', 'Upper floor, looking north', 'The same floor, looking north.',
    'An upper floor of the SHRINEVA building under construction, looking north', 1200, 750),
  photo('apollo-side', 'View towards the upcoming Apollo Hospital site', 'The upcoming Apollo Hospital is under construction opposite the plot.',
    'View from the SHRINEVA building towards the road and the construction site of the upcoming Apollo Hospital', 1200, 750),
  photo('nift-side', 'View towards NIFT', 'NIFT Varanasi is about 100 m away.',
    'View from the SHRINEVA building towards NIFT Varanasi, with a construction crane in view', 1331, 695),
  photo('frame-lights', 'The frame with lights', 'The frame of the building, seen from the road, with string lights on it.',
    'The SHRINEVA building frame seen from the road, with string lights on each floor', 900, 1200),
];

