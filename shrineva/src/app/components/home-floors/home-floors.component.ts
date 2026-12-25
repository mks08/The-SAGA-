import { Component } from '@angular/core';
import { MARKETING_AREA } from '../../config/property.config';
import { PLANS_PDF, PLAN_LEVELS } from '../../config/media.config';
import { openLeadPath, openLightbox } from '../../core/ui-events';

/** Home page: the floors as a short table, the two plans, and the plan PDF as a plain download. */
@Component({ selector: 'app-home-floors', templateUrl: './home-floors.component.html', styleUrls: ['./home-floors.component.scss'] })
export class HomeFloorsComponent {
  readonly pdf = PLANS_PDF;
  readonly plans = [
    { name: 'Floors 1, 2 and 3', item: PLAN_LEVELS[1].views[0].item, pdf: PLANS_PDF.typical },
    { name: 'Ground level', item: PLAN_LEVELS[0].views[0].item, pdf: PLANS_PDF.ground },
  ];
  readonly rows = [
    { name: 'Floor 3', gross: MARKETING_AREA.grossNum, carpet: MARKETING_AREA.carpetNum, height: '11′-6″', status: 'Available' },
    { name: 'Floor 2', gross: MARKETING_AREA.grossNum, carpet: MARKETING_AREA.carpetNum, height: '11′-6″', status: 'Available' },
    { name: 'Floor 1', gross: MARKETING_AREA.grossNum, carpet: MARKETING_AREA.carpetNum, height: '11′-6″', status: 'Available' },
    { name: 'Ground', gross: 3000, carpet: 0, height: '9′-6″', status: 'Parking and entry' },
  ];
  enlarge(i: number): void { openLightbox({ items: this.plans.map((p) => p.item), index: i }); }
  ask(name: string): void { openLeadPath({ source: 'floors', path: 'query', context: name }); }
}
