import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MARKETING_AREA, PLAN, PROPERTY } from '../../config/property.config';
import { LEVEL_INFO, LevelInfo } from '../../config/content.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { MediaItem, PLAN_LEVELS } from '../../config/media.config';
import { downloadBrochure, openLeadPath } from '../../core/ui-events';
import { PlanStageComponent } from '../plan-stage/plan-stage.component';

/** A row of the area schedule (level, area, height). Figures are the marketing figures used everywhere else on the site. */
interface ScheduleRow { level: string; area: string; basis: string; height: string; }

/**
 * The plan set, the way a client reads it: choose a level, the 2D plan opens first (the building opened at that level is the second
 * view), the sheet has a title block, north arrow, legend and an area schedule, and the drawing can be enlarged and moved.
 * Deep links: /floor-plans#ground, #typical and #structure choose the level and scroll to the drawing.
 *
 * December 2026: the zoom buttons used to change the number beside them but not the drawing (the base style "max-width: 100%" on
 * pictures capped its width), so the plan looked frozen. The drawing now has its own viewer (components/plan-stage).
 */
@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
})
export class PlansComponent implements AfterViewInit, OnDestroy {
  @ViewChild(PlanStageComponent) stage?: PlanStageComponent;

  property = PROPERTY;
  plan = PLAN;
  levels = PLAN_LEVELS;
  readonly info: Record<string, LevelInfo> = LEVEL_INFO;

  levelIdx = 1; // the typical floor is what most visitors lease: start there
  viewIdx = 0;  // 2D first
  /** How far the drawing is enlarged (1 = the whole sheet). */
  zoom = 1;
  lightboxIndex: number | null = null;
  /** Every plan image, for the full-screen viewer. */
  gallery: MediaItem[] = PLAN_LEVELS.flatMap((l) => l.views.map((v) => v.item));

  /** Sheet number and title for the title block. */
  readonly sheets: Record<string, { no: string; title: string }> = {
    ground: { no: 'SH-01', title: 'Ground level plan' },
    typical: { no: 'SH-02', title: 'Floors 1 to 3 plan (typical)' },
    structure: { no: 'SH-03', title: 'Fourth floor, planned structure' },
  };

  readonly notes: Record<string, string> = {
    ground: 'Covered parking and the two entries to the lift lobby.',
    typical: 'Floors 1, 2 and 3 share this plan.',
    structure: 'Planned. The floors on offer are Floors 1 to 3.',
  };

  readonly schedule: ScheduleRow[] = [
    { level: 'Floors 1, 2, 3 (each)', area: `${MARKETING_AREA.gross.replace('about', 'About')} gross · ${MARKETING_AREA.carpet.replace('about', 'About')} carpet`, basis: 'Open floor plate', height: 'About 11.5 ft' },
    { level: 'Ground level', area: 'About 3,000 sq ft (279 sq m)', basis: 'Covered, parking and entries', height: 'About 9.5 ft' },
    { level: 'Plot', area: `${PLAN.plot.areaSqM} sq m (about 5,650 sq ft)`, basis: `${PLAN.plot.frontageSheet} × ${PLAN.plot.depth}`, height: 'North-facing' },
  ];

  private sub: Subscription;
  private warmed = false;
  private readonly browser: boolean;

  constructor(private analytics: AnalyticsService, private host: ElementRef<HTMLElement>, route: ActivatedRoute, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
    this.sub = route.fragment.subscribe((f) => {
      const i = this.levels.findIndex((l) => l.id === f);
      if (i < 0) return;
      this.levelIdx = i; this.viewIdx = 0; this.zoom = 1;
      this.wantsScroll = true;
      this.scrollToPlan();
    });
  }

  /** A deep link such as /floor-plans#ground: bring the drawing under the header (it used to stay below the fold on phones). */
  private wantsScroll = false;
  private viewReady = false;
  private scrollToPlan(): void {
    if (!this.browser || !this.viewReady || !this.wantsScroll) return;
    this.wantsScroll = false;
    setTimeout(() => {
      const el = this.host.nativeElement.querySelector<HTMLElement>('#plan-levels');
      if (!el) return;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
      const px = nav < 20 ? nav * 16 : nav; // the variable is in rem
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - px - 12) });
    }, 60);
  }

  ngAfterViewInit(): void {
    // Once the browser is idle, fetch every other view (3D and the other level) so the toggle swaps instantly.
    if (!this.browser) return;
    this.viewReady = true;
    this.scrollToPlan();
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => this.warm(), { timeout: 3000 }); else setTimeout(() => this.warm(), 1500);
  }

  /** Loads the plan images that are not on screen yet into the browser cache. */
  warm(): void {
    if (!this.browser || this.warmed) return;
    this.warmed = true;
    for (const l of this.levels) for (const v of l.views) { const i = new Image(); i.decoding = 'async'; i.src = v.id === '3d' ? v.item.thumb : v.item.src; }
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

  get level() { return this.levels[this.levelIdx]; }
  get view() { return this.level.views[this.viewIdx]; }
  get is2d(): boolean { return this.view.id === '2d'; }
  get now(): LevelInfo { return this.info[this.level.id]; }
  get sheet() { return this.sheets[this.level.id]; }

  selectLevel(i: number) { this.levelIdx = i; this.zoom = 1; this.analytics.event('plan_level', { level: this.level.id }); }
  selectView(j: number) { this.viewIdx = j; this.zoom = 1; this.analytics.event('plan_view', { view: this.view.id }); }

  zoomBy(dir: 1 | -1) { this.stage?.zoomBy(dir > 0 ? 1.6 : 1 / 1.6); this.analytics.event('plan_zoom', { dir }); }
  fit() { this.stage?.reset(); }

  open() { this.lightboxIndex = Math.max(0, this.gallery.findIndex((g) => g.id === this.view.item.id)); this.analytics.event('plan_open'); }
  openPopup() { openLeadPath({ source: 'floor_plans', path: 'visit', context: this.level.tab }); }
  getPdf() { this.analytics.event('plan_pdf_click'); downloadBrochure('floor_plans'); }
}
