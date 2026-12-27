import { Component, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { MARKETING_AREA, PLAN, PROPERTY, waLink } from '../../config/property.config';
import { PROJECT_STATUS } from '../../config/content.config';
import { LANDING_PAGES } from '../../config/landing.config';
import { MediaItem, renderById } from '../../config/media.config';
import { openLeadPath, openLightbox } from '../../core/ui-events';

/**
 * About SHRINEVA: who the building is for, where it is, what it offers and how leasing works, in the same figures as the rest of
 * the site (all read from the config files, so this page cannot disagree with the others). Linked from the footer on every page.
 */
@Component({
  selector: 'app-about-page',
  templateUrl: './about-page.component.html',
})
export class AboutPageComponent implements OnInit {
  property = PROPERTY;
  plan = PLAN;
  area = MARKETING_AREA;
  status = PROJECT_STATUS;
  uses = LANDING_PAGES;
  waHref = waLink();
  picture: MediaItem = renderById('west-side');
  constructor(private seo: SeoService) {}
  ngOnInit(): void { this.seo.apply('about'); }
  enlarge(): void { openLightbox({ items: [this.picture], disclaimer: 'Indicative 3D render. Construction is ongoing and the design is subject to change.' }); }
  openPopup(): void { openLeadPath({ source: 'about_page', path: 'visit' }); }
}
