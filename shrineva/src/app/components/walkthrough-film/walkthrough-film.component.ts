import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { AnalyticsService } from '../../core/services/analytics.service';
import { WALKTHROUGH_FILM } from '../../config/media.config';

/**
 * The 50-second walkthrough film. Nothing of the video is downloaded until the visitor presses play (the poster is one small
 * image with a fixed shape, so the page does not move), then the file streams: it is a 3 MB H.264 file with its index up
 * front, so it starts at once and can be skipped around. The chapter buttons below jump to a part of the film and start it.
 * The film is made of the indicative 3D renders, the real site photographs and a schematic distance map (see the captions in the film).
 */
@Component({
  selector: 'app-walkthrough-film',
  templateUrl: './walkthrough-film.component.html',
})
export class WalkthroughFilmComponent {
  film = WALKTHROUGH_FILM;
  /** True once the visitor has asked for the film: only then is the <video> element in the page. */
  started = false;
  active = -1;
  @ViewChild('video') video?: ElementRef<HTMLVideoElement>;

  constructor(private analytics: AnalyticsService, private cdr: ChangeDetectorRef) {}

  play(chapter = -1): void {
    const at = chapter >= 0 ? this.film.chapters[chapter].at : 0;
    this.analytics.event('walkthrough_film_play', { chapter: chapter >= 0 ? this.film.chapters[chapter].label : 'start' });
    if (!this.started) {
      this.started = true;
      this.cdr.detectChanges();
    }
    const v = this.video?.nativeElement;
    if (!v) return;
    const go = () => { if (at > 0) v.currentTime = at; void v.play().catch(() => undefined); };
    if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
    this.active = chapter;
  }

  /** Highlights the chapter being watched. */
  onTime(): void {
    const v = this.video?.nativeElement;
    if (!v) return;
    let k = -1;
    this.film.chapters.forEach((c, i) => { if (v.currentTime >= c.at - 0.2) k = i; });
    if (k !== this.active) { this.active = k; this.cdr.markForCheck(); }
  }
}
