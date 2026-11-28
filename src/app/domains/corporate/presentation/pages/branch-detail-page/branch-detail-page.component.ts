import { Component, DestroyRef, OnInit, PLATFORM_ID, TransferState, inject, makeStateKey, signal } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import { EventService } from '../../../../../shared/kernel/services/event.service';
import { EVENTS_SNAPSHOT } from '../../../../../shared/kernel/services/events-snapshot.token';
import { apiUrl } from '../../../../../shared/kernel/config/api-url';
import { SITE_ORIGIN, siteAssetUrl } from '../../../../../shared/kernel/config/site-url';
import { SedeMapComponent } from '../../../../../shared/ui/sede-map/sede-map.component';
import { MapPlace, placeDirectionsUrl } from '../../../../../shared/kernel/utils/google-maps';
import {
  BranchPageRef,
  BRANCH_PAGE_REFS,
  CDMX_BRANCH_SLUGS,
  branchPagePath,
  branchPageRef
} from '../../../../../shared/kernel/data/branch-pages';
import { CITY_COURSES } from '../../../../education/presentation/legacy-city-matrix';
import { LEGACY_COURSE_PATH_SET } from '../../../../education/presentation/legacy-course-paths';
import { CANONICAL_OVERRIDES, PRIMARY_REDIRECTS } from '../../../../education/presentation/primary-urls';
import { cityPageIndexing, nationalCoursePath, upcomingEvents } from '../../../../education/presentation/page-indexing';
import { EMPRENDE_BRANCHES, EMPRENDE_PATH } from '../../../../education/presentation/pages/course-branch-page/course-branch.data';
import { BRANCH_VIEWS, BranchView, LOCALITY_BY_ID, REGION_BY_ID, openingHours } from '../branches-page/branches-page.component';
import {
  BRANCH_PHOTOS_DIR,
  BRANCH_PHOTOS_ON_R2,
  BRANCH_PAGES,
  BranchPageData,
  RATING_MAX_AGE_DAYS,
  RATING_READ_DATE,
  branchPageData
} from './branch-pages.data';

interface CourseLink {
  label: string;
  path: string;
  note?: string;
}

interface EditionLink {
  title: string;
  month: string;
  path: string;
}

interface OtherBranch {
  name: string;
  lead: string;
  path: string;
}

interface CourseBlock {
  main: CourseLink | null;
  courses: CourseLink[];
  editions: EditionLink[];
}

interface Faq {
  q: string;
  a: string;
}

const CDMX_MAIN_PATH = '/curso-de-barista-cdmx/';
const MAIN_BASE = 'taller-basico-para-baristas';
const EMPRENDE_LABEL = 'Emprendiendo mi negocio de barra de café y cafetería';

const MONTH_FMT = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' });
const READ_FMT = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Título del evento sin el mes final (ya va en la etiqueta) ni el prefijo «Cedis» de algunas sedes del API. */
function cleanEventTitle(raw: unknown): string {
  return String(raw || '')
    .replace(/\bcedis\s+/gi, '')
    .replace(/\s*[-–]\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\s+\d{4}\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function withSlash(path: string): string {
  const p = path.startsWith('/') ? path : '/' + path;
  return p.endsWith('/') ? p : p + '/';
}

function distanceKm(a: BranchPageData, b: BranchPageData): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/**
 * /sucursales/<slug>/ — página propia de cada sucursal (brief 2026-11-28).
 * Dirección, teléfonos, correo y horario: exactamente los de /sucursales/ (BRANCH_VIEWS; Héctor 28 nov). Sin
 * WhatsApp: /sucursales/ no lo muestra por sucursal. Liga/pin de Maps, foto,
 * calificación y textos: branch-pages.data.ts. Cursos: misma regla de indexación que el sitemap
 * (page-indexing.ts) con los eventos de /api/Event; nunca se enlaza una página noindex ni se muestran precios.
 * Prerender: app.routes.server.ts (getPrerenderParams con los 12 slugs).
 */
@Component({
  selector: 'app-branch-detail-page',
  standalone: true,
  imports: [RouterLink, SedeMapComponent],
  templateUrl: './branch-detail-page.component.html',
  styleUrl: './branch-detail-page.component.scss'
})
export class BranchDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private seo = inject(SeoService);
  private events = inject(EventService);
  private destroyRef = inject(DestroyRef);
  private transfer = inject(TransferState);
  private http = inject(HttpClient);
  private snapshot = inject(EVENTS_SNAPSHOT, { optional: true });
  private isServer = isPlatformServer(inject(PLATFORM_ID));

  readonly allCoursesPath = '/cursos-para-baristas-y-talleres-para-cafeterias/';

  page: BranchPageData | null = null;
  ref: BranchPageRef | null = null;
  view: BranchView | null = null;
  address = '';
  mapPlaces: MapPlace[] = [];
  mapSelected: MapPlace | null = null;
  directionsUrl = '';
  photoSrc = '';
  showRating = false;
  ratingReadLabel = '';
  otherBranches: OtherBranch[] = [];

  readonly mainCourse = signal<CourseLink | null>(null);
  readonly courses = signal<CourseLink[]>([]);
  readonly editions = signal<EditionLink[]>([]);
  readonly faqs = signal<Faq[]>([]);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((pm) => this.load(pm.get('slug')));
  }

  get isCdmx(): boolean {
    return !!this.ref && CDMX_BRANCH_SLUGS.includes(this.ref.slug);
  }

  /** Porcentaje de estrellas pintadas (4.4 → 88 %). */
  get ratingPercent(): number {
    const v = this.page?.rating?.value ?? 0;
    return Math.max(0, Math.min(100, (v / 5) * 100));
  }

  ratingText(v: number): string {
    return v.toFixed(1);
  }

  private load(slug: string | null): void {
    const page = branchPageData(slug);
    const ref = branchPageRef(page?.slug);
    const view = ref ? BRANCH_VIEWS.find((v) => v.id === ref.locationId) ?? null : null;
    if (!page || !ref || !view) {
      this.router.navigateByUrl('/sucursales/', { replaceUrl: true });
      return;
    }
    this.page = page;
    this.ref = ref;
    this.view = view;
    this.address = page.addressOverride?.display || view.address;
    const place: MapPlace = {
      nombre: view.name,
      direccion: this.address,
      ciudad: view.cityLabel,
      estado: REGION_BY_ID[view.id],
      telefono: view.phones.map((p) => p.label).join(' / '),
      email: view.email,
      horarios: view.schedule,
      tipo: 'sucursal',
      lat: page.lat,
      lng: page.lng
    };
    this.mapPlaces = [place];
    this.mapSelected = null;
    this.directionsUrl = placeDirectionsUrl(place);
    this.photoSrc = page.photo
      ? BRANCH_PHOTOS_ON_R2
        ? siteAssetUrl(BRANCH_PHOTOS_DIR + page.photo.file)
        : BRANCH_PHOTOS_DIR + page.photo.file
      : '';
    const read = new Date(RATING_READ_DATE + 'T12:00:00Z');
    const ageDays = (Date.now() - read.getTime()) / 86_400_000;
    this.showRating = !!page.rating && ageDays <= RATING_MAX_AGE_DAYS;
    this.ratingReadLabel = READ_FMT.format(read);
    this.otherBranches = this.nearby(page);
    this.mainCourse.set(this.mainCourseFor(view, null));
    this.courses.set([]);
    this.editions.set([]);
    this.faqs.set(this.buildFaqs());
    this.applySeo();

    // Prerender → navegador: solo pasa la lista ya calculada (nombres, rutas y mes), no los eventos crudos
    // del API (traen datos de todas las sedes, incl. el nombre de ficha de Maps de otras ubicaciones).
    const key = makeStateKey<CourseBlock>(`etr-branch-courses:${page.slug}`);
    if (!this.isServer && this.transfer.hasKey(key)) {
      this.applyCourses(this.transfer.get(key, null as unknown as CourseBlock));
      this.transfer.remove(key);
      return;
    }
    this.eventsSource()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        if (this.page !== page) return;
        const upcoming = upcomingEvents(list || []);
        const block: CourseBlock = {
          main: this.mainCourseFor(view, upcoming),
          courses: this.venueCourses(ref, upcoming),
          editions: this.venueEditions(ref, upcoming)
        };
        this.applyCourses(block);
        if (this.isServer) this.transfer.set(key, block);
      });
  }

  /**
   * Eventos de /api/Event. Prerender: petición propia SIN caché de transferencia (así el HTML no carga la
   * respuesta cruda del API) y, si el API no responde, el snapshot local; navegador: EventService.
   */
  private eventsSource(): Observable<any[]> {
    if (!this.isServer) return this.events.getRawEvents();
    const headers = new HttpHeaders({
      Accept: 'application/json',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
    });
    return this.http.get<any[]>(apiUrl('Event'), { headers, transferCache: false }).pipe(
      map((list) => (Array.isArray(list) ? list : [])),
      catchError(() => of(this.snapshot ? this.snapshot() : []))
    );
  }

  private applyCourses(block: CourseBlock | null): void {
    if (!block) return;
    this.mainCourse.set(block.main);
    this.courses.set(block.courses || []);
    this.editions.set(block.editions || []);
    this.faqs.set(this.buildFaqs());
  }

  /** Curso principal de la sede (CDMX → /curso-de-barista-cdmx/). Si estuviera noindex, el nacional. */
  private mainCourseFor(view: BranchView, upcoming: any[] | null): CourseLink | null {
    const path = view.coursesPath;
    if (!path) return null;
    const ind = cityPageIndexing(path, upcoming);
    if (ind && (!ind.index || (ind.canonical && withSlash(ind.canonical) !== withSlash(path)))) {
      const national = nationalCoursePath(MAIN_BASE);
      return national ? { label: 'Formación barista', path: withSlash(national), note: 'Curso principal' } : null;
    }
    const label = withSlash(path) === CDMX_MAIN_PATH ? 'Curso de barista en CDMX' : `Taller básico para baristas en ${this.ref?.short}`;
    return { label, path: withSlash(path), note: 'Curso principal' };
  }

  /** Cursos por sede indexables (misma regla que el sitemap: listable). */
  private venueCourses(ref: BranchPageRef, upcoming: any[]): CourseLink[] {
    const main = withSlash(this.view?.coursesPath || '');
    const out: CourseLink[] = [];
    const listable = (p: string) =>
      !PRIMARY_REDIRECTS[p] && !CANONICAL_OVERRIDES[p] && cityPageIndexing(p, upcoming)?.inSitemap !== false;
    for (const c of CITY_COURSES) {
      if (c.base === MAIN_BASE) continue;
      const p = `/${c.base}-en-${ref.slug}`;
      if (!LEGACY_COURSE_PATH_SET.has(p) || !listable(p) || withSlash(p) === main) continue;
      out.push({ label: c.crumb, path: withSlash(p) });
    }
    const emp = EMPRENDE_BRANCHES.find((b) => branchPageRef(b.citySlug)?.slug === ref.slug);
    if (emp) {
      const p = `/${EMPRENDE_PATH}-en-${emp.citySlug}`;
      if (listable(p)) out.unshift({ label: EMPRENDE_LABEL, path: withSlash(p) });
    }
    return out;
  }

  /** Ediciones con fecha próximas en esta sede (nombre + mes), sin precios. */
  private venueEditions(ref: BranchPageRef, upcoming: any[]): EditionLink[] {
    const seen = new Set<string>();
    return upcoming
      .filter((e) => Number(e?.locationId ?? e?.location?.id) === ref.locationId)
      .sort((a, b) => String(a?.start || '').localeCompare(String(b?.start || '')))
      .flatMap((e) => {
        const slug = this.events.slugOf(e);
        const d = new Date(e?.start || '');
        if (!slug || seen.has(slug) || isNaN(d.getTime())) return [];
        seen.add(slug);
        const month = MONTH_FMT.format(d).replace(' de ', ' ');
        return [{ title: cleanEventTitle(e?.title), month: month.charAt(0).toUpperCase() + month.slice(1), path: `/cursos-y-talleres/${slug}/` }];
      })
      .filter((e) => !!e.title);
  }

  /** CDMX: las otras dos sedes de CDMX. Resto: las 3 más cercanas. */
  private nearby(page: BranchPageData): OtherBranch[] {
    const cdmx = CDMX_BRANCH_SLUGS.includes(page.slug);
    const others = BRANCH_PAGES.filter((b) => b.slug !== page.slug);
    const picked = cdmx
      ? others.filter((b) => CDMX_BRANCH_SLUGS.includes(b.slug))
      : [...others].sort((a, b) => distanceKm(page, a) - distanceKm(page, b)).slice(0, 3);
    return picked.map((b) => ({
      name: BRANCH_PAGE_REFS.find((r) => r.slug === b.slug)?.name || b.h1,
      lead: b.lead,
      path: branchPagePath(b.slug)
    }));
  }

  private buildFaqs(): Faq[] {
    const ref = this.ref;
    const view = this.view;
    if (!ref || !view) return [];
    const name = ref.name;
    const out: Faq[] = [{ q: `¿Dónde está ${name}?`, a: `La sucursal está en ${this.address}.` }];
    if (view.schedule) {
      out.push({ q: `¿Cuál es el horario de ${name}?`, a: view.schedule + '.' });
    }
    const phones = view.phones.map((p) => p.label).join(' / ');
    if (phones || view.email) {
      out.push({
        q: `¿Qué teléfono tiene ${name}?`,
        a: [phones ? `Teléfono: ${phones}.` : '', view.email ? `Correo: ${view.email}.` : ''].filter(Boolean).join(' ')
      });
    }
    const names = [this.mainCourse()?.label, ...this.courses().map((c) => c.label)].filter(Boolean);
    if (names.length) {
      out.push({
        q: `¿Hay cursos de barista en ${name}?`,
        a: `Sí, esta sucursal es sede de cursos y talleres de Café Etrusca: ${names.join(', ')}.`
      });
    }
    return out;
  }

  private applySeo(): void {
    const page = this.page;
    const ref = this.ref;
    const view = this.view;
    if (!page || !ref || !view) return;
    const path = branchPagePath(page.slug);
    const imageAbs = page.photo
      ? BRANCH_PHOTOS_ON_R2
        ? siteAssetUrl(BRANCH_PHOTOS_DIR + page.photo.file)
        : SITE_ORIGIN + BRANCH_PHOTOS_DIR + page.photo.file
      : undefined;
    const street = page.addressOverride?.street || view.location.address;
    const phone = view.phones.find((p) => p.href)?.href?.replace(/^tel:/, '');
    const hours = openingHours(view.id);
    this.seo.set({
      title: page.title,
      description: page.description,
      keywords: `${ref.name},Café Etrusca ${ref.short},sucursal Café Etrusca ${ref.short},cursos de barista ${ref.short}`,
      path,
      ogType: 'website',
      ...(imageAbs && page.photo
        ? { image: imageAbs, imageAlt: page.photo.alt, imageWidth: page.photo.width, imageHeight: page.photo.height }
        : {}),
      jsonLd: ({ origin, url }) => [
        {
          '@context': 'https://schema.org',
          '@type': ['LocalBusiness', 'Store'],
          '@id': url + '#localbusiness',
          name: ref.name,
          url,
          ...(imageAbs ? { image: imageAbs } : {}),
          parentOrganization: { '@id': origin + '/#organization' },
          address: {
            '@type': 'PostalAddress',
            streetAddress: street,
            addressLocality: LOCALITY_BY_ID[view.id] || view.cityLabel,
            addressRegion: REGION_BY_ID[view.id],
            ...(view.location.postalCode ? { postalCode: view.location.postalCode } : {}),
            addressCountry: 'MX'
          },
          geo: { '@type': 'GeoCoordinates', latitude: page.lat, longitude: page.lng },
          ...(phone ? { telephone: phone } : {}),
          ...(view.email ? { email: view.email } : {}),
          ...(hours ? { openingHoursSpecification: hours } : {}),
          hasMap: page.mapsUrl,
          sameAs: [page.mapsUrl]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: 'Sucursales', item: origin + '/sucursales/' },
            { '@type': 'ListItem', position: 3, name: ref.name, item: url }
          ]
        }
      ]
    });
  }
}
