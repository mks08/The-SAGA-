import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { PROPERTY, mapLinks, waLink } from '../../config/property.config';
import { HERO_DEFAULT, HERO_INTENTS, HeroIntent } from '../../config/landing.config';
import { BROCHURE, HERO } from '../../config/media.config';
import { KEY_FACTS } from '../../config/content.config';
import { AnalyticsService } from '../../core/services/analytics.service';
import { openLeadPath } from '../../core/ui-events';
import { HERO_LIGHTS } from './hero-lights';

/**
 * Home hero: the answer to "what, where, how big, what next" on the first screen, dark like the cover of the brochure.
 * The building in the evening (preloaded, so it paints first), the headline, visit, brochure and location, the contact line and the six facts a
 * tenant checks first. On every load the lights of the building go on floor by floor: see "The opening" in the README, index.html and hero-lights.ts.
 */
@Component({
  selector: 'app-home-hero',
  templateUrl: './home-hero.component.html',
  styleUrls: ['./home-hero.component.scss'],
})
export class HomeHeroComponent implements OnDestroy {
  readonly property = PROPERTY;
  readonly image = HERO;
  readonly lights = HERO_LIGHTS;
  readonly facts = KEY_FACTS;
  readonly brochure = BROCHURE;
  readonly waHref = waLink();
  readonly mapHref = mapLinks().open;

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

  track(what: string) { this.analytics.event(what === 'location' ? 'map_open_click' : what, { source: 'hero' }); }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
