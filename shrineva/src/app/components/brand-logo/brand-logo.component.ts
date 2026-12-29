import { Component, Input } from '@angular/core';

/**
 * The SHRINEVA logo, always drawn from the designed artwork (never typed in a site font):
 *  - lockup: the SG monogram beside the SHRINEVA wordmark, optional "Commercial space · Varanasi" line (navbar, footer)
 *  - wordmark: the lettering alone, large (home headline)
 * The lettering is an image, so it carries the accessible name "SHRINEVA".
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
        <img [src]="light ? 'assets/images/logo-mark-light.webp' : 'assets/images/logo-mark.webp'" alt="" width="120" height="116" [attr.loading]="lazy ? 'lazy' : 'eager'" decoding="async" class="lk-mark w-auto select-none">
        <span class="flex flex-col">
          <img *ngIf="light; else gold" src="assets/images/logo-wordmark-light.webp" alt="SHRINEVA" width="448" height="114" loading="eager" decoding="async" class="lk-word w-auto select-none self-start">
          <ng-template #gold><img src="assets/images/logo-wordmark-sm.webp" srcset="assets/images/logo-wordmark-sm.webp 320w, assets/images/logo-wordmark-448.webp 448w, assets/images/logo-wordmark-md.webp 640w" sizes="(min-width: 800px) 27rem, 15rem" alt="SHRINEVA" width="320" height="82" [attr.loading]="lazy ? 'lazy' : 'eager'" decoding="async" class="lk-word w-auto select-none self-start"></ng-template>
          <span *ngIf="tagline" class="brand-tagline mt-1 whitespace-nowrap font-mono text-[0.5rem] uppercase leading-none tracking-[0.115em]" [ngClass]="light ? 'text-[#fff7e8]/85' : 'text-brass-soft'">Commercial space · Varanasi</span>
        </span>
      </span>
    </ng-template>
  `,
  // On phones the location button stands beside the logo in the header, so there the logo is a little smaller and the tagline steps out.
  styles: [':host { display: inline-block; } .lk-mark { height: 2.75rem; } .lk-word { height: 2.5rem; } @media (max-width: 479.98px) { :host-context(header) .brand-tagline { display: none; } :host-context(header) .lk-mark { height: 2.4rem; } :host-context(header) .lk-word { height: 2.15rem; } } @media (max-width: 359.98px) { .brand-tagline { display: none; } :host-context(header) .lk-word { height: 1.8rem; } }'],
})
export class BrandLogoComponent {
  @Input() variant: 'lockup' | 'wordmark' = 'lockup';
  @Input() tagline = false;
  /** Light lettering, for a dark ground (the first screen of the home page). */
  @Input() light = false;
  /** Not in view yet: loaded when it is shown. */
  @Input() lazy = false;
  /** Set when the brand name is already announced by neighbouring text (e.g. inside the page H1). */
  @Input() decorative = false;
}
