import { Component, OnInit } from '@angular/core';
import { PROPERTY, waLink } from '../../config/property.config';
import { LANDING_PAGES } from '../../config/landing.config';
import { WIDE } from '../../config/media.config';
import { SeoService } from '../../core/services/seo.service';
import { openLeadPath } from '../../core/ui-events';

/** /about: who leases the building, what it offers and how leasing works, in plain sentences. */
@Component({ selector: 'app-about-page', templateUrl: './about-page.component.html' })
export class AboutPageComponent implements OnInit {
  property = PROPERTY;
  landing = LANDING_PAGES;
  wide = WIDE;
  waHref = waLink();
  constructor(private seo: SeoService) {}
  ngOnInit(): void { this.seo.apply('about'); }
  visit(): void { openLeadPath({ source: 'about', path: 'visit' }); }
}
