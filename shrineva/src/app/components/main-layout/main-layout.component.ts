import { Component, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { faqForPath, HOME_ANSWER } from '../../config/faq.config';
import { LANDING_PAGES, LandingPage } from '../../config/landing.config';
import { MediaItem, renderById } from '../../config/media.config';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent implements OnInit {
  landing = LANDING_PAGES;
  faqs = faqForPath('');
  answer = HOME_ANSWER;
  /** The picture on each business card. */
  private readonly pictures = new Map<string, MediaItem>(LANDING_PAGES.map((l) => [l.key, renderById(l.card)]));
  picture(l: LandingPage): MediaItem { return this.pictures.get(l.key) as MediaItem; }

  constructor(private seo: SeoService) {}
  ngOnInit(): void {
    this.seo.apply('');
  }
}
