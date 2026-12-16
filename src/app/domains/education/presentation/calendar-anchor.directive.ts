import { Directive, ElementRef, OnDestroy, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Router, Scroll } from '@angular/router';
import { Subscription, filter } from 'rxjs';

/**
 * "Ver fechas disponibles" (#calendario) on the education detail pages.
 *
 * Angular's anchorScrolling positions the anchor with window.scrollTo(), which ignores
 * scroll-margin-top, so the CALENDARIO heading ended up under the fixed header. The page also
 * uses CSS scroll-behavior: smooth, so that scroll is animated and finishes ~1 s later.
 * This directive sits on the #calendario section and, after the router scrolls to #calendario
 * (hero button click, second click on the same URL, or a direct load of <page>#calendario),
 * realigns it with scrollIntoView(), which does honor the section's scroll-margin-top:
 * once right away, again when the animated scroll ends (scrollend), and with timed fallbacks.
 * Browser only: during SSR/prerender it does nothing.
 */
@Directive({
  selector: '[appCalendarAnchor]',
  standalone: true
})
export class CalendarAnchorDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private sub?: Subscription;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    if (!this.isBrowser) return;
    this.sub = this.router.events
      .pipe(filter((e): e is Scroll => e instanceof Scroll))
      .subscribe((e) => {
        // Runs after RouterScroller handled the same Scroll event (it subscribed earlier).
        if (e.anchor === 'calendario') this.realignAfterRouterScroll();
      });
    // Direct load of <page>#calendario: realign once the page has rendered and hydrated.
    afterNextRender(() => {
      if (window.location.hash === '#calendario') this.realignAfterRouterScroll();
    });
  }

  private realignAfterRouterScroll(): void {
    this.clearTimers();
    this.align();
    const win = this.document.defaultView;
    if (win && 'onscrollend' in win) {
      win.addEventListener('scrollend', () => this.alignIfTarget(), { once: true });
    }
    for (const ms of [300, 900, 1600]) {
      this.timers.push(setTimeout(() => this.alignIfTarget(), ms));
    }
  }

  /** Only realign if the URL still points to #calendario (the user has not navigated elsewhere). */
  private alignIfTarget(): void {
    if (this.document.defaultView?.location.hash === '#calendario') this.align();
  }

  private align(): void {
    const el = this.host.nativeElement;
    if (el.id !== 'calendario' || !el.isConnected) return;
    el.scrollIntoView({ block: 'start' });
  }

  private clearTimers(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.clearTimers();
  }
}
