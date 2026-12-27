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
  /** Middle size (1000 px wide), used on phones and in columns. */
  mid?: string;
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

/**
 * Hero: the building from the road, by day (640 to 1760 px wide, 4:3). One image, preloaded, so it is the first thing that paints.
 * `sizes` is used by the picture and by its preload (scripts/prerender.js): two different values would load the picture twice.
 * Phones are told 72vw, not 100vw: twice the screen's own resolution is as sharp as the eye can see, and the file is a third of the size.
 * December 2026: every render on the site shows the chosen design (brick tower, glass front, bronze corner, and the street wall and
 * gate in brick that opens up towards the top). The picture files have new names, so no browser shows an old one from its cache.
 */
export const HERO = {
  small: `${H}shrineva-front-880.webp`, large: `${H}shrineva-front-1760.webp`,
  srcset: `${H}shrineva-front-640.webp 640w, ${H}shrineva-front-880.webp 880w, ${H}shrineva-front-1200.webp 1200w, ${H}shrineva-front-1760.webp 1760w`,
  sizes: '(min-width: 1024px) 58vw, 72vw',
  alt: 'Indicative 3D render of the SHRINEVA commercial building in Bada Lalpur, Varanasi: a brick tower, three glass floors and a bronze corner above the open ground level, behind a brick street wall',
};
export const HERO_W = 1760;
export const HERO_H = 1320;

/** Landscape renders are 1600 x 1000. */
const render = (id: string, title: string, caption: string, alt: string): MediaItem => ({
  id, group: 'Walkthrough', title, caption, alt,
  src: `${R}${id}.webp`, mid: `${R}${id}-md.webp`, thumb: `${R}${id}-sm.webp`, width: 1600, height: 1000,
});

/** The sizes of a render for srcset, so a phone never loads the desktop picture. */
export const pictureSet = (m: MediaItem): string => [`${m.thumb} 640w`, m.mid ? `${m.mid} 1000w` : '', `${m.src} ${m.width}w`].filter(Boolean).join(', ');

/** The guided walkthrough: from the road to the floors. The order tells the story. */
export const TOUR_STOPS: MediaItem[] = [
  render('front-day', 'The front', 'Brick tower, three glass floors and a bronze corner, on a 24 m wide north-facing road.',
    'Indicative 3D render of the SHRINEVA front seen from across the road: brick tower with the SG mark, three glass floors, the SHRINEVA sign and a bronze corner'),
  render('front-evening', 'The front in the evening', 'The floors light the front from inside, and the name reads clearly from the road.',
    'Indicative 3D render of the SHRINEVA front in the evening with lit floors and a lit name'),
  render('street-wall', 'The street wall and the gate', 'Solid brick at the foot, more and more air towards the top. The metal gate repeats the pattern.',
    'Indicative 3D render of the SHRINEVA street wall in brick with a matching metal gate and the glass guard room'),
  render('walking-entrance', 'The walking entrance', 'Round bronze bars bend over the path. A blue inlay in the floor leads to the lift lobby.',
    'Indicative 3D render of the SHRINEVA walking entrance with round bronze bars above the path and a blue inlay in the stone floor'),
  render('east-walk', 'The east walk', 'A covered path along the east side, with brick, planting and timber, to the lift lobby.',
    'Indicative 3D render of the covered east walk with brick piers, planting, a timber ceiling and a blue inlay in the floor'),
  render('lift-lobby', 'The lift lobby', 'Glass towards the walk, the lift and the start of the stairs, one step above the ground level.',
    'Indicative 3D render of the SHRINEVA lift lobby with a glass entrance, timber ceiling and stone stairs'),
  render('stairs', 'The stairs', 'Two wide flights to every floor. A brick veil with glass behind it brings daylight in.',
    'Indicative 3D render of the SHRINEVA stairs with daylight through an open brick wall'),
  render('parking', 'The ground level', 'Covered parking for 12+ cars behind the gate.',
    'Indicative 3D render of the covered ground level with parked cars and a timber ceiling'),
  render('open-floor', 'Floors 1 to 3', 'One open floor plate with a glass front on the road, offered as an open shell.',
    'Indicative 3D render of an empty upper floor with a glass front and columns'),
  render('west-side', 'The west side', 'Brick piers and glass bays along the length of the building, above a 6 ft brick wall.',
    'Indicative 3D render of the west side of SHRINEVA with brick piers, glass bays and the brick boundary wall'),
];

/**
 * Approximate camera positions for the walkthrough's "you are here" mini plan, in feet from the plot's north-west corner
 * (x east, y south; negative y is on the road). They show roughly where each view is taken, not a surveyed position.
 */
export const TOUR_PINS: Record<string, { x: number; y: number; chapter: string }> = {
  'front-day': { x: 24.7, y: -14, chapter: 'Outside' },
  'front-evening': { x: 24.7, y: -14, chapter: 'Outside' },
  'street-wall': { x: 19, y: -11, chapter: 'Outside' },
  'walking-entrance': { x: 48, y: -9, chapter: 'Arrival' },
  'east-walk': { x: 43.5, y: 10, chapter: 'Arrival' },
  'lift-lobby': { x: 33, y: 53, chapter: 'Arrival' },
  'stairs': { x: 33, y: 70, chapter: 'Inside' },
  'parking': { x: 21, y: 14, chapter: 'Inside' },
  'open-floor': { x: 17, y: 73, chapter: 'Inside' },
  'west-side': { x: 3, y: -10, chapter: 'Outside' },
};

/** The renders, for structured data and landing pages. */
export const RENDERS: MediaItem[] = TOUR_STOPS;
export const renderById = (id: string): MediaItem => RENDERS.find((r) => r.id === id) ?? RENDERS[0];

/**
 * The building opened floor by floor: one camera, the floors above taken away. Used by the building explorer (home and walkthrough)
 * and as the 3D view on the floor-plans page. Plain structure: columns, slabs, the lift and the stairs; no furniture, no use shown.
 */
const L = 'assets/images/levels/';
export const LEVEL_W = 1200;
export const LEVEL_H = 1304;
const level = (id: string, title: string, caption: string, alt: string): MediaItem => ({
  id: 'level-' + id, group: 'The building, floor by floor', title, caption, alt, src: `${L}level-${id}-1200.webp`, thumb: `${L}level-${id}-600.webp`, width: LEVEL_W, height: LEVEL_H,
});
export const LEVEL_VIEWS: Record<'all' | 'g' | 'f1' | 'f2' | 'f3' | 'f4', MediaItem> = {
  all: level('all', 'The whole building', 'Ground level, Floors 1 to 3, and the planned fourth floor and roof as structure.',
    'Indicative 3D view of the whole SHRINEVA building from above: ground level, three glass floors, the fourth floor and the roof'),
  g: level('g', 'Ground level, opened', 'Covered parking, the walking entrance on the east side, the lift lobby and the stairs.',
    '3D view of the SHRINEVA ground level with the floors above taken away: parking, street wall, gate, lift lobby and stairs'),
  f1: level('f1', 'First floor, opened', 'One open floor plate with the glass front on the road, the lift and the stairs.',
    '3D view of the first floor of SHRINEVA with the floors above taken away: open floor plate, glass front, lift and stairs'),
  f2: level('f2', 'Second floor, opened', 'The same open floor plate as the first floor.',
    '3D view of the second floor of SHRINEVA with the floors above taken away: open floor plate, glass front, lift and stairs'),
  f3: level('f3', 'Third floor, opened', 'The same open floor plate as the floors below.',
    '3D view of the third floor of SHRINEVA with the structure above taken away: open floor plate, glass front, lift and stairs'),
  f4: level('f4', 'Fourth floor, as structure', 'Planned. Open to the sky on the road side, covered behind.',
    '3D view of the fourth floor of SHRINEVA as plain structure: open to the sky on the road side, covered part behind, lift and stairs'),
};

/** Plan sheets: vector drawings (sharp at any zoom, lettering as outlines), made by tools/plans from the architect's drawings of 27.04.26. */
const plan = (id: string, group: string, title: string, caption: string, alt: string, width: number, height: number): MediaItem => ({
  id, group, title, caption, alt, src: `${P}${id}.svg`, thumb: `${P}${id}-sm.webp`, width, height, zoomSrc: `${P}${id}.svg`, zoomWidth: 1500,
});

export type PlanLevelId = 'ground' | 'typical' | 'structure';
export interface PlanLevel { id: PlanLevelId; tab: string; title: string; views: { id: '2d' | '3d'; label: string; item: MediaItem }[]; }
export const PLAN_LEVELS: PlanLevel[] = [
  {
    id: 'ground', tab: 'Ground level', title: 'Ground level',
    views: [
      { id: '2d', label: 'Floor plan', item: plan('plan-ground', 'Ground level', 'Ground level: floor plan',
        'Ground level with the column grid, the lift and stair core, the entries and the open frontage. About 3,000 sq ft.',
        'Floor plan of the SHRINEVA ground level with the architect\'s dimensions: column grid, lift and stair core, west and east entries, fire exit and setbacks', 716, 1436) },
      { id: '3d', label: '3D view', item: LEVEL_VIEWS.g },
    ],
  },
  {
    id: 'typical', tab: 'Floors 1–3', title: 'Floors 1, 2 and 3 (identical)',
    views: [
      { id: '2d', label: 'Floor plan', item: plan('plan-typical', 'Floors 1–3', 'Floors 1–3: floor plan',
        'One open floor plate, about 3,500 sq ft gross and about 3,100 sq ft carpet, repeated on Floors 1, 2 and 3.',
        'Floor plan of SHRINEVA Floors 1 to 3 with the architect\'s dimensions: open floor plate, glass front, lift and stair core and fire exit', 674, 1246) },
      { id: '3d', label: '3D view', item: LEVEL_VIEWS.f1 },
    ],
  },
  {
    id: 'structure', tab: 'Fourth floor', title: 'Fourth floor (planned structure)',
    views: [
      { id: '2d', label: 'Floor plan', item: plan('plan-structure', 'Fourth floor', 'Fourth floor: planned structure',
        'Planned. The column grid, the lift and the stairs repeat from the floors below. Open to the sky on the road side, covered behind.',
        'Structural plan of the SHRINEVA fourth floor: open to the sky on the road side, covered structure behind, with the same columns, lift and stairs as the floors below', 674, 1246) },
      { id: '3d', label: '3D view', item: LEVEL_VIEWS.f4 },
    ],
  },
];

/** The 50-second walkthrough film (renders, site photographs and a schematic distance map), played on request. */
export const WALKTHROUGH_FILM = {
  src: 'assets/video/shrineva-film.mp4',
  poster: 'assets/images/film-poster.webp',
  posterSet: 'assets/images/film-poster-sm.webp 480w, assets/images/film-poster-md.webp 720w, assets/images/film-poster.webp 960w',
  posterAlt: 'Title frame of the SHRINEVA walkthrough film: the building in the evening with the SHRINEVA name and "Commercial and mixed-use spaces"',
  title: 'SHRINEVA walkthrough: the building, the floors and the neighbourhood (50 seconds)',
  description: 'A 50-second walkthrough of the SHRINEVA commercial building in Bada Lalpur, Varanasi: the road frontage, the entrance, the open ground level, the east walkway, the lift lobby, the upper floors, the site today and the nearby Apollo Hospital, NIFT, Varanasi Trade Centre and Ring Road.',
  seconds: 50,
  chapters: [
    { label: 'The plot', at: 6.2 },
    { label: 'Arrival', at: 11.4 },
    { label: 'Ground level', at: 16 },
    { label: 'East walkway', at: 20.6 },
    { label: 'Lift and stairs', at: 25.2 },
    { label: 'Floors 1–3', at: 29.6 },
    { label: 'On site today', at: 33.8 },
    { label: 'Neighbourhood', at: 37.8 },
  ],
};

export const FLOOR_PLANS_PDF = 'assets/shrineva-floor-plans.pdf';

/** The brochure (PDF, 8 pages, A4) and its website card. `size` is checked against the real file by scripts/build-seo.js. */
export const BROCHURE = {
  href: 'assets/shrineva-brochure.pdf',
  plansHref: FLOOR_PLANS_PDF,
  cover: 'assets/images/brochure-front.webp',
  coverWidth: 909,
  coverHeight: 1287,
  size: '4.2 MB',
  pages: 8,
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

