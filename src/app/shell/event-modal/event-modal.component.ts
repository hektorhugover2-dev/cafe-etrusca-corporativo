import { Component, ElementRef, OnDestroy, OnInit, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { assetUrl } from '../../shared/kernel/config/assets-url';

/**
 * Modal de evento en vivo (webinar/podcast Etrusclass en Facebook). Prefijo CSS: etrw-
 * Portado del sitio viejo (Views/Shared/_WebinarModal.cshtml, webinar 19 nov 2026).
 *
 * Para el próximo evento edita sólo EVENT_MODAL: imagen, alt, enlace, fecha y claves.
 * - Se muestra 1 s después de cargar, una vez por sesión (sessionStorage).
 * - Si marcan «No volver a mostrar» y cierran, no vuelve a salir (localStorage).
 * - Deja de salir después de `lastDay` (día calendario, America/Mexico_City).
 * - Vista previa sin límites: agrega ?etrw-preview=1 a la URL.
 */
export const EVENT_MODAL = {
  /** Inclusive: se muestra durante todo este día (hora CDMX). */
  lastDay: '2026-12-03',
  localStorageKey: 'etrusca_webinar_2026-12-03_dismissed',
  sessionStorageKey: 'etrusca_webinar_2026-12-03_shown',
  image: assetUrl('images/eventos/webinar-etrusclass-mas-alla-del-cafe-matcha-chai-julio-aguilar-3-diciembre-2026.webp'),
  imageWidth: 944,
  imageHeight: 944,
  alt: 'Webinar Etrusclass Más allá del café: matcha, chai y productos saludables con Julio Aguilar, jueves 3 de diciembre de 2026 de 2:00 a 2:30 p. m. en Facebook Live de Café Etrusca',
  title: 'Más allá del café: matcha, chai y productos saludables con Julio Aguilar',
  url: 'https://www.facebook.com/100064779993987/videos/1470757561811504',
  ctaLabel: 'Nos vemos en Facebook →'
} as const;

@Component({
  selector: 'app-event-modal',
  standalone: true,
  templateUrl: './event-modal.component.html',
  styleUrls: ['./event-modal.component.scss']
})
export class EventModalComponent implements OnInit, OnDestroy {
  readonly ev = EVENT_MODAL;
  readonly open = signal(false);
  readonly showVideo = signal(false);
  readonly embedSrc: SafeResourceUrl;
  dontShowAgain = false;

  @ViewChild('closeBtn') private closeBtn?: ElementRef<HTMLButtonElement>;

  constructor() {
    const sanitizer = inject(DomSanitizer);
    const href = encodeURIComponent(EVENT_MODAL.url);
    this.embedSrc = sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&autoplay=true&mute=1`
    );
  }

  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private videoTimer: ReturnType<typeof setTimeout> | null = null;
  private lastFocus: HTMLElement | null = null;
  private preview = false;
  private readonly onKey = (e: KeyboardEvent) => this.handleKey(e);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const win = this.document.defaultView;
    try {
      this.preview = new URLSearchParams(win?.location.search || '').get('etrw-preview') === '1';
    } catch {
      this.preview = false;
    }
    if (!this.shouldShow()) return;
    this.timer = setTimeout(() => this.show(), this.preview ? 0 : 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
    if (this.videoTimer) clearTimeout(this.videoTimer);
    this.document.removeEventListener('keydown', this.onKey);
  }

  onDismissChange(e: Event): void {
    this.dontShowAgain = !!(e.target as HTMLInputElement | null)?.checked;
  }

  /** Cerrar (X, fondo, Esc o clic en el enlace a Facebook). */
  close(): void {
    const win = this.document.defaultView;
    try {
      if (this.dontShowAgain) win?.localStorage.setItem(this.ev.localStorageKey, '1');
      win?.sessionStorage.setItem(this.ev.sessionStorageKey, '1');
    } catch {
      /* modo privado */
    }
    this.open.set(false);
    this.showVideo.set(false);
    if (this.videoTimer) {
      clearTimeout(this.videoTimer);
      this.videoTimer = null;
    }
    this.document.removeEventListener('keydown', this.onKey);
    try {
      this.lastFocus?.focus();
    } catch {
      /* no-op */
    }
  }

  private shouldShow(): boolean {
    if (this.preview) return true;
    if (this.pastDeadline()) return false;
    const win = this.document.defaultView;
    try {
      if (win?.localStorage.getItem(this.ev.localStorageKey) === '1') return false;
      if (win?.sessionStorage.getItem(this.ev.sessionStorageKey) === '1') return false;
    } catch {
      /* sin storage: se muestra */
    }
    return true;
  }

  /** True a partir del día siguiente a `lastDay` en America/Mexico_City. */
  private pastDeadline(): boolean {
    try {
      const ymd = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Mexico_City',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
      return ymd > this.ev.lastDay;
    } catch {
      // 2026-12-03 23:59:59.999 CDMX (UTC-6)
      return Date.now() > Date.parse('2026-12-04T05:59:59.999Z');
    }
  }

  private show(): void {
    const win = this.document.defaultView;
    try {
      if (!this.preview) win?.sessionStorage.setItem(this.ev.sessionStorageKey, '1');
    } catch {
      /* no-op */
    }
    this.lastFocus = this.document.activeElement as HTMLElement | null;
    this.open.set(true);
    this.showVideo.set(false);
    if (this.videoTimer) clearTimeout(this.videoTimer);
    this.videoTimer = setTimeout(() => this.showVideo.set(true), 1000);
    this.document.addEventListener('keydown', this.onKey);
    setTimeout(() => this.closeBtn?.nativeElement.focus(), 0);
  }

  private handleKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key !== 'Tab') return;
    const dialog = this.document.querySelector('.etrw-dialog');
    if (!dialog) return;
    const list = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])')
    );
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && this.document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && this.document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
