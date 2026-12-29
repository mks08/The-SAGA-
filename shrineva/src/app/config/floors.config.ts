/**
 * SHRINEVA: the floors, one entry per level, bottom to top (home page, floor plans page, llms.txt).
 *
 * For each level: the building opened at that level (a picture, the floors above taken away), its floor plan, the area, the height and the facts people
 * ask for. The figures are those of the brochure and the architect's sheets (property.config.ts). Nothing here is a price or a promise about a floor.
 *
 * AVAILABILITY: Floors 1 to 3 are open for lease (owner, 21 Nov 2026). When a floor is taken, change its entry in FLOOR_STATUS; the badge, the llms.txt line
 * and the chat follow. The fourth floor and the terrace are planned and shown as structure.
 *
 * The pictures show no parked cars (owner, 28 Dec 2026).
 */
import { MediaItem, PLANS } from './media.config';
import { MARKETING_AREA, PLAN } from './property.config';
import type { Fact } from './content.config';

export type FloorId = 'ground' | 'first' | 'second' | 'third' | 'fourth' | 'terrace';
export type FloorStatus = 'available' | 'reserved' | 'leased' | 'parking' | 'planned';

/** The only lines to change when a floor is leased. */
export const FLOOR_STATUS: Record<FloorId, FloorStatus> = { ground: 'parking', first: 'available', second: 'available', third: 'available', fourth: 'planned', terrace: 'planned' };
export const STATUS_LABEL: Record<FloorStatus, string> = { available: 'To lease', reserved: 'Reserved', leased: 'Leased', parking: 'Parking and entries', planned: 'Planned, subject to approvals' };

/** A short label on the opened floor (percent of the picture). `minor` labels are left out on phones. */
export interface FloorTag { text: string; x: number; y: number; minor?: boolean; }

export interface Floor {
  id: FloorId;
  /** On the selector: the number and the word under it. */
  short: string;
  tab: string;
  title: string;
  status: FloorStatus;
  statusLabel: string;
  area: string;
  areaNote: string;
  height: string;
  heightNote: string;
  line: string;
  facts: Fact[];
  /** The building opened at this level, and the labels on it. */
  open: MediaItem;
  tags: FloorTag[];
  plan: MediaItem;
  /** One line for assistants and llms.txt. */
  text: string;
}

const W = 1200, H = 1304, DIR = 'assets/images/floors/';
const open = (file: string, title: string, caption: string, alt: string): MediaItem => ({
  id: 'open-' + file, group: 'The building, floor by floor', title, caption, alt, src: `${DIR}shrineva-${file}-opened-1200.webp`, thumb: `${DIR}shrineva-${file}-opened-640.webp`, width: W, height: H,
});
const gross = MARKETING_AREA.gross.replace('about', '≈').replace('About', '≈');
const carpet = MARKETING_AREA.carpet.replace('about', '≈');

/** The same labels on every open floor; the floors lie 11.5 ft apart. */
const floorTags = (dy: number): FloorTag[] => [
  { text: 'Glass front', x: 28.5, y: 71.4 - dy }, { text: 'Lift', x: 36, y: 55.5 - dy }, { text: 'Stairs', x: 46.4, y: 49.4 - dy }, { text: 'Open floor', x: 60.4, y: 58.6 - dy, minor: true },
];
const typical = (id: 'first' | 'second' | 'third', short: string, tab: string, dy: number): Floor => {
  const title = id[0].toUpperCase() + id.slice(1) + ' floor', status = FLOOR_STATUS[id];
  return {
    id, short, tab, title, status, statusLabel: STATUS_LABEL[status],
    area: gross, areaNote: `gross, ${carpet} carpet`, height: '≈ 11′-6″', heightNote: 'floor to floor',
    line: 'One open floor with a glass front on the main road. Take it whole, in part, or together with another floor.',
    facts: [
      { label: 'Outline', value: '40′-6″ × 94′-6″' },
      { label: 'Beside the lift and stairs', value: '23′-4½″ clear' },
      { label: 'Lift', value: `${PLAN.lift.capacity}, serves every level` },
      { label: 'Fire exit', value: 'In the back wall, at its east end' },
      { label: 'Condition', value: 'Open shell, fitted out by the tenant' },
    ],
    open: open(id + '-floor', `${title}, opened`, 'One open floor: glass front on the main road, lift and stairs on the east side.',
      `${title} of the SHRINEVA building in Varanasi with the floors above taken away: open floor of about 3,500 sq ft, glass front, lift and stairs`),
    tags: floorTags(dy), plan: PLANS.typical,
    text: `${title}: commercial, about 3,500 sq ft gross (about 3,100 sq ft carpet), one open floor with a glass front on the main road, about 11.5 ft floor to floor; ${status === 'available' ? 'available to lease' : STATUS_LABEL[status].toLowerCase()}.`,
  };
};

export const FLOORS: Floor[] = [
  {
    id: 'ground', short: 'G', tab: 'Ground', title: 'Ground level', status: FLOOR_STATUS.ground, statusLabel: STATUS_LABEL[FLOOR_STATUS.ground],
    area: '≈ 5,600 sq ft', areaNote: 'complete ground area', height: '≈ 9′-6″', heightNote: 'floor to floor',
    line: 'Covered parking for 12+ cars behind the gate, the walking entrance on the east side, and the lift lobby.',
    facts: [
      { label: 'Plot', value: `${PLAN.plot.frontageSheet} × ${PLAN.plot.depth}` },
      { label: 'Front', value: 'About 50 ft on the 24 m wide main road' },
      { label: 'Parking', value: '12+ cars, covered' },
      { label: 'Entries', value: 'West and east, to the lift lobby' },
      { label: 'Fire exit', value: 'To the open space at the back' },
    ],
    open: open('ground-level', 'Ground level, opened', 'The gate and the walking entrance on the road side, the covered parking floor, the lift lobby and the stairs.',
      'Ground level of the SHRINEVA building in Varanasi with the floors above taken away: gate, walking entrance, open parking floor, lift lobby and stairs'),
    tags: [{ text: 'Car gate', x: 25.3, y: 80.5 }, { text: 'Walking entrance', x: 21, y: 68 }, { text: 'Lift lobby', x: 40.5, y: 60.8, minor: true }, { text: 'Stairs', x: 49.5, y: 53.4 }, { text: 'Covered parking', x: 65, y: 60 }],
    plan: PLANS.ground,
    text: 'Ground level: about 5,600 sq ft complete ground area, covered parking for 12+ cars, with west and east entries to the lift and stair lobby.',
  },
  typical('first', '1', 'First', 0),
  typical('second', '2', 'Second', 6.95),
  typical('third', '3', 'Third', 13.85),
  {
    id: 'fourth', short: '4', tab: 'Fourth', title: 'Fourth floor', status: FLOOR_STATUS.fourth, statusLabel: STATUS_LABEL[FLOOR_STATUS.fourth],
    area: '≈ 1,350 sq ft', areaNote: 'open to the sky, in front', height: '≈ 2,350 sq ft', heightNote: 'covered, behind',
    line: 'Shown as structure. The floors to lease are Floors 1, 2 and 3.',
    facts: [
      { label: 'Road side', value: 'Open to the sky' },
      { label: 'Behind', value: 'Covered, the terrace is above' },
      { label: 'Columns', value: 'Same grid as the floors below' },
      { label: 'Lift and stairs', value: 'Same place as below' },
      { label: 'Fire exit', value: 'In the back wall, at its east end' },
    ],
    open: open('fourth-floor', 'Fourth floor, as structure', 'Planned. Open to the sky on the road side, covered behind.',
      'Fourth floor of the SHRINEVA building as plain structure: open to the sky on the road side, covered part behind, lift and stairs'),
    tags: [{ text: 'Open to the sky', x: 36, y: 49.5 }, { text: 'Lift', x: 37.4, y: 34.6, minor: true }, { text: 'Stairs', x: 46.4, y: 30, minor: true }, { text: 'Covered', x: 65.5, y: 32.5 }],
    plan: PLANS.structure,
    text: 'Fourth floor: planned, shown as structure: about 1,350 sq ft open to the sky on the road side and about 2,350 sq ft covered behind. The floors offered for lease are Floors 1 to 3.',
  },
  {
    id: 'terrace', short: 'T', tab: 'Terrace', title: 'Terrace', status: FLOOR_STATUS.terrace, statusLabel: STATUS_LABEL[FLOOR_STATUS.terrace],
    area: '≈ 2,350 sq ft', areaNote: 'open to the sky', height: 'Stairs', heightNote: 'up from the fourth floor',
    line: 'The upper deck, above the covered part of the fourth floor. Shown as structure.',
    facts: [
      { label: 'Place', value: 'Above the covered part of the fourth floor' },
      { label: 'Way up', value: 'Stairs from the fourth floor' },
    ],
    open: open('terrace', 'The whole building, with the terrace', 'The terrace is at the top, behind the open part of the fourth floor.',
      'The whole SHRINEVA building in Bada Lalpur, Chandmari, Varanasi, from above: ground level, three glass floors, the fourth floor and the terrace'),
    tags: [{ text: 'Terrace', x: 61, y: 18.4 }, { text: 'Fourth floor', x: 36, y: 40.5 }],
    plan: PLANS.deck,
    text: 'Terrace (upper deck): planned, about 2,350 sq ft open to the sky above the covered part of the fourth floor, reached by stairs from the fourth floor.',
  },
];
export const floorById = (id: string): Floor | undefined => FLOORS.find((f) => f.id === id);
