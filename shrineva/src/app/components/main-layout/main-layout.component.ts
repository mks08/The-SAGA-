import { Component, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { faqForPath, HOME_ANSWER } from '../../config/faq.config';
import { USES } from '../../config/content.config';
import { BROCHURE } from '../../config/media.config';

/** The home page: dark first screen, the floors, who it suits and the brochure, the walk through the building, progress, figures, map, questions, contact. */
@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent implements OnInit {
  readonly uses = USES;
  readonly brochure = BROCHURE;
  readonly faqs = faqForPath('');
  readonly answer = HOME_ANSWER;

  constructor(private seo: SeoService) {}
  ngOnInit(): void {
    this.seo.apply('');
  }
}
