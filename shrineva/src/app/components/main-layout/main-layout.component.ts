import { Component, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { faqForPath, HOME_ANSWER } from '../../config/faq.config';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent implements OnInit {
  faqs = faqForPath('');
  answer = HOME_ANSWER;

  constructor(private seo: SeoService) {}
  ngOnInit(): void {
    this.seo.apply('');
  }
}
