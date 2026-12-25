import { Injectable } from '@angular/core';
import { LocationChangeListener, LocationStrategy } from '@angular/common';

/** True only in the review copy (`ng build --configuration preview` swaps this file for preview.on.ts). Never true on shrineva.in. */
export const PREVIEW = false;

/** Keeps the page address in memory instead of the browser bar, for a copy that runs inside another page. */
@Injectable()
export class MemoryLocation extends LocationStrategy {
  private stack = ['/'];
  private at = 0;
  private listeners: LocationChangeListener[] = [];
  path(): string { return this.stack[this.at]; }
  prepareExternalUrl(internal: string): string { return internal; }
  getState(): unknown { return null; }
  pushState(_s: unknown, _t: string, url: string, query: string): void { this.stack = [...this.stack.slice(0, this.at + 1), url + (query ? '?' + query : '')]; this.at++; }
  replaceState(_s: unknown, _t: string, url: string, query: string): void { this.stack[this.at] = url + (query ? '?' + query : ''); }
  forward(): void { if (this.at < this.stack.length - 1) { this.at++; this.fire(); } }
  back(): void { if (this.at > 0) { this.at--; this.fire(); } }
  onPopState(fn: LocationChangeListener): void { this.listeners.push(fn); }
  getBaseHref(): string { return '/'; }
  private fire(): void { this.listeners.forEach((f) => f({ type: 'popstate', state: null })); }
}
