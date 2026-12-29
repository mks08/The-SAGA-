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
 * Hero: the building from the road in the evening, as on the cover of the brochure. Wide for computers (building on the right, words on the sky beside it),
 * tall for phones and tablets. One of the two is preloaded (scripts/prerender.js uses the same `sizes`), so it is the first thing that paints.
 * Phones are told 82vw, not 100vw: twice the screen's own resolution is as sharp as the eye can see. Made by tools/pictures/hero.py; the opening (src/scripts/opening.js) ends on the same picture.
 */
const wideSizes = '160vh', tallSizes = '82vw';
export const HERO = {
  wide: `${H}shrineva-chandmari-varanasi-wide-1920.webp`,
  wideSet: [1280, 1600, 1920, 2400].map((w) => `${H}shrineva-chandmari-varanasi-wide-${w}.webp ${w}w`).join(', '), wideSizes,
  tall: `${H}shrineva-chandmari-varanasi-tall-860.webp`,
  tallSet: [640, 750, 860, 1080, 1440].map((w) => `${H}shrineva-chandmari-varanasi-tall-${w}.webp ${w}w`).join(', '), tallSizes,
  alt: 'Indicative 3D render of the SHRINEVA commercial building in Bada Lalpur, Chandmari, Varanasi, in the evening: brick tower with light along the brick, three lit glass floors, the SHRINEVA sign, a glowing metal corner and the lit walking entrance, on the 24 m wide main road',
};
/** Landscape renders are 1600 x 1000. The five outside views carry the lamps at the walking entrance (29 Dec 2026) and with them new file names: browsers keep pictures for a year. */
const LAMPS = ['front-day', 'front-lights', 'street-wall', 'walking-entrance', 'entrance-lights'];
const render = (id: string, title: string, caption: string, alt: string, f = (LAMPS.includes(id) ? R + 'shrineva-' : R) + id): MediaItem => ({
  id, group: 'Walkthrough', title, caption, alt,
  src: `${f}.webp`, mid: `${f}-md.webp`, thumb: `${f}-sm.webp`, width: 1600, height: 1000,
});

/** The sizes of a render for srcset, so a phone never loads the desktop picture. */
export const pictureSet = (m: MediaItem): string => [`${m.thumb} 640w`, m.mid ? `${m.mid} 1000w` : '', `${m.src} ${m.width}w`].filter(Boolean).join(', ');

/** The guided walkthrough: from the road to the floors. The order tells the story. */
export const TOUR_STOPS: MediaItem[] = [
  render('front-day', 'The front', 'Brick tower, three glass floors and a bronze corner, on a 24 m wide north-facing road.',
    'Indicative 3D render of the SHRINEVA front seen from across the road: brick tower with the SG mark, three glass floors, the SHRINEVA sign and a bronze corner'),
  render('front-lights', 'The front in the evening', 'Light runs along the brick, the floors shine through the glass and the metal corner glows from behind.',
    'Indicative 3D render of the SHRINEVA front in the evening: light along the brick tower, three lit glass floors, the lit name and a glowing metal corner'),
  render('street-wall', 'The street wall and the gate', 'Solid brick at the foot, more and more air towards the top. The metal gate repeats the pattern.',
    'Indicative 3D render of the SHRINEVA street wall in brick with a matching metal gate and the glass guard room'),
  render('walking-entrance', 'The walking entrance', 'Round bronze bars bend over the path, with an upright lamp on each side. A blue inlay in the floor leads to the lift lobby.',
    'Indicative 3D render of the SHRINEVA walking entrance with round bronze bars above the path, a lamp on each side and a blue inlay in the stone floor'),
  render('entrance-lights', 'The entrance in the evening', 'A tall lamp on each side, a line of light in every bar, light under the brick wall and along the path to the lift lobby.',
    'Indicative 3D render of the SHRINEVA walking entrance in the evening: a tall lamp on each side, a line of light in every bronze bar and a lit path to the lift lobby'),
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
  'front-lights': { x: 24.7, y: -14, chapter: 'Outside' },
  'street-wall': { x: 19, y: -11, chapter: 'Outside' },
  'walking-entrance': { x: 48, y: -9, chapter: 'Arrival' },
  'entrance-lights': { x: 47, y: -11, chapter: 'Arrival' },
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

/** Plan sheets: vector drawings (sharp at any zoom, lettering as outlines), made by tools/plans from the architect's drawings of 27.04.26. */
const plan = (id: string, group: string, title: string, caption: string, alt: string, width: number, height: number): MediaItem => ({
  id, group, title, caption, alt, src: `${P}${id}.svg`, thumb: `${P}${id}-sm.webp`, width, height, zoomSrc: `${P}${id}.svg`, zoomWidth: 1500,
});

/** The four sheets. Every level points to one of them (config/floors.config.ts). */
export const PLANS = {
  ground: plan('plan-ground', 'Ground level', 'Ground level: floor plan', 'Ground level with the column grid, the lift and stairs, the entries, the fire exit and the open front. About 5,600 sq ft.',
    'Floor plan of the SHRINEVA ground level in Varanasi with dimensions: about 5,600 sq ft, column grid, lift and stairs, west and east entries and fire exit', 716, 1436),
  typical: plan('plan-typical', 'Floors 1 to 3', 'Floors 1, 2 and 3: floor plan', 'One open floor, about 3,500 sq ft gross and about 3,100 sq ft carpet, the same on Floors 1, 2 and 3.',
    'Floor plan of SHRINEVA Floors 1, 2 and 3 in Varanasi with dimensions: open floor of about 3,500 sq ft, glass front, lift, stairs and fire exit', 674, 1246),
  structure: plan('plan-structure', 'Fourth floor', 'Fourth floor: planned structure', 'Planned. Open to the sky on the road side, covered behind; columns, lift and stairs as on the floors below.',
    'Plan of the SHRINEVA fourth floor as structure: open to the sky on the road side, covered part behind, lift, stairs and fire exit', 674, 1246),
  deck: plan('plan-deck', 'Terrace', 'Terrace: planned structure', 'Planned. The upper deck above the covered part of the fourth floor, reached by stairs.',
    'Plan of the SHRINEVA terrace (upper deck) as structure: about 2,350 sq ft above the covered part of the fourth floor, with the stair head', 674, 1246),
};

/** The 50-second walkthrough film (renders, site photographs and a schematic distance map), played on request. */
export const WALKTHROUGH_FILM = {
  src: 'assets/video/shrineva-varanasi-walkthrough.mp4',
  poster: 'assets/images/shrineva-varanasi-walkthrough-poster.webp',
  posterSet: 'assets/images/shrineva-varanasi-walkthrough-poster-sm.webp 480w, assets/images/shrineva-varanasi-walkthrough-poster-md.webp 720w, assets/images/shrineva-varanasi-walkthrough-poster.webp 960w',
  posterAlt: 'Title frame of the SHRINEVA walkthrough film: the building in the evening with the SHRINEVA name and "Commercial and mixed-use spaces"',
  title: 'SHRINEVA Varanasi walkthrough: the building, the floors and the neighbourhood (50 seconds)',
  description: 'A 50-second walkthrough of the SHRINEVA commercial building in Bada Lalpur, Chandmari, Varanasi: the road frontage, the entrance, the open ground level, the east walkway, the lift lobby, the upper floors, the site today and the nearby Apollo Hospital, NIFT, Varanasi Trade Centre and Ring Road.',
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

/** The two PDFs and their covers. The sizes are checked against the real files by scripts/build-seo.js. */
export const BROCHURE = {
  href: 'assets/shrineva-brochure.pdf',
  plansHref: FLOOR_PLANS_PDF,
  cover: 'assets/images/brochure/shrineva-varanasi-brochure-cover.webp',
  coverSm: 'assets/images/brochure/shrineva-varanasi-brochure-cover-sm.webp',
  plansCover: 'assets/images/brochure/shrineva-varanasi-floor-plans-cover.webp',
  plansCoverSm: 'assets/images/brochure/shrineva-varanasi-floor-plans-cover-sm.webp',
  coverWidth: 909,
  coverHeight: 1287,
  size: '4.3 MB',
  pages: 8,
  plansSize: '2.7 MB',
  plansPages: 6,
};

/** Every page of the brochure as a picture (tools/pictures/brochure_pages.py), for the brochure page and for picture searches. */
const page = (n: number, file: string, title: string, caption: string, alt: string): MediaItem => ({
  id: 'brochure-' + n, group: 'Brochure', title, caption, alt, src: `assets/images/brochure/shrineva-varanasi-brochure-${n}-${file}.webp`, thumb: `assets/images/brochure/shrineva-varanasi-brochure-${n}-${file}-sm.webp`, mid: `assets/images/brochure/shrineva-varanasi-brochure-${n}-${file}-md.webp`, width: 1000, height: 1415,
});
export const BROCHURE_PAGES: MediaItem[] = [
  page(1, 'cover', 'Cover', 'The building in the evening', 'SHRINEVA brochure, cover: the building in the evening, commercial space for lease in Bada Lalpur, Chandmari, Varanasi'),
  page(2, 'at-a-glance', 'At a glance', 'Key facts, distances, location', 'SHRINEVA brochure, page 2: 50 ft frontage, 24 m wide main road, 12+ car parking, 10-passenger lift, 3,500 sq ft per floor, fire safety and distances'),
  page(3, 'floor-by-floor', 'Floor by floor', 'The levels and an opened floor', 'SHRINEVA brochure, page 3: the building floor by floor and one floor opened'),
  page(4, 'floor-plans', 'Floor plans', 'Ground level, Floors 1 to 3', 'SHRINEVA brochure, page 4: floor plans of the ground level and of Floors 1, 2 and 3 with areas and heights'),
  page(5, 'fourth-floor-upper-deck', 'Fourth floor and upper deck', 'Planned, as structure', 'SHRINEVA brochure, page 5: plans of the fourth floor and the upper deck as structure'),
  page(6, 'site-photographs', 'Site photographs', 'Where the building stands', 'SHRINEVA brochure, page 6: project progress and photographs of the building under construction in Bada Lalpur, Chandmari, Varanasi'),
  page(7, 'gate-to-floor', 'From the gate to your floor', 'Lobby, stairs, parking, uses', 'SHRINEVA brochure, page 7: lift lobby, east walk, stairs, covered parking and what the building gives each kind of business'),
  page(8, 'map-specification', 'Map and specification', 'Location, figures, contact', 'SHRINEVA brochure, page 8: location map of Bada Lalpur, Chandmari, Varanasi with the upcoming Apollo Hospital and NIFT, full specification and contact'),
];

/**
 * Real photographs, taken on site (November 2026) and shown as they are: only light, colour and crop were adjusted (tools/pictures/photos.py). They show
 * construction progress, not the finished building.
 */
const photo = (id: string, title: string, caption: string, alt: string, f = `${F}shrineva-varanasi-site-${id}`): MediaItem => ({
  id, group: 'On site', title, caption, alt, src: `${f}.webp`, mid: `${f}-md.webp`, thumb: `${f}-sm.webp`, width: 1500, height: 1000,
});

export const SITE_PHOTOS: MediaItem[] = [
  photo('front', 'The building today', 'The concrete frame, seen from the main road.',
    'The SHRINEVA building under construction in Bada Lalpur, Chandmari, Varanasi, seen from the main road: the concrete frame of the upper floors'),
  photo('floor-to-road', 'Upper floor, towards the road', 'One open floor: the columns on the west side, the lift and stairs behind the brick.',
    'An upper floor of the SHRINEVA building under construction, looking north towards the main road: open floor with columns along the side'),
  photo('floor-to-back', 'Upper floor, towards the back', 'Daylight from the open sides.',
    'An upper floor of the SHRINEVA building under construction, looking towards the open land at the back'),
  photo('main-road', 'The main road', 'In front of the plot. The crane stands on the site of the upcoming Apollo Hospital.',
    'The 24 m wide main road in front of the SHRINEVA plot in Bada Lalpur, Chandmari, Varanasi, with the crane of the upcoming Apollo Hospital under construction'),
  photo('towards-apollo', 'Towards the upcoming Apollo Hospital', 'From the roof. The hospital is under construction opposite.',
    'View from the roof of the SHRINEVA building over the main road to the construction site of the upcoming Apollo Hospital'),
  photo('towards-nift', 'Towards NIFT Varanasi', 'From the roof. The campus is about 100 m away.',
    'View from the roof of the SHRINEVA building along the main road to the NIFT Varanasi campus, with a construction crane'),
];
