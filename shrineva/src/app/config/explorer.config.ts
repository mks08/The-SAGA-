/**
 * SHRINEVA — building explorer (home page): the building in the evening with a tappable outline for each level, the building opened at
 * the chosen level, and what the panel beside it says about that level.
 *
 * Facts come from content.config.ts (LEVEL_INFO) and property.config.ts, so the explorer, the floor-plans page, the brochure,
 * the FAQ and llms.txt cannot disagree. Nothing here is a price, a rent or a promise about a specific floor.
 *
 * AVAILABILITY: floors 1 to 3 are all open for lease today (owner, 21 Nov 2026). When a floor is taken, change its entry in
 * LEVEL_STATUS below to 'reserved' or 'leased'; the badge, the tab, the llms.txt line and ChaiX follow.
 *
 * FOURTH FLOOR: planned, shown as structure with the rest of the building. The floors on offer are Floors 1 to 3.
 *
 * GEOMETRY: the outlines and the label positions are calculated from the render cameras (same model, same camera), not traced by eye:
 * outlines in the pixel space of explorer/shrineva-evening-740.webp (EXPLORER_VIEW), labels in percent of the opened-level pictures (LEVEL_VIEWS).
 */
import { LEVEL_INFO, Fact } from './content.config';
import { LEVEL_VIEWS, MediaItem, PlanLevelId } from './media.config';
import { MARKETING_AREA } from './property.config';

export type LevelId = 'g' | 'f1' | 'f2' | 'f3' | 'f4';
export type LevelStatus = 'available' | 'reserved' | 'leased' | 'parking' | 'structure';

export const EXPLORER_IMAGE = {
  src1110: 'assets/images/explorer/shrineva-evening-1110.webp',
  src740: 'assets/images/explorer/shrineva-evening-740.webp',
  src480: 'assets/images/explorer/shrineva-evening-480.webp',
  width: 740,
  height: 804,
  alt: 'Indicative 3D render of the SHRINEVA building in the evening: brick tower, three lit glass floors, the SHRINEVA sign and the brick street wall',
};
export const EXPLORER_VIEW = { w: EXPLORER_IMAGE.width, h: EXPLORER_IMAGE.height };

/** Status of each level. The only line to change when a floor is leased. */
export const LEVEL_STATUS: Record<LevelId, LevelStatus> = { g: 'parking', f1: 'available', f2: 'available', f3: 'available', f4: 'structure' };

export const STATUS_LABEL: Record<LevelStatus, string> = {
  available: 'Available',
  reserved: 'Reserved',
  leased: 'Leased',
  parking: 'Parking and arrival',
  structure: 'Planned',
};

/** A short label on the opened-level picture (percent of the picture). `minor` labels are left out on narrow phones. */
export interface LevelTag { text: string; x: number; y: number; minor?: boolean; }

/** The short word under the number on the tabs. */
export const TAB_LABEL: Record<LevelStatus, string> = { available: 'To lease', reserved: 'Reserved', leased: 'Leased', parking: 'Parking', structure: 'Planned' };

export interface ExplorerLevel {
  id: LevelId;
  /** Text on the marker and the tab (G, 1, 2, 3). */
  short: string;
  /** "Ground floor", "First floor"... as the owner names them. */
  title: string;
  /** What the level is used for. */
  use: 'Parking' | 'Commercial' | 'Structure';
  status: LevelStatus;
  statusLabel: string;
  /** The large figure in the panel, and the line under it. */
  headline: string;
  headlineNote: string;
  summary: string;
  facts: Fact[];
  /** Which drawing set the plan comes from (PLAN_LEVELS ids). */
  planKey: PlanLevelId;
  /** Where "plans in 2D and 3D" leads (floor-plans page fragment). */
  plansFragment: PlanLevelId;
  /** The building opened at this level, and the labels drawn on it. */
  cut: MediaItem;
  tags: LevelTag[];
  /** Outline on the building image (points, EXPLORER_VIEW units). */
  outline: string;
  /** Slightly larger tap area (the name on top counts as part of the third floor). Falls back to the outline. */
  hit?: string;
  /** Where the round marker sits, in EXPLORER_VIEW units (in the sky to the right of the building). */
  marker: { x: number; y: number };
  /** One line for assistants and the static text of the page. */
  text: string;
}

const gross = MARKETING_AREA.gross.replace('about', 'About');
const carpet = MARKETING_AREA.carpet;

const typicalFacts: Fact[] = LEVEL_INFO.typical.facts;

/** Labels on an opened floor: the same points, 11.5 ft apart. */
const floorTags = (dy: number): LevelTag[] => [
  { text: 'Lift', x: 36, y: 55.5 - dy }, { text: 'Stairs', x: 46.4, y: 49.4 - dy },
  { text: 'Glass front, road side', x: 28.5, y: 71.4 - dy }, { text: 'Open floor plate', x: 60.4, y: 58.6 - dy },
];

const floor = (id: 'f1' | 'f2' | 'f3', short: string, title: string, outline: string, hit: string | undefined, marker: { x: number; y: number }, dy: number): ExplorerLevel => ({
  id, short, title, use: 'Commercial', status: LEVEL_STATUS[id], statusLabel: STATUS_LABEL[LEVEL_STATUS[id]],
  headline: gross, headlineNote: `gross, ${carpet} carpet`,
  summary: 'One open floor plate with a glass front on the road. Lease it whole, in part, or together with another floor.',
  facts: typicalFacts,
  planKey: 'typical', plansFragment: 'typical', cut: LEVEL_VIEWS[id], tags: floorTags(dy), outline, hit, marker,
  text: `${title}: commercial, ${gross.toLowerCase()} gross (${carpet} carpet), an open floor plate with a glass front on the road; ${STATUS_LABEL[LEVEL_STATUS[id]].toLowerCase()}.`,
});

/** Bottom to top, as the owner lists them. */
export const EXPLORER_LEVELS: ExplorerLevel[] = [
  {
    id: 'g', short: 'G', title: 'Ground floor', use: 'Parking', status: LEVEL_STATUS.g, statusLabel: STATUS_LABEL[LEVEL_STATUS.g],
    headline: 'Parking for 12+ cars', headlineNote: 'covered, behind the street wall and the gate',
    summary: 'The ground level: parking for 12+ cars, the walking entrance on the east side, and entries on the west and east to the lift and stair lobby.',
    facts: LEVEL_INFO.ground.facts,
    planKey: 'ground', plansFragment: 'ground', cut: LEVEL_VIEWS.g,
    tags: [
      { text: 'Car gate', x: 25.3, y: 80.5 }, { text: 'Walking entrance', x: 21, y: 68 }, { text: 'Guard room', x: 38, y: 86.4, minor: true },
      { text: 'Lift lobby', x: 40.5, y: 60.8 }, { text: 'Stairs', x: 49.5, y: 53.4 }, { text: 'Covered parking', x: 65, y: 60 },
    ],
    outline: '53,719 415,739 672,698 672,669 642,652 431,630 150,639 53,666',
    marker: { x: 700, y: 728 },
    text: 'Ground floor: parking for 12+ cars, covered, with west and east entries to the lift and stair lobby.',
  },
  floor('f1', '1', 'First floor', '150,550 431,514 642,596 642,652 431,630 150,639', undefined, { x: 700, y: 636 }, 0),
  floor('f2', '2', 'Second floor', '150,461 431,398 642,541 642,596 431,514 150,550', undefined, { x: 700, y: 544 }, 6.95),
  floor('f3', '3', 'Third floor', '150,371 431,282 642,485 642,541 431,398 150,461', '150,243 192,220 332,156 332,212 431,171 431,282 642,485 642,541 431,398 150,461', { x: 700, y: 452 }, 13.85),
  {
    id: 'f4', short: '4', title: 'Fourth floor and roof', use: 'Structure', status: LEVEL_STATUS.f4, statusLabel: STATUS_LABEL[LEVEL_STATUS.f4],
    headline: 'Structure', headlineNote: 'planned, shown with the building as a whole',
    summary: 'The lift, the stairs and the column grid go on from the floors below. Open to the sky on the road side, covered behind. The floors on offer are Floors 1 to 3.',
    facts: [
      { label: 'Road side', value: 'Open to the sky' },
      { label: 'Behind', value: 'Covered structure, roof slab above' },
      { label: 'Core', value: 'Same lift and stairs as below' },
    ],
    planKey: 'structure', plansFragment: 'structure', cut: LEVEL_VIEWS.f4,
    tags: [
      { text: 'Lift', x: 37.4, y: 34.6 }, { text: 'Stairs', x: 46.4, y: 30 }, { text: 'Open to the sky', x: 36, y: 49.5 }, { text: 'Covered structure', x: 65.5, y: 32.5 },
    ],
    outline: '431,282 431,246 543,363 543,285 642,416 642,485', marker: { x: 700, y: 360 },
    text: 'Fourth floor and roof: planned, open to the sky on the road side and covered behind, served by the same lift and stairs. The floors offered for lease are Floors 1 to 3.',
  },
];

/** Ways to lease, shown under the explorer heading (one source: content.config.ts LEASE_OPTIONS). */
export { LEASE_OPTIONS } from './content.config';

export const levelById = (id: LevelId): ExplorerLevel => EXPLORER_LEVELS.find((l) => l.id === id) as ExplorerLevel;
