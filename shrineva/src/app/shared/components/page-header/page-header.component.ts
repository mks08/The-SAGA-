import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MediaItem, pictureSet } from '../../../config/media.config';
import { NavigationMemoryService } from '../../../core/services/navigation-memory.service';

/**
 * Consistent page-level H1 banner used by every routed page so each route
 * ships a unique, semantic heading (see SEO requirements in seo.config.ts).
 * With `picture` the banner shows the building beside the heading (below it on phones); content marked `actions` sits under the text.
 */
@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
})
export class PageHeaderComponent {
  @Input() eyebrow = '';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() picture?: MediaItem;
  /** The picture was pressed. */
  @Output() enlarge = new EventEmitter<void>();
  readonly set = pictureSet;

  constructor(private navigation: NavigationMemoryService) {}

  goBack(): void {
    this.navigation.goBack();
  }
}
