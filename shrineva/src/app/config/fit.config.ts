/**
 * "See your business on the floor" (home page and the business pages): one upper floor laid out as an example for each kind of business.
 * The counts come from the layouts themselves (explorer3d/fitouts.ts), which also draw the pictures and the live 3D. The furniture shows
 * scale; it is not a design on offer. If a layout in fitouts.ts changes, the pictures must be rendered again.
 */
import type { FitId } from '../explorer3d/fitouts';

export interface FitUse {
  id: FitId;
  tab: string;
  title: string;
  /** One sentence: what this example holds. */
  line: string;
  points: string[];
  /** Business option on the enquiry form (LEAD_CATEGORIES). */
  category: string;
  /** The page about this kind of business. */
  page?: string;
  cutAlt: string;
  insideAlt: string;
}

const F = 'assets/images/fit/';
export const fitImg = (id: FitId, view: 'cut' | 'eye') => ({ src: `${F}${id}-${view}.webp`, sm: `${F}${id}-${view}-sm.webp` });
export const FIT_SIZE = { cut: { w: 1337, h: 940, smW: 800 }, eye: { w: 1440, h: 900, smW: 800 } };

export const FIT_USES: FitUse[] = [
  {
    id: 'bank', tab: 'Bank', title: 'A bank branch', category: 'Bank / NBFC', page: '/office-bank-coaching-space',
    line: 'Four counters, a waiting area and two cabins fit in the front third of one floor.',
    points: ['4 counters and 12 waiting seats', '2 cabins and a records room', 'The rest of the floor stays free to lease or grow into'],
    cutAlt: 'One SHRINEVA floor from above, laid out as a bank: counters, waiting seats and two cabins behind the glass front, the rear left empty',
    insideAlt: 'Inside the example bank branch: counters on the left, waiting seats, and the full-width glass front',
  },
  {
    id: 'lab', tab: 'Clinic or lab', title: 'A diagnostic centre', category: 'Healthcare / Diagnostic', page: '/healthcare-diagnostic-space',
    line: 'Two consulting rooms, sample collection, a lab and two imaging rooms on one floor.',
    points: ['16 waiting seats and a reception', '4 sample collection booths', '2 consulting rooms, a lab and 2 imaging rooms'],
    cutAlt: 'One SHRINEVA floor from above, laid out as a diagnostic centre with waiting area, consulting rooms, collection booths, lab and imaging rooms',
    insideAlt: 'Inside the example diagnostic centre: reception, waiting seats and consulting rooms by the glass front',
  },
  {
    id: 'coach', tab: 'Coaching', title: 'A coaching centre', category: 'Coaching / Education', page: '/office-bank-coaching-space',
    line: 'Four classrooms with 138 seats, a reception and a staff table on one floor.',
    points: ['138 student seats in 4 classrooms', 'Reception and waiting in the middle, by the lift', 'Two classrooms along the glass front'],
    cutAlt: 'One SHRINEVA floor from above, laid out as a coaching centre with four classrooms and a central reception',
    insideAlt: 'Inside an example classroom with rows of desks facing the board and daylight from the glass front',
  },
  {
    id: 'office', tab: 'Office', title: 'An office', category: 'Office / IT / Corporate', page: '/office-bank-coaching-space',
    line: 'Twenty-eight desks, two meeting rooms, two cabins and a lounge on one floor.',
    points: ['28 desks by the glass and at the rear', '2 meeting rooms and 2 cabins', 'Reception and lounge beside the lift'],
    cutAlt: 'One SHRINEVA floor from above, laid out as an office with open desks, meeting rooms, cabins and a lounge',
    insideAlt: 'Inside the example office: rows of desks and a meeting room by the full-width glass front',
  },
  {
    id: 'showroom', tab: 'Showroom', title: 'A showroom', category: 'Retail / Showroom', page: '/retail-showroom-cafe-space',
    line: 'Display along 40 feet of glass, open rails, a cash counter and trial rooms on one floor.',
    points: ['Window display facing the 24 m road', 'Open floor for rails and tables', 'Cash counter, lounge and 4 trial rooms'],
    cutAlt: 'One SHRINEVA floor from above, laid out as a clothing showroom with a window display, rails, tables and trial rooms',
    insideAlt: 'Inside the example showroom: rails and display tables lit by the glass front',
  },
  {
    id: 'cafe', tab: 'Café', title: 'A café', category: 'Restaurant / Café', page: '/retail-showroom-cafe-space',
    line: 'Eighty-one seats, a service counter and a kitchen on one floor.',
    points: ['81 seats, most of them near the glass', 'Counter and display in the middle', 'Kitchen at the rear, with the fire exit clear'],
    cutAlt: 'One SHRINEVA floor from above, laid out as a café with tables, long benches, a counter and a kitchen',
    insideAlt: 'Inside the example café: tables, warm timber and the full-width glass front',
  },
  {
    id: 'shell', tab: 'Empty floor', title: 'What you receive', category: '', 
    line: 'An open shell of about 3,500 sq ft gross, with the lift, stairs and fire exit in place.',
    points: ['About 3,100 sq ft carpet, about 11′-6″ floor to floor', '40′-6″ glass front, facing north', 'You decide the layout and do the fit-out'],
    cutAlt: 'One empty SHRINEVA floor from above, showing the open plate, the columns, the lift and stair core and the glass front',
    insideAlt: 'Inside the empty floor: open space, columns and the full-width glass front',
  },
];
