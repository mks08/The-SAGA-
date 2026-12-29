import { AfterViewInit, Component, ElementRef, Inject, Input, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { FLOORS, Floor, FloorId } from '../../config/floors.config';
import { BROCHURE, MediaItem } from '../../config/media.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { OPEN_FLOOR_EVENT, openLeadPath, openLightbox } from '../../core/ui-events';
import { flowTop } from '../../shared/util/flow';
import { PlanStageComponent } from '../plan-stage/plan-stage.component';

/** Fragments that older links, the chat and search results use. */
const OLD: Record<string, FloorId> = { typical: 'first', structure: 'fourth', 'floor-1': 'first', 'floor-2': 'second', 'floor-3': 'third', g: 'ground', roof: 'terrace' };

/**
 * The floors (home page and /floor-plans): choose Ground, 1, 2, 3, Fourth or Terrace; the building opens at that floor, the figures and the plan stand beside
 * it (on phones under it). On the home page the section is held for a moment while the building comes apart and the first floor goes to its place
 * (src/scripts/flow.js); everything here works as soon as it has arrived.
 *
 * Pictures and drawings only (no 3D model to load), so a floor changes at once on any phone. The picture of the next floor is fetched when the pointer
 * comes near its key or when the page is idle, and the old one stays until the new one is there: nothing blinks.
 */
@Component({
  selector: 'app-floors',
  templateUrl: './floors.component.html',
  styleUrls: ['./floors.component.scss'],
})
export class FloorsComponent implements AfterViewInit, OnDestroy {
  /** 'plans' = on the floor plans page: the page header is the heading. */
  @Input() page: 'home' | 'plans' = 'home';
  @ViewChild(PlanStageComponent) private stage?: PlanStageComponent;

  readonly floors = FLOORS;
  readonly brochure = BROCHURE;
  /** The parts of the building in the scroll flow, from the ground up. */
  readonly parts = [
    { n: 'G', name: 'Ground level', note: 'covered parking, 12+ cars' },
    ...FLOORS.slice(1, 4).map((f) => ({ n: f.short, name: f.title, note: `${f.area}, ${f.statusLabel.toLowerCase()}` })),
    { n: '4', name: 'Fourth floor and roof', note: '' },
  ];
  /** The first floor to lease opens by itself. */
  now: Floor = FLOORS[1];
  /** The opened floor on screen: follows `now` as soon as its picture has arrived. */
  shown: Floor = FLOORS[1];
  zoom = 1;
  /** Pictures that are in the page. */
  wanted: Partial<Record<FloorId, boolean>> = { first: true };
  private ready: Partial<Record<FloorId, boolean>> = {};

  private readonly browser: boolean;
  private readonly sub: Subscription;
  private seen?: IntersectionObserver;

  constructor(private analytics: AnalyticsService, private host: ElementRef<HTMLElement>, route: ActivatedRoute, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
    this.sub = route.fragment.subscribe((f) => this.openNamed(f));
    if (this.browser) window.addEventListener(OPEN_FLOOR_EVENT, this.onOpen);
  }

  /** #third, #plan-third, #typical …: from a link, the chat (openFloor in core/ui-events.ts) or the address. */
  private readonly onOpen = (e: Event): void => this.openNamed((e as CustomEvent<string>).detail);
  private openNamed(f: string | null): void {
    const id = (f || '').replace(/^plan-/, '');
    const floor = id ? FLOORS.find((x) => x.id === (OLD[id] ?? id)) : undefined;
    if (!floor) return;
    this.choose(floor);
    const plan = !!f && f.startsWith('plan-');
    if (this.browser) setTimeout(() => this.toTop(plan), 60);
  }

  ngAfterViewInit(): void {
    if (!this.browser || typeof IntersectionObserver === 'undefined') return;
    // Once the section is near, fetch the other floors quietly, one after the other.
    this.seen = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      this.seen?.disconnect();
      FLOORS.forEach((f, i) => setTimeout(() => this.fetch(f), 500 + i * 250));
    }, { rootMargin: '200px 0px' });
    this.seen.observe(this.host.nativeElement);
  }
  ngOnDestroy(): void { this.sub.unsubscribe(); this.seen?.disconnect(); if (this.browser) window.removeEventListener(OPEN_FLOOR_EVENT, this.onOpen); }

  byId(_: number, f: Floor): string { return f.id; }
  fetch(f: Floor): void { this.wanted[f.id] = true; }
  here(f: Floor): void { this.ready[f.id] = true; if (f === this.now) this.shown = f; }

  private choose(f: Floor): void {
    this.now = f; this.zoom = 1; this.wanted[f.id] = true;
    if (this.ready[f.id] || !this.browser) this.shown = f;
  }
  pick(f: Floor): void {
    if (f === this.now) return;
    this.choose(f);
    this.analytics.event('floor_choose', { floor: f.id, page: this.page });
  }

  /** Arrow keys, Home and End move along the selector (WAI-ARIA tabs). */
  keys(e: KeyboardEvent): void {
    const i = FLOORS.indexOf(this.now), n = FLOORS.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    this.pick(FLOORS[to]);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('#floor-tab-' + FLOORS[to].id)?.focus());
  }

  zoomBy(k: number): void { this.stage?.zoomBy(k); }
  enlarge(m: MediaItem): void {
    const items = FLOORS.map((f) => (m.id.startsWith('open-') ? f.open : f.plan)).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i);
    openLightbox({ items, index: Math.max(0, items.findIndex((x) => x.id === m.id)), disclaimer: 'Indicative, subject to change. Areas are approximate.' });
    this.analytics.event('floor_enlarge', { item: m.id });
  }
  visit(): void { openLeadPath({ source: 'floors', path: 'visit', context: this.now.title }); }

  /** To the selector, or (phones, "#plan-third") to the plan under it. */
  private toTop(plan = false): void {
    const el = this.host.nativeElement.querySelector<HTMLElement>(plan && window.innerWidth < 768 ? '#floor-plan' : this.page === 'home' ? '.fl-in' : '#plan-levels');
    if (!el) return;
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
    window.scrollTo({ top: flowTop(el) ?? Math.max(0, el.getBoundingClientRect().top + window.scrollY - nav - 12) });
  }
}
