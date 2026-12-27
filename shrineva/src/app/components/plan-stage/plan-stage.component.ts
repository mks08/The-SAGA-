import { AfterViewInit, Component, ElementRef, EventEmitter, Inject, Input, NgZone, OnChanges, OnDestroy, Output, PLATFORM_ID, SimpleChanges, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
interface Pt { x: number; y: number }

/**
 * A drawing that can be enlarged and moved with the fingers, the mouse or the keyboard.
 *
 *  - Whole sheet first. Pinch, the + and - buttons, a double tap or Ctrl + wheel enlarge it around the point that was touched;
 *    a drag moves it, and it never leaves the frame.
 *  - While the whole sheet is shown, a finger moving up or down scrolls the page as usual, so the drawing is never a trap.
 *  - The drawing is a vector file: when a gesture ends the picture takes its real size, so the lines and figures stay sharp.
 *  - Without JavaScript the sheet is an ordinary picture that fits the frame.
 *
 * No page work happens while a finger moves: listeners run outside Angular and one frame is drawn per screen refresh.
 */
@Component({
  selector: 'app-plan-stage',
  templateUrl: './plan-stage.component.html',
  styleUrls: ['./plan-stage.component.scss'],
})
export class PlanStageComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() src = '';
  @Input() alt = '';
  @Input() width = 1000;
  @Input() height = 1800;
  @Input() max = 6;
  /** 1 = the whole sheet fits the frame. */
  @Output() scaleChange = new EventEmitter<number>();

  @ViewChild('box') private boxRef!: ElementRef<HTMLElement>;
  @ViewChild('pic') private picRef!: ElementRef<HTMLImageElement>;

  live = false;
  loading = false;
  failed = false;

  private readonly browser: boolean;
  private bw = 1; private bh = 1;   // frame
  private w = 1; private h = 1;     // sheet at scale 1
  private s = 1; private x = 0; private y = 0;
  private laid = 1;                 // the scale the picture is laid out at (the rest is a transform)
  private raf = 0;
  private settle?: ReturnType<typeof setTimeout>;
  private anim = 0;
  private pts = new Map<number, Pt>();
  private pinch: { d: number; s: number; cx: number; cy: number } | null = null;
  private last: Pt | null = null;
  private moved = 0;
  private tap: { t: number; x: number; y: number } | null = null;
  private ro?: ResizeObserver;
  private offs: (() => void)[] = [];
  private shown = 0;

  constructor(private zone: NgZone, @Inject(PLATFORM_ID) platformId: object) { this.browser = isPlatformBrowser(platformId); }

  ngOnChanges(c: SimpleChanges): void {
    if (c['src'] && !c['src'].firstChange) { this.failed = false; this.loading = true; }
    if (this.live && (c['src'] || c['width'] || c['height'])) setTimeout(() => { this.measure(); this.reset(false); });
  }

  ngAfterViewInit(): void {
    if (!this.browser) return;
    setTimeout(() => {
      this.live = true;
      this.zone.runOutsideAngular(() => this.start());
    });
  }

  ngOnDestroy(): void {
    this.offs.forEach((f) => f());
    this.ro?.disconnect();
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.anim) cancelAnimationFrame(this.anim);
    if (this.settle) clearTimeout(this.settle);
  }

  loaded(): void { this.loading = false; }
  broken(): void { this.loading = false; this.failed = true; }
  retry(): void { this.failed = false; this.loading = true; const p = this.picRef.nativeElement; const u = this.src; p.src = ''; p.src = u; }

  // ── used by the buttons of the page ──
  zoomBy(f: number): void { this.glide(this.s * f, this.bw / 2, this.bh / 2); }
  reset(smooth = true): void { if (smooth) this.glide(1, this.bw / 2, this.bh / 2); else { this.s = 1; this.x = 0; this.y = 0; this.commit(); } }
  get scale(): number { return this.s; }

  // ── internals ──
  private start(): void {
    const box = this.boxRef.nativeElement;
    const on = <K extends keyof HTMLElementEventMap>(t: K, fn: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions): void => {
      box.addEventListener(t, fn as EventListener, o); this.offs.push(() => box.removeEventListener(t, fn as EventListener, o));
    };
    this.measure();
    this.commit();
    if (typeof ResizeObserver === 'function') { this.ro = new ResizeObserver(() => { this.measure(); this.commit(); }); this.ro.observe(box); }

    // two fingers belong to the drawing; the browser must not start scrolling with them
    on('touchstart', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    on('pointerdown', (e) => this.down(e));
    on('pointermove', (e) => this.move(e));
    on('pointerup', (e) => this.up(e, true));
    on('pointercancel', (e) => this.up(e, false));
    on('dblclick', (e) => { const p = this.at(e); this.glide(this.s > 1.05 ? 1 : 2.6, p.x, p.y); });
    on('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) return; // plain scrolling keeps scrolling the page
      e.preventDefault();
      const p = this.at(e); this.zoomAt(this.s * Math.exp(-e.deltaY * 0.0035), p.x, p.y);
    }, { passive: false });
    on('keydown', (e) => {
      const k = e.key, d = 70; let used = true;
      if (k === '+' || k === '=') this.zoomBy(1.5);
      else if (k === '-' || k === '_') this.zoomBy(1 / 1.5);
      else if (k === '0') this.reset();
      else if (this.s > 1.01 && k === 'ArrowLeft') this.pan(d, 0);
      else if (this.s > 1.01 && k === 'ArrowRight') this.pan(-d, 0);
      else if (this.s > 1.01 && k === 'ArrowUp') this.pan(0, d);
      else if (this.s > 1.01 && k === 'ArrowDown') this.pan(0, -d);
      else used = false;
      if (used) e.preventDefault();
    });
  }

  private measure(): void {
    const r = this.boxRef.nativeElement;
    this.bw = Math.max(1, r.clientWidth); this.bh = Math.max(1, r.clientHeight);
    const k = Math.min(this.bw / this.width, this.bh / this.height);
    this.w = this.width * k; this.h = this.height * k;
  }

  private at(e: { clientX: number; clientY: number }): Pt { const r = this.boxRef.nativeElement.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  private down(e: PointerEvent): void {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.pts.set(e.pointerId, this.at(e));
    if (this.anim) { cancelAnimationFrame(this.anim); this.anim = 0; }
    if (this.pts.size === 2) {
      const [a, b] = [...this.pts.values()];
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: this.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
      this.moved = 99; this.tap = null;
      this.boxRef.nativeElement.setPointerCapture?.(e.pointerId);
    } else if (this.pts.size === 1) {
      this.last = this.at(e); this.moved = 0;
      if (this.s > 1.01) this.boxRef.nativeElement.setPointerCapture?.(e.pointerId);
    }
  }

  private move(e: PointerEvent): void {
    const p = this.pts.get(e.pointerId);
    if (!p) return;
    const q = this.at(e); this.moved += Math.abs(q.x - p.x) + Math.abs(q.y - p.y); p.x = q.x; p.y = q.y;
    if (this.pinch && this.pts.size >= 2) {
      const [a, b] = [...this.pts.values()]; const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      this.x += cx - this.pinch.cx; this.y += cy - this.pinch.cy; this.pinch.cx = cx; this.pinch.cy = cy;
      this.zoomAt(this.pinch.s * (Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d), cx, cy);
    } else if (this.last && this.s > 1.01) {
      this.pan(q.x - this.last.x, q.y - this.last.y); this.last = q;
    }
  }

  private up(e: PointerEvent, done: boolean): void {
    this.pts.delete(e.pointerId);
    if (this.pts.size < 2) this.pinch = null;
    this.last = this.pts.size === 1 ? { ...[...this.pts.values()][0] } : null;
    if (!done || e.pointerType === 'mouse' || this.moved > 14) return;
    const p = this.at(e), now = performance.now();
    if (this.tap && now - this.tap.t < 320 && Math.hypot(p.x - this.tap.x, p.y - this.tap.y) < 34) { this.tap = null; this.glide(this.s > 1.05 ? 1 : 2.6, p.x, p.y); } else this.tap = { t: now, x: p.x, y: p.y };
  }

  private pan(dx: number, dy: number): void { this.x += dx; this.y += dy; this.draw(); }

  private zoomAt(s: number, px: number, py: number): void {
    s = clamp(s, 1, this.max);
    const ox = this.left(), oy = this.top(), k = s / this.s;
    // the point under the finger stays under the finger
    const nl = px - (px - ox) * k, nt = py - (py - oy) * k;
    this.s = s; this.x = nl - (this.bw - this.w * s) / 2; this.y = nt - (this.bh - this.h * s) / 2;
    this.draw();
  }

  private glide(s: number, px: number, py: number): void {
    if (this.anim) cancelAnimationFrame(this.anim);
    s = clamp(s, 1, this.max);
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { this.zoomAt(s, px, py); return; }
    const s0 = this.s, t0 = performance.now(), T = 260;
    const step = (t: number): void => {
      const k = clamp((t - t0) / T, 0, 1), e = 1 - Math.pow(1 - k, 3);
      this.zoomAt(s0 * Math.pow(s / s0, e), px, py);
      this.anim = k < 1 ? requestAnimationFrame(step) : 0;
    };
    this.anim = requestAnimationFrame(step);
  }

  private left(): number { return (this.bw - this.w * this.s) / 2 + this.x; }
  private top(): number { return (this.bh - this.h * this.s) / 2 + this.y; }

  /** Keeps the sheet inside the frame: centred when it is smaller, edge to edge when it is larger. */
  private hold(): void {
    const ex = Math.max(0, (this.w * this.s - this.bw) / 2), ey = Math.max(0, (this.h * this.s - this.bh) / 2);
    this.x = clamp(this.x, -ex, ex); this.y = clamp(this.y, -ey, ey);
  }

  private draw(): void {
    if (this.settle) clearTimeout(this.settle);
    this.settle = setTimeout(() => this.commit(), 160);
    if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(); });
  }

  private paint(): void {
    this.hold();
    const p = this.picRef.nativeElement, k = this.s / this.laid;
    p.style.transform = `translate3d(${this.left().toFixed(2)}px,${this.top().toFixed(2)}px,0) scale(${k.toFixed(4)})`;
    this.boxRef.nativeElement.classList.toggle('is-zoomed', this.s > 1.01);
    this.tell();
  }

  /** The picture takes its real size, so the browser draws the lines again at full sharpness. */
  private commit(): void {
    this.settle = undefined; this.hold(); this.laid = this.s;
    const p = this.picRef.nativeElement;
    p.style.width = `${(this.w * this.s).toFixed(2)}px`; p.style.height = `${(this.h * this.s).toFixed(2)}px`;
    this.paint();
  }

  private tell(): void {
    const v = Math.round(this.s * 100) / 100;
    if (v !== this.shown) { this.shown = v; this.zone.run(() => this.scaleChange.emit(v)); }
  }
}
