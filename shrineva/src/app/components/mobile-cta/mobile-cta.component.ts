import { AfterViewInit, Component, Inject, NgZone, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { PROPERTY, waLink } from '../../config/property.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PageLangService } from '../../core/services/page-lang.service';
import { HI } from '../../config/hindi.config';
import { openLeadPath } from '../../core/ui-events';

/**
 * Sticky action bar for phones (hidden from the md breakpoint up, where the WhatsApp button and the header buttons are used).
 * Three actions: Call and WhatsApp are plain links, so AnalyticsService counts them as shrineva_phone_click /
 * shrineva_whatsapp_click; Visit opens the three-path enquiry dialog. ChaiX is not in the bar: its round launcher floats above
 * the bar on every screen (components/chaix).
 *
 * On the home page the same three actions are in the first screen. While its "Schedule a visit" button is in view the bar steps aside,
 * so it no longer covers that button or repeats it.
 */
@Component({
  selector: 'app-mobile-cta',
  templateUrl: './mobile-cta.component.html',
  styleUrls: ['./mobile-cta.component.scss'],
})
export class MobileCtaComponent implements AfterViewInit, OnDestroy {
  property = PROPERTY;
  /** The WhatsApp message and labels follow the page language (Hindi on /hi). */
  get hindi(): boolean { return this.lang.hindi; }
  get waHref(): string { return waLink(this.lang.hindi ? HI.waMessage : undefined); }

  /** True while the page's own main button is on screen. */
  aside = false;
  private drawn = false;
  private io?: IntersectionObserver;
  private sub?: Subscription;
  private readonly browser: boolean;

  constructor(private analytics: AnalyticsService, private lang: PageLangService, private router: Router, private zone: NgZone, @Inject(DOCUMENT) private doc: Document, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
    // The home page opens on its own buttons: there the bar starts aside, also in the pre-rendered page, so it never jumps away.
    this.sub = this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => { this.aside = e.urlAfterRedirects.split(/[?#]/)[0] === '/'; if (this.drawn) this.watch(); });
  }

  ngAfterViewInit(): void {
    if (!this.browser || typeof IntersectionObserver === 'undefined') return;
    this.drawn = true;
    this.watch();
  }
  ngOnDestroy(): void { this.io?.disconnect(); this.sub?.unsubscribe(); }

  private watch(): void {
    this.io?.disconnect();
    // after the new page has been drawn
    setTimeout(() => {
      const main = this.doc.getElementById('hero-visit-btn');
      if (!main) { this.zone.run(() => { this.aside = false; }); return; }
      this.zone.runOutsideAngular(() => {
        this.io = new IntersectionObserver(([e]) => { const v = e.intersectionRatio > 0.6; if (v !== this.aside) this.zone.run(() => { this.aside = v; }); }, { threshold: [0, 0.6, 1] });
        this.io.observe(main);
      });
    }, 60);
  }

  bookVisit(): void {
    this.analytics.event('site_visit_click', { source: 'mobile_bar' });
    openLeadPath({ source: 'mobile_bar', path: 'visit' });
  }
}
