import { Component, Input } from '@angular/core';
import { Faq } from '../../config/faq.config';
import { PROPERTY } from '../../config/property.config';
import { PageLangService } from '../../core/services/page-lang.service';
import { openChaix } from '../../core/ui-events';

/**
 * Visible FAQ block. The same items are written into the FAQPage JSON-LD (core/seo/schema.ts), the static HTML (scripts/build-seo.js)
 * and llms.txt, so what visitors read is exactly what search and AI engines are given.
 *
 * An accordion: the first question is open, every answer is in the page's HTML.
 */
@Component({
  selector: 'app-faq',
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.scss'],
})
export class FaqComponent {
  @Input() items: Faq[] = [];
  @Input() heading = 'Frequently asked questions';
  @Input() eyebrow = 'FAQ';
  @Input() headingId = 'faq-title';

  property = PROPERTY;

  constructor(public lang: PageLangService) {}

  ask(): void {
    openChaix({ source: 'faq' });
  }
}
