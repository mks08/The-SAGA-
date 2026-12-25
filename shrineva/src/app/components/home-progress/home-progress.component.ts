import { Component } from '@angular/core';
import { PROJECT_STATUS } from '../../config/content.config';
import { HERO, SITE_PHOTOS } from '../../config/media.config';
import { openLeadPath, openLightbox } from '../../core/ui-events';

/** Home page: the planned building beside a photograph of the site as it stands, and the stage of work. */
@Component({ selector: 'app-home-progress', templateUrl: './home-progress.component.html', styleUrls: ['./home-progress.component.scss'] })
export class HomeProgressComponent {
  readonly status = PROJECT_STATUS;
  readonly plan = HERO;
  readonly today = SITE_PHOTOS[0];
  enlarge(): void { openLightbox({ items: SITE_PHOTOS, index: 0 }); }
  visit(): void { openLeadPath({ source: 'progress', path: 'visit' }); }
}
