import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, NgZone, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { jumpTo } from '../../shared/util/jump';

interface RailItem { id: string; label: string; }

/**
 * A slim dot rail on the right edge of the home page: shows where you are and jumps to a section.
 * Built from the `data-rail` attributes in the page, so a new section only needs that attribute. Desktop only.
 * Only the dots take clicks (the container and the hidden hover labels are pointer-events-none), so the rail never sits on top of
 * page controls on 1280-1366 px laptop screens.
 */
@Component({
  selector: 'app-section-rail',
  template: `
    <nav *ngIf="items.length > 1 && visible" class="pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:block" aria-label="Page sections">
      <ul class="flex flex-col items-end gap-1">
        <li *ngFor="let it of items">
          <a [href]="here + '#' + it.id" (click)="jump($event, it.id)" class="group flex min-h-[28px] items-center gap-3" [attr.aria-current]="active === it.id ? 'true' : null">
            <span class="rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">{{ it.label }}</span>
            <span class="pointer-events-auto flex h-7 w-6 items-center justify-center">
              <span class="block rounded-full border border-brass/70 transition-all duration-300"
                    [ngClass]="active === it.id ? 'h-6 w-2 bg-brass' : 'size-2 bg-ink/30 group-hover:bg-brass/70'"></span>
            </span>
          </a>
        </li>
      </ul>
    </nav>`,
})
export class SectionRailComponent implements AfterViewInit, OnDestroy {
  items: RailItem[] = [];
  active = '';
  visible = true;
  readonly jump = jumpTo;
  private io?: IntersectionObserver;
  private sub: Subscription;

  private readonly browser: boolean;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone, private cdr: ChangeDetectorRef, private router: Router, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
    this.sub = router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => { if (this.browser) setTimeout(() => this.scan()); });
  }

  /** Path of the open page: the dots must not lead to the home page. */
  get here(): string { return this.router.url.split(/[?#]/)[0]; }

  ngAfterViewInit(): void { if (this.browser) setTimeout(() => this.scan()); }

  ngOnDestroy(): void { this.io?.disconnect(); this.sub.unsubscribe(); }

  private scan(): void {
    this.io?.disconnect();
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-rail][id]'));
    this.items = nodes.map((n) => ({ id: n.id, label: n.dataset['rail'] ?? n.id }));
    this.active = this.items[0]?.id ?? '';
    this.cdr.markForCheck();
    if (typeof IntersectionObserver === 'undefined' || nodes.length < 2) return;
    this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver((entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const id = hit ? hit.target.id || (hit.target as HTMLElement).dataset['railFor'] || '' : '';
        if (id && id !== this.active) this.zone.run(() => { this.active = id; this.cdr.markForCheck(); });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.01, 0.5] });
      // a section held by the scroll flow is watched through its visible part ([data-rail-for]), not through its jump mark
      nodes.forEach((n) => this.io?.observe(document.querySelector<HTMLElement>(`[data-rail-for="${n.id}"]`) ?? n));
    });
  }
}
