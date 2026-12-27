import { Component, Input } from '@angular/core';

/**
 * The SHRINEVA logo, always drawn from the designed artwork (never typed in a site font):
 *  - lockup: the SG monogram beside the SHRINEVA wordmark, optional "Commercial space · Varanasi" line (navbar, footer)
 *  - wordmark: the lettering alone, large (home headline)
 * The lettering is an image, so it carries the accessible name "SHRINEVA".
 * The small one states the same `sizes` as the opening animation (index.html), so both use one file and the browser loads it once.
 */
@Component({
  selector: 'app-brand-logo',
  template: `
    <ng-container *ngIf="variant === 'wordmark'; else lockup">
      <!-- The large lettering is shown from 640 px up; on phones an empty picture stands in, so the file is not loaded for nothing -->
      <picture>
        <source media="(max-width: 639.98px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">
        <img src="assets/images/logo-wordmark-md.webp" srcset="assets/images/logo-wordmark-sm.webp 320w, assets/images/logo-wordmark-448.webp 448w, assets/images/logo-wordmark-md.webp 640w, assets/images/logo-wordmark.webp 908w" sizes="(min-width: 1024px) 23rem, 15rem"
             [alt]="decorative ? '' : 'SHRINEVA'" width="908" height="232" loading="eager" decoding="async" class="block h-auto w-full select-none">
      </picture>
    </ng-container>
    <ng-template #lockup>
      <span class="flex items-center gap-3">
        <img src="assets/images/logo-mark.webp" alt="" width="120" height="116" loading="eager" decoding="async" class="h-11 w-auto select-none">
        <span class="flex flex-col">
          <img src="assets/images/logo-wordmark-sm.webp" srcset="assets/images/logo-wordmark-sm.webp 320w, assets/images/logo-wordmark-448.webp 448w, assets/images/logo-wordmark-md.webp 640w" sizes="(min-width: 800px) 27rem, 15rem" alt="SHRINEVA" width="320" height="82" loading="eager" decoding="async" class="h-10 w-auto select-none self-start">
          <span *ngIf="tagline" class="brand-tagline mt-1 whitespace-nowrap font-mono text-[0.5rem] uppercase leading-none tracking-[0.115em] text-brass-soft">Commercial space · Varanasi</span>
        </span>
      </span>
    </ng-template>
  `,
  // On a 320 px phone the tagline would push the menu button over the wordmark, so it steps out below 360 px.
  styles: [':host { display: inline-block; } @media (max-width: 359.98px) { .brand-tagline { display: none; } }'],
})
export class BrandLogoComponent {
  @Input() variant: 'lockup' | 'wordmark' = 'lockup';
  @Input() tagline = false;
  /** Set when the brand name is already announced by neighbouring text (e.g. inside the page H1). */
  @Input() decorative = false;
}
