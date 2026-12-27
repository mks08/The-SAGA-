import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { prefersReducedMotion } from './motion.util';

type Variant = '' | 'up' | 'left' | 'right' | 'scale' | 'clip';

interface RevealState { variant: Variant; armed: boolean; }

/** One observer per threshold, shared by every element: no layout is forced while the page starts (the old version measured each element). */
const observers = new Map<number, IntersectionObserver>();
const states = new WeakMap<Element, RevealState>();

function observerFor(threshold: number): IntersectionObserver {
  let io = observers.get(threshold);
  if (io) return io;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const st = states.get(el);
        if (!st) { io!.unobserve(el); continue; }
        if (!st.armed) {
          st.armed = true;
          // On screen or already scrolled past when the app starts (it starts after the first paint, maybe after a scroll): leave it visible, no hide-then-reveal flash.
          // Only elements still below the fold are hidden until they scroll in.
          if (e.isIntersecting || e.boundingClientRect.top < innerHeight) { io!.unobserve(el); continue; }
          el.classList.add('rv');
          if (st.variant) el.classList.add(`rv-${st.variant}`);
          continue;
        }
        if (e.isIntersecting) {
          el.classList.add('is-in');
          io!.unobserve(el);
        }
      }
    },
    { threshold, rootMargin: '0px 0px -6% 0px' },
  );
  observers.set(threshold, io);
  return io;
}

/**
 * Scroll-triggered reveal.  <div appReveal> · <div appReveal="left" [style.--i]="i">
 * Adds .rv (+ variant) to elements that start off screen and .is-in once the element enters the viewport; see styles.scss.
 * Stagger inside a list by setting the --i custom property. With prefers-reduced-motion nothing is hidden.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input() appReveal: Variant = '';
  /** Fraction of the element that must be visible. */
  @Input() revealAt = 0.14;

  private io?: IntersectionObserver;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    states.set(el, { variant: this.appReveal, armed: false });
    this.zone.runOutsideAngular(() => {
      this.io = observerFor(this.revealAt);
      this.io.observe(el);
    });
  }

  ngOnDestroy(): void {
    const el = this.host.nativeElement;
    this.io?.unobserve(el);
    states.delete(el);
  }
}
