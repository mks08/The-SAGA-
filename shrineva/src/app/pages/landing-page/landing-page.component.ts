import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { PROPERTY, waLink } from '../../config/property.config';
import { MediaItem } from '../../config/media.config';
import { FIT_SIZE, FIT_USES, fitImg } from '../../config/fit.config';
import { Faq, faqForPath } from '../../config/faq.config';
import { LANDING_PAGES, LandingPage } from '../../config/landing.config';
import { openLightbox } from '../../core/ui-events';

/**
 * One template for the three intent landing pages (healthcare / office / retail). All copy lives in landing.config.ts so the
 * page, the FAQPage markup and the static HTML written by scripts/build-seo.js can never disagree.
 */
@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
})
export class LandingPageComponent implements OnInit {
  page!: LandingPage;
  faqs: Faq[] = [];
  others: LandingPage[] = [];
  property = PROPERTY;
  waHref = waLink();
  render!: MediaItem;
  fitStart = 'bank';

  facts: { label: string; value: string }[] = [
    { label: 'Frontage', value: 'About 50 ft' },
    { label: 'Road', value: '24 m wide, north-facing' },
    { label: 'Per upper floor', value: 'About 3,500 sq ft gross' },
    { label: 'Carpet', value: 'About 3,100 sq ft' },
    { label: 'Lift', value: '8-passenger lift' },
    { label: 'Parking', value: '12+ cars at ground level' },
  ];

  constructor(private route: ActivatedRoute, private seo: SeoService) {}

  enlarge(): void {
    openLightbox({ items: [this.render] });
  }

  ngOnInit(): void {
    const key = this.route.snapshot.data['landing'] as string;
    this.page = LANDING_PAGES.find((l) => l.key === key) ?? LANDING_PAGES[0];
    this.others = LANDING_PAGES.filter((l) => l.key !== this.page.key);
    this.faqs = faqForPath(this.page.path, this.page.faq);
    const use = this.page.key === 'healthcare' ? 'lab' : this.page.key === 'office' ? 'office' : 'showroom';
    this.fitStart = this.page.key === 'office' ? 'bank' : use;
    const u = FIT_USES.find((x) => x.id === use) ?? FIT_USES[0], img = fitImg(u.id, 'eye');
    this.render = { id: 'fit-' + u.id, group: 'Example', title: u.title, caption: `Example layout: ${u.line.charAt(0).toLowerCase()}${u.line.slice(1)}`, alt: u.insideAlt, src: img.src, thumb: img.sm, width: FIT_SIZE.eye.w, height: FIT_SIZE.eye.h };
    this.seo.apply(this.page.path);
  }
}
