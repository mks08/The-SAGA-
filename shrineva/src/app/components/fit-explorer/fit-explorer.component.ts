import { ChangeDetectorRef, Component, ElementRef, Inject, Input, NgZone, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FIT_SIZE, FIT_USES, fitImg } from '../../config/fit.config';
import { PLANS_PDF } from '../../config/media.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { openLeadPath } from '../../core/ui-events';
import type { Explorer3D } from '../../explorer3d/explorer3d';

type View = 'cut' | 'eye' | '3d';

/**
 * "See your business on the floor": one upper floor laid out for the kind of business the visitor chooses.
 * Three ways to look: a rendered picture from above, a rendered picture from inside, and the same floor live in 3D. The pictures come
 * first because they are quick and look best; the 3D library is a separate download that starts only when it is asked for.
 */
@Component({ selector: 'app-fit-explorer', templateUrl: './fit-explorer.component.html', styleUrls: ['./fit-explorer.component.scss'] })
export class FitExplorerComponent implements OnInit, OnDestroy {
  /** Which business opens first. */
  @Input() start = 'bank';
  /** Off on the business pages, which are the pages these links lead to. */
  @Input() links = true;
  readonly uses = FIT_USES;
  readonly plansPdf = PLANS_PDF.href;
  sel = 0;
  view: View = 'cut';
  can3d = true;
  ready3d = false;
  hint = false;

  private engine?: Explorer3D;
  private mod?: Promise<typeof import('../../explorer3d/explorer3d')>;
  private seen?: IntersectionObserver;
  private hintTimer?: ReturnType<typeof setTimeout>;
  private readonly browser: boolean;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone, private cdr: ChangeDetectorRef, private analytics: AnalyticsService, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void { this.sel = Math.max(0, this.uses.findIndex((u) => u.id === this.start)); }

  get use() { return this.uses[this.sel]; }
  get moreLabel(): string { return this.use.id === 'lab' ? 'clinics and labs' : this.use.id === 'showroom' ? 'cafés and showrooms' : 'offices, banks and coaching'; }
  get picture() {
    const v = this.view === 'eye' ? 'eye' : 'cut';
    const s = FIT_SIZE[v];
    return { ...fitImg(this.use.id, v), w: s.w, h: s.h, alt: v === 'eye' ? this.use.insideAlt : this.use.cutAlt };
  }
  trackSrc(_: number, p: { src: string }): string { return p.src; }

  pick(i: number): void {
    if (i === this.sel) return;
    this.sel = i;
    this.engine?.setFit(this.use.id);
    this.analytics.event('fit_select', { use: this.use.id, view: this.view });
  }

  key(e: KeyboardEvent): void {
    const n = this.uses.length;
    const t = e.key === 'ArrowRight' ? (this.sel + 1) % n : e.key === 'ArrowLeft' ? (this.sel + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (t < 0) return;
    e.preventDefault();
    this.pick(t);
    const b = this.host.nativeElement.querySelector<HTMLElement>(`#fx-tab-${this.uses[t].id}`);
    b?.focus();
    b?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  look(v: View): void {
    if (v === this.view) return;
    this.view = v;
    this.analytics.event('fit_view', { use: this.use.id, view: v });
    if (v === '3d') void this.open3d();
    else this.engine?.setActive(false);
  }

  zoom(f: number): void { this.engine?.zoom(f); this.hint = false; }
  warm(): void { void this.load().catch(() => undefined); }
  ask(): void {
    this.analytics.event('fit_ask', { use: this.use.id });
    openLeadPath({ source: 'fit', path: 'query', context: this.use.id === 'shell' ? '' : this.use.title.replace(/^An? /, ''), category: this.use.category });
  }

  private load() {
    if (!this.mod) { this.mod = import('../../explorer3d/explorer3d'); this.mod.catch(() => { this.mod = undefined; }); }
    return this.mod;
  }

  private async open3d(): Promise<void> {
    if (!this.browser) return;
    if (this.engine) { this.engine.setActive(true); return; }
    try {
      const m = await this.load();
      if (this.view !== '3d') return;
      const box = this.host.nativeElement.querySelector<HTMLElement>('.fx-live');
      if (!box) return;
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.zone.runOutsideAngular(() => {
        this.engine = new m.Explorer3D({
          host: box, level: 'f1', fit: this.use.id, reduceMotion,
          onFirstFrame: () => this.zone.run(() => {
            this.ready3d = true;
            this.hint = true;
            this.hintTimer = setTimeout(() => { this.hint = false; }, 5000);
          }),
          onView: (v) => this.zone.run(() => { if (v === null) this.hint = false; }),
          onLost: () => this.zone.run(() => this.lost()),
        });
        this.seen = new IntersectionObserver((e) => this.engine?.setActive(this.view === '3d' && e.some((x) => x.isIntersecting)));
        this.seen.observe(box);
      });
    } catch { this.lost(); }
  }

  /** 3D cannot run on this device: the picture does the job and the button goes away. */
  private lost(): void {
    this.can3d = this.ready3d = false;
    this.view = 'cut';
    this.engine?.dispose();
    this.engine = undefined;
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.seen?.disconnect();
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.engine?.dispose();
  }
}
