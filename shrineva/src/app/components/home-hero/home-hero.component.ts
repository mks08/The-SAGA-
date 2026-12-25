import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MARKETING_AREA, PLAN } from '../../config/property.config';
import { HERO_DEFAULT, HERO_INTENTS, HeroIntent } from '../../config/landing.config';
import { HERO, HERO_H, HERO_W, PLANS_PDF } from '../../config/media.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { openLeadPath } from '../../core/ui-events';

/**
 * Home hero: what it is, where it is and the four numbers a tenant checks first, beside one picture of the building.
 * Two actions only: book a visit, or take the floor plan.
 */
@Component({ selector: 'app-home-hero', templateUrl: './home-hero.component.html', styleUrls: ['./home-hero.component.scss'] })
export class HomeHeroComponent implements OnDestroy {
  image = HERO;
  w = HERO_W;
  h = HERO_H;
  plansPdf = PLANS_PDF.href;
  facts = [
    { label: 'Each floor, gross', value: `${MARKETING_AREA.grossNum.toLocaleString('en-IN')} sq ft` },
    { label: 'Road in front', value: `${PLAN.plot.roadWidthM} m wide` },
    { label: 'Covered parking', value: '12+ cars' },
    { label: 'Lift', value: PLAN.lift.capacity },
  ];

  /**
   * Google Ads message match: /?intent=healthcare | office | retail | floor swaps the headline and sub-headline to what the
   * searcher asked for. The canonical URL stays "/" (SeoService builds it from the route path only) and unknown values show
   * the default hero. The static HTML always carries the default hero.
   */
  hero: HeroIntent = HERO_DEFAULT;
  private sub: Subscription;

  constructor(private analytics: AnalyticsService, route: ActivatedRoute) {
    this.sub = route.queryParamMap.subscribe((q) => {
      const key = (q.get('intent') || '').trim().toLowerCase();
      this.hero = HERO_INTENTS[key] ?? HERO_DEFAULT;
    });
  }

  openPopup() {
    this.analytics.event('site_visit_click', { source: 'hero' });
    openLeadPath({ source: 'hero', path: 'visit' });
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
