import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { SeoService } from '../../core/services/seo.service';
import { faqForPath, HOME_ANSWER } from '../../config/faq.config';
import { USES } from '../../config/content.config';
import { BROCHURE, BROCHURE_PAGES, MediaItem } from '../../config/media.config';
import { mountFlow, unmountFlow } from '../../shared/util/flow';

/**
 * The home page: the dark first screen; the building turns, opens floor by floor and stops at the plans; the floors join again and become the brochure;
 * then the walk through the building, progress, figures, map, questions and contact. The movement is src/scripts/flow.js.
 */
@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly uses = USES;
  readonly brochure = BROCHURE;
  readonly faqs = faqForPath('');
  readonly answer = HOME_ANSWER;
  /** The five parts of the building (ground level, Floors 1 to 3, fourth floor and roof). */
  readonly parts = [0, 1, 2, 3, 4];
  /** The leaves of the booklet: front and back. */
  readonly leaves: [MediaItem, MediaItem][] = [0, 2, 4, 6].map((i) => [BROCHURE_PAGES[i], BROCHURE_PAGES[i + 1]]);
  readonly set = (m: MediaItem): string => `${m.thumb} 420w, ${m.mid} 640w, ${m.src} 1000w`;

  constructor(private seo: SeoService, @Inject(PLATFORM_ID) private platformId: object, @Inject(DOCUMENT) private doc: Document) {}
  ngOnInit(): void { this.seo.apply(''); }
  ngAfterViewInit(): void { if (isPlatformBrowser(this.platformId)) mountFlow(this.doc); }
  ngOnDestroy(): void { if (isPlatformBrowser(this.platformId)) unmountFlow(); }
}
