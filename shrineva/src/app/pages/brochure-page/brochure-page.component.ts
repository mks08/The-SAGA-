import { Component, OnInit } from '@angular/core';
import { BROCHURE, BROCHURE_PAGES, MediaItem, PLANS } from '../../config/media.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SeoService } from '../../core/services/seo.service';
import { openLightbox } from '../../core/ui-events';

/**
 * /brochure: both PDFs, one tap each and no form, with every page of the brochure and every floor plan as a picture. This is the page (and these are the
 * pictures) that a search for "SHRINEVA brochure" or "SHRINEVA floor plan" should find.
 */
@Component({ selector: 'app-brochure-page', templateUrl: './brochure-page.component.html' })
export class BrochurePageComponent implements OnInit {
  readonly file = BROCHURE;
  readonly pages = BROCHURE_PAGES;
  readonly plans: MediaItem[] = [PLANS.ground, PLANS.typical, PLANS.structure, PLANS.deck];
  constructor(private analytics: AnalyticsService, private seo: SeoService) {}
  ngOnInit(): void { this.seo.apply('brochure'); }
  enlarge(items: MediaItem[], index: number): void {
    openLightbox({ items, index, disclaimer: 'Pictures are indicative 3D renders. Areas are approximate.' });
    this.analytics.event('brochure_page_view', { item: items[index].id });
  }
}
