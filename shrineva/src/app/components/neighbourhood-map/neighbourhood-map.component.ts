import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PROPERTY, mapLinks } from '../../config/property.config';
import { NEARBY_DISTANCES } from '../../config/location.config';
import { AnalyticsService } from '../../core/services/analytics.service';

/** One marker on the drawing. Positions are percentages of the drawing (north is up); distances come from the owner's location sheet. */
interface Pin {
  id: string;
  /** Number on the marker; the plot itself has none (it is the brass star). */
  n: number | null;
  name: string;
  /** Short label printed beside the marker on wide screens. */
  label: string;
  x: number;
  y: number;
  value: string;
  note: string;
  upcoming?: boolean;
}

/** Where each place sits on the drawing, relative to the plot: Apollo north-east across the road, NIFT north-west, the Trade Centre west along the road. */
const SPOT: Record<string, { n: number; x: number; y: number; label: string }> = {
  apollo: { n: 1, x: 75.5, y: 37, label: 'Apollo Hospital (upcoming)' },
  nift: { n: 2, x: 54, y: 37, label: 'NIFT Varanasi' },
  trade: { n: 3, x: 10, y: 37, label: 'Trade Centre' },
  vardhan: { n: 4, x: 12.5, y: 71, label: 'Vardhan Hospital' },
};

/** The Ring Road and the farther places are listed with their distances rather than drawn, because the drawing covers about 700 m. */
const FURTHER = ['Varanasi Ring Road (NH 135B)', 'Sarnath', 'Varanasi Junction (Cantt) railway station', 'Kashi Vishwanath Temple', 'Lal Bahadur Shastri International Airport', 'Ganjari International Cricket Stadium'];
const FURTHER_SHORT: Record<string, string> = {
  'Varanasi Ring Road (NH 135B)': 'Ring Road (NH 135B)',
  'Varanasi Junction (Cantt) railway station': 'Cantt railway station',
  'Lal Bahadur Shastri International Airport': 'Airport',
  'Ganjari International Cricket Stadium': 'Ganjari Cricket Stadium',
};

/**
 * "What is around the plot": a drawn map (roads, the plot, Apollo, NIFT, the Trade Centre, Vardhan Hospital) with tappable markers,
 * the list of distances beside it, and the farther places underneath. The live satellite map is one tap away and is only requested
 * then, so the page carries no third-party map until someone asks for it.
 * The drawing is a schematic: positions follow the owner's location sheet and the distances are approximate; it is not to scale.
 */
@Component({
  selector: 'app-neighbourhood-map',
  templateUrl: './neighbourhood-map.component.html',
  styleUrls: ['./neighbourhood-map.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NeighbourhoodMapComponent {
  readonly property = PROPERTY;
  readonly links = mapLinks();
  readonly satellite: SafeResourceUrl;

  readonly home: Pin = {
    id: 'shrineva', n: null, name: 'SHRINEVA, Plot D-15', label: 'SHRINEVA', x: 64, y: 63, value: 'You are here',
    note: 'Lalpur Housing Scheme, Bada Lalpur. About 50 ft of frontage on a 24 m wide north-facing road.',
  };

  readonly pins: Pin[] = NEARBY_DISTANCES.filter((r) => SPOT[r.id]).map((r) => ({
    id: r.id, n: SPOT[r.id].n, name: r.name, label: SPOT[r.id].label, x: SPOT[r.id].x, y: SPOT[r.id].y,
    value: r.value, note: r.note || '', upcoming: r.id === 'apollo',
  })).sort((a, b) => (a.n as number) - (b.n as number));

  readonly further = FURTHER.map((n) => PROPERTY.locationAnchors.find((a) => a.name === n)).filter((a) => !!a).map((a) => ({
    name: FURTHER_SHORT[a!.name] || a!.name, value: a!.distanceDisplay, note: a!.driveMinutes ? `about ${a!.driveMinutes} min` : 'by road',
  }));

  /** The plots of the housing scheme, drawn as texture south of the road. */
  readonly lots = Array.from({ length: 14 }, (_, i) => 232 + i * 56).filter((x) => x < 590 || x > 680);

  sel: Pin = this.home;
  view: 'map' | 'satellite' = 'map';

  constructor(sanitizer: DomSanitizer, private analytics: AnalyticsService) {
    this.satellite = sanitizer.bypassSecurityTrustResourceUrl(this.links.embed);
  }

  pick(p: Pin): void {
    if (p === this.sel) return;
    this.sel = p;
    this.analytics.event('neighbourhood_pin', { place: p.id });
  }

  setView(v: 'map' | 'satellite'): void {
    if (v === this.view) return;
    this.view = v;
    this.analytics.event('map_mode', { mode: v === 'satellite' ? 'sat' : 'illustrated' });
  }

  track(name: string): void { this.analytics.event(name, { source: 'walkthrough_map' }); }
  trackBy(_: number, p: Pin): string { return p.id; }
}
