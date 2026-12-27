import { Component, Input } from '@angular/core';
import { BROCHURE } from '../../config/media.config';
import { openLeadPath } from '../../core/ui-events';

/**
 * The brochure. The button downloads the PDF straight away: no form, no details asked.
 * `compact` tightens the section spacing for use inside other pages.
 */
@Component({
  selector: 'app-brochure-card',
  templateUrl: './brochure-card.component.html',
})
export class BrochureCardComponent {
  @Input() compact = false;
  brochure = BROCHURE;
  open(): void { openLeadPath({ path: 'brochure', source: 'brochure_card' }); }
}
