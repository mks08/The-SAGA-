import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, Location, ViewportScroller } from '@angular/common';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

/**
 * Remembers scroll positions per route so Back returns the visitor
 * to the same place they left — not the top of the previous page.
 */
@Injectable({ providedIn: 'root' })
export class NavigationMemoryService {
  private positions = new Map<string, number>();
  /**
   * The first navigation is the page the visitor has opened. It is already on the screen (every page is pre-rendered) and the visitor
   * may have scrolled while the app was still loading, so it must never move the page. Before December 2026 it did: the page jumped back
   * to the top about a second after the first scroll. (The router itself still handles an address with a #part.)
   */
  private first = true;

  constructor(
    private router: Router,
    private location: Location,
    private viewport: ViewportScroller,
    private zone: NgZone,
    @Inject(PLATFORM_ID) platformId: object,
  ) {
    if (!isPlatformBrowser(platformId)) return; // scroll memory is a browser-only feature
    this.zone.runOutsideAngular(() => this.samePageLinks());
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.positions.set(this.normalize(this.router.url), this.currentY());
        return;
      }

      if (event instanceof NavigationEnd) {
        if (this.first) { this.first = false; return; }
        const nav = this.router.getCurrentNavigation();
        const url = this.normalize(event.urlAfterRedirects);
        const fragment = event.urlAfterRedirects.split('#')[1];

        if (nav?.trigger === 'popstate') {
          this.restore(this.positions.get(url) ?? 0);
          return;
        }

        if (fragment) {
          setTimeout(() => this.viewport.scrollToAnchor(fragment), 0);
          return;
        }

        this.restore(0);
      }
    });
  }

  /** A link to the page that is already open (the logo on the home page, the current entry of the menu) leads to its top: the router itself does nothing then. */
  private samePageLinks(): void {
    document.addEventListener('click', (e) => {
      const a = (e.target as Element | null)?.closest?.('header a[href], footer a[href]') as HTMLAnchorElement | null;
      if (!a || !e.defaultPrevented || a.origin !== location.origin || a.pathname !== location.pathname || a.hash || a.search) return;
      const calm = window.scrollY > 4000 || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, left: 0, behavior: calm ? 'auto' : 'smooth' });
    });
  }

  goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state?.navigationId && state.navigationId > 1) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl('/');
  }

  private currentY(): number {
    return window.scrollY || window.pageYOffset || 0;
  }

  private restore(y: number): void {
    setTimeout(() => window.scrollTo({ top: y, left: 0, behavior: 'auto' }), 0);
  }

  private normalize(url: string): string {
    const path = url.split('?')[0].split('#')[0];
    return path || '/';
  }
}
