import { Component, HostListener, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PROPERTY, mapLinks, waLink } from '../../config/property.config';
import { openLeadPath } from '../../core/ui-events';

interface NavLink { path: string; label: string; live?: boolean; }

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnDestroy {
  /** True on the Hindi page: the language link then points back to English. */
  hindi = false;
  menuOpen = false;
  property = PROPERTY;
  waHref = waLink();
  readonly mapHref = mapLinks().open;
  /** Home page: the header begins dark, over the first screen (src/scripts/head.js), so it carries the light logo too. */
  home = false;

  /** One link per decision a tenant makes: plan it, see it, take the papers along, ask about terms, come and visit. */
  readonly navLinks: NavLink[] = [
    { path: '/', label: 'Home' },
    { path: '/floor-plans', label: 'Floor Plans' },
    { path: '/walkthrough', label: 'Walkthrough' },
    { path: '/brochure', label: 'Brochure' },
    { path: '/leasing', label: 'Leasing' },
    { path: '/location-contact', label: 'Map & Contact' },
  ];

  private sub: Subscription;

  constructor(private analytics: AnalyticsService, router: Router, location: Location) {
    this.hindi = /^\/hi(\/|$)/.test(location.path());
    this.home = /^\/?(\?|#|$)/.test(location.path());
    this.sub = router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => {
      this.hindi = /^\/hi(\/|$|\?|#)/.test(e.urlAfterRedirects);
      this.home = /^\/?(\?|#|$)/.test(e.urlAfterRedirects);
      this.closeMenu();
      // a new page: measure it once it stands
      if (typeof window !== 'undefined') setTimeout(() => (window as unknown as { __svHead?: () => void }).__svHead?.());
    });
  }

  @HostListener('document:keydown.escape')
  onEscape() { if (this.menuOpen) this.closeMenu(); }

  closeMenu() {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    document.body.style.overflow = '';
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    document.body.style.overflow = this.menuOpen ? 'hidden' : '';
  }

  openPopup() {
    this.closeMenu();
    openLeadPath({ source: 'navbar', path: 'visit' });
  }

  track(name: string) { this.analytics.event(name, { source: 'navbar' }); }

  ngOnDestroy() {
    this.sub.unsubscribe();
    if (typeof document !== 'undefined') document.body.style.overflow = '';
  }
}
