import { Component } from '@angular/core';
import { LANDING_PAGES } from '../../config/landing.config';
import { FIT_SIZE, fitImg } from '../../config/fit.config';

/** Home page: the three business pages, each with a picture of the floor laid out for it. */
@Component({ selector: 'app-home-paths', templateUrl: './home-paths.component.html', styleUrls: ['./home-paths.component.scss'] })
export class HomePathsComponent {
  readonly size = FIT_SIZE.eye;
  readonly cards = LANDING_PAGES.map((l) => ({ ...l, img: fitImg(l.key === 'healthcare' ? 'lab' : l.key === 'office' ? 'office' : 'cafe', 'eye') }));
}
