import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { prefersReducedMotion } from './motion.util';

/**
 * Brings a number in when it scrolls into view: it rises into place once.   <span [appCountUp]="3520" countSuffix=" sq ft">
 *
 * Until December 2026 the number counted up from zero, so for a second or two the page showed wrong facts ("36 ft", "2,523 sq ft").
 * The right value is now on the page from the first moment, for visitors, crawlers, print and screenshots alike. Indian digit grouping.
 */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements AfterViewInit, OnDestroy {
  @Input() appCountUp = 0;
  @Input() countDecimals = 0;
  @Input() countPrefix = '';
  @Input() countSuffix = '';

  private io?: IntersectionObserver;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  private fmt(n: number): string {
    return this.countPrefix + n.toLocaleString('en-IN', { minimumFractionDigits: this.countDecimals, maximumFractionDigits: this.countDecimals }) + this.countSuffix;
  }

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    el.textContent = this.fmt(this.appCountUp);
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined' || typeof el.animate !== 'function') return;
    el.style.display = 'inline-block';
    this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.io?.disconnect();
        el.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
      }, { threshold: 0.6 });
      this.io.observe(el);
    });
  }

  ngOnDestroy(): void { this.io?.disconnect(); }
}
