import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import {
  COURSE_VENUES,
  EtruscaLocation,
  locationById
} from '../../../../../shared/kernel/data/locations.data';
import { BRANCHES, DISTRIBUTORS, isHiddenFromDirectory } from '../contact-page/contacto.data';
import { SedeMapComponent } from '../../../../../shared/ui/sede-map/sede-map.component';
import { MapPlace, placeDirectionsUrl, placeLabel } from '../../../../../shared/kernel/utils/google-maps';
import { canonicalOverride, primaryPath } from '../../../../education/presentation/primary-urls';
import { ASSETS_BASE_URL, absoluteAssetUrl } from '../../../../../shared/kernel/config/assets-url';

/**
 * /sucursales/ — directorio de sucursales (B3 de la revisión SEO 2026-09-25).
 * Datos: snapshot de /api/Location (locations.data.ts). El horario sale de contacto.data.ts
 * (mismo texto que ya muestra /contacto/); si una sede no lo tiene, no se muestra.
 */
export interface BranchPhone {
  label: string;
  href: string | null;
}

export interface BranchView {
  id: number;
  anchor: string;
  name: string;
  /** Nombre público: «Sucursal Iztapalapa» → «Etrusca Iztapalapa». */
  label: string;
  cityLabel: string;
  address: string;
  phones: BranchPhone[];
  email: string;
  schedule: string;
  mapsUrl: string;
  coursesPath: string | null;
  location: EtruscaLocation;
}

/** location id → nombre en contacto.data.ts BRANCHES (fuente del horario). */
const SCHEDULE_SOURCE: Record<number, string> = {
  1: 'Sucursal Zona Rosa',
  2: 'Sucursal Xalapa',
  3: 'Sucursal Viaducto',
  4: 'Sucursal Toluca',
  5: 'Sucursal Tijuana',
  6: 'Sucursal Querétaro',
  8: 'Sucursal Puebla',
  9: 'Sucursal Monterrey',
  11: 'Sucursal León',
  13: 'Sucursal Guadalajara',
  15: 'Centro de Tostión Etrusca Vallejo',
  44: 'Sucursal Mérida',
  51: 'Sucursal Iztapalapa'
};

/** Orden de las sucursales: CDMX primero, luego por ciudad. */
const VENUE_ORDER = [1, 3, 51, 13, 11, 44, 9, 8, 6, 5, 4, 2];
const OPERATIONS_IDS = [15, 49];

/** Nombre del estado para el JSON-LD (el campo state del API trae ciudades o erratas). */
export const REGION_BY_ID: Record<number, string> = {
  1: 'CDMX', 3: 'CDMX', 51: 'CDMX', 15: 'CDMX',
  2: 'Veracruz', 4: 'Estado de México', 5: 'Baja California', 6: 'Querétaro',
  8: 'Puebla', 9: 'Nuevo León', 11: 'Guanajuato', 13: 'Jalisco', 44: 'Yucatán', 49: 'Jalisco'
};

/** Localidad para el JSON-LD. */
export const LOCALITY_BY_ID: Record<number, string> = {
  1: 'Ciudad de México', 3: 'Ciudad de México', 51: 'Ciudad de México', 15: 'Ciudad de México',
  2: 'Xalapa', 4: 'Metepec', 5: 'Tijuana', 6: 'Querétaro', 8: 'Puebla',
  9: 'San Pedro Garza García', 11: 'León', 13: 'Guadalajara', 44: 'Mérida', 49: 'Zapopan'
};

function formatPhone(raw: string): BranchPhone {
  const label = raw.trim();
  let digits = label.replace(/\D/g, '');
  if (digits.startsWith('01') && digits.length === 12) digits = digits.slice(2);
  if (digits.length !== 10) return { label, href: null };
  const pretty = /^\(/.test(label)
    ? label
    : /^(55|33|81)/.test(digits)
      ? `(${digits.slice(0, 2)}) ${digits.slice(2, 6)} ${digits.slice(6)}`
      : `(${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return { label: pretty, href: `tel:+52${digits}` };
}

/** Horarios que no están en BRANCHES: CEDIS Zapopan (id 49). Mismo formato crudo que contacto.data.ts. */
const RAW_HOURS_BY_ID: Record<number, string> = {
  49: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS'
};

function rawHoursFor(id: number): string {
  if (RAW_HOURS_BY_ID[id]) return RAW_HOURS_BY_ID[id];
  const name = SCHEDULE_SOURCE[id];
  return name ? BRANCHES.find((b) => b.nombre === name)?.horarios || '' : '';
}

function scheduleFor(id: number): string {
  const raw = rawHoursFor(id);
  const m = raw.match(/^L-V\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS\s+S[AÁ]BADO\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS$/i);
  if (!m) return raw;
  return `Lunes a viernes ${m[1]}–${m[2]} h · Sábado ${m[3]}–${m[4]} h`;
}

/** openingHoursSpecification solo si el horario tiene el formato conocido. */
export function openingHours(id: number): any[] | undefined {
  const raw = rawHoursFor(id);
  const m = raw.match(/^L-V\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS\s+S[AÁ]BADO\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS$/i);
  if (!m) return undefined;
  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: m[1],
      closes: m[2]
    },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: m[3], closes: m[4] }
  ];
}

/** Barista course of the sede, always the primary URL (CDMX sedes → /curso-de-barista-cdmx/). */
function primaryCoursesPath(venueSlug: string): string {
  const p = `/taller-basico-para-baristas-en-${venueSlug}`;
  return (canonicalOverride(p) ?? primaryPath(p)) + '/';
}

function toView(loc: EtruscaLocation): BranchView {
  return {
    id: loc.id,
    anchor: loc.venueSlug || loc.slug,
    name: loc.name,
    label: placeLabel({ nombre: loc.name }),
    cityLabel: LOCALITY_BY_ID[loc.id] || loc.city,
    address: loc.displayAddress || loc.address,
    phones: String(loc.telephone || '')
      .split('/')
      .map((p) => p.trim())
      .filter(Boolean)
      .map(formatPhone),
    email: loc.email,
    schedule: scheduleFor(loc.id),
    mapsUrl: loc.mapsUrl,
    coursesPath: loc.courseVenue && loc.venueSlug ? primaryCoursesPath(loc.venueSlug) : null,
    location: loc
  };
}

function pick(ids: number[], pool: ReadonlyArray<EtruscaLocation>): BranchView[] {
  const byId = ids.map((id) => pool.find((l) => l.id === id)).filter((l): l is EtruscaLocation => !!l);
  const rest = pool.filter((l) => !ids.includes(l.id));
  return [...byId, ...rest].map(toView);
}

export const BRANCH_VIEWS: BranchView[] = pick(VENUE_ORDER, COURSE_VENUES);
export const OPERATION_VIEWS: BranchView[] = OPERATIONS_IDS.map((id) => locationById(id))
  .filter((l): l is EtruscaLocation => !!l && !isHiddenFromDirectory(l.name))
  .map(toView);

/** Tarjeta extra (sin JSON-LD): sede de contacto.data.ts BRANCHES que no viene en locations.data.ts como tal. */
export type ExtraView = Omit<BranchView, 'location'> & { nota?: string; place: MapPlace };

/** CEDIS Vallejo: mismos datos reales que /contacto/ (BRANCHES). Centro de Tostion Vallejo (id 15) es para cursos. */
const CEDIS_SRC = BRANCHES.find((b) => b.nombre.includes('CEDIS Vallejo'));
function formatSchedule(raw: string): string {
  const m = raw.match(/^L-V\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS\s+S[A\u00c1]BADO\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+HRS$/i);
  return m ? `Lunes a viernes ${m[1]}\u2013${m[2]} h \u00b7 S\u00e1bado ${m[3]}\u2013${m[4]} h` : raw;
}
export const EXTRA_VIEWS: ExtraView[] = CEDIS_SRC
  ? [{
      id: -1,
      anchor: 'cedis-vallejo',
      name: CEDIS_SRC.nombre,
      label: placeLabel(CEDIS_SRC),
      cityLabel: CEDIS_SRC.ciudad || '',
      address: CEDIS_SRC.direccion,
      phones: String(CEDIS_SRC.telefono || '').split('/').map((p) => p.trim()).filter(Boolean).map(formatPhone),
      email: CEDIS_SRC.email || '',
      schedule: formatSchedule(CEDIS_SRC.horarios || ''),
      mapsUrl: '',
      coursesPath: null,
      nota: CEDIS_SRC.nota,
      place: { ...CEDIS_SRC, tipo: 'sucursal' } as MapPlace
    }]
  : [];

function distributorAnchor(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Distribuidores autorizados (contacto.data.ts DISTRIBUTORS). Se excluye el CEDIS Zapopan, que ya está en operaciones. */
export const DISTRIBUTOR_VIEWS: ExtraView[] = DISTRIBUTORS
  .filter((d) => d.tipo === 'distribuidor' && /^Distribuidor\b/.test(d.nombre))
  .map((src, i) => ({
    id: -100 - i,
    anchor: distributorAnchor(src.nombre),
    name: src.nombre,
    label: placeLabel(src),
    cityLabel: src.ciudad || '',
    address: src.direccion,
    phones: String(src.telefono || '').split('/').map((p) => p.trim()).filter(Boolean).map(formatPhone),
    email: src.email || '',
    schedule: '',
    mapsUrl: '',
    coursesPath: null,
    place: { ...src, horarios: undefined }
  }));

@Component({
  selector: 'app-branches-page',
  standalone: true,
  imports: [CommonModule, RouterLink, SedeMapComponent],
  templateUrl: './branches-page.component.html',
  styleUrl: './branches-page.component.scss'
})
export class BranchesPageComponent implements OnInit {
  private seo = inject(SeoService);
  private doc = inject(DOCUMENT);
  private route = inject(ActivatedRoute);
  /** /distribuidores/ muestra primero a los distribuidores; /sucursales/ conserva el orden actual. */
  readonly distributorsFirst = signal(this.route.snapshot.data['directoryFocus'] === 'distribuidores');

  readonly branches = BRANCH_VIEWS;
  readonly operations = OPERATION_VIEWS;
  readonly extras = EXTRA_VIEWS;
  readonly distributors = DISTRIBUTOR_VIEWS;
  readonly distributorMapPlaces: MapPlace[] = DISTRIBUTOR_VIEWS.map((d) => d.place);
  distMapSelected: MapPlace | null = null;

  /** Sedes del mapa de Google (mismo componente que el home y /contacto); un MapPlace por tarjeta. */
  private readonly placeById = new Map<number, MapPlace>(
    [...BRANCH_VIEWS, ...OPERATION_VIEWS].map((b) => [
      b.id,
      {
        nombre: b.name,
        direccion: b.address,
        ciudad: b.cityLabel,
        estado: REGION_BY_ID[b.id],
        telefono: b.phones.map((p) => p.label).join(' / '),
        email: b.email,
        horarios: b.schedule
      } as MapPlace
    ])
  );
  readonly mapPlaces: MapPlace[] = [...this.placeById.values(), ...EXTRA_VIEWS.map((e) => e.place)];
  mapSelected: MapPlace | null = null;

  /** «Ver en el mapa»: cambia la sede del mapa y sube a él (solo se ejecuta tras un clic en el navegador). */
  showOnMap(b: BranchView | ExtraView): void {
    if (this.distributors.some((d) => d.id === b.id)) {
      this.distMapSelected = 'place' in b ? b.place : null;
      this.doc.getElementById('br-mapa-dist')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    this.mapSelected = ('place' in b ? b.place : this.placeById.get(b.id)) ?? null;
    this.doc.getElementById('br-mapa')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /** «Cómo llegar»: https://www.google.com/maps/dir/?api=1&destination=<nombre, dirección completa>. */
  directionsUrl(b: BranchView | ExtraView): string {
    const p = 'place' in b ? b.place : this.placeById.get(b.id);
    return p ? placeDirectionsUrl(p) : b.mapsUrl;
  }

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      this.distributorsFirst.set(d['directoryFocus'] === 'distribuidores');
      this.applySeo();
    });
  }

  private applySeo(): void {
    const distFirst = this.distributorsFirst();
    const branchCount = this.branches.length;
    const distCount = this.distributors.length;
    const title = distFirst
      ? 'Distribuidores Café Etrusca | Direcciones y teléfonos'
      : 'Sucursales Café Etrusca en México | Direcciones y teléfonos';
    const description = distFirst
      ? `Los ${distCount} distribuidores autorizados de Café Etrusca: dirección, teléfono, correo y cómo llegar ` +
        'en CDMX, Estado de México, Sinaloa, Chihuahua, Baja California Sur y más.'
      : `Las ${branchCount} sucursales de Café Etrusca: dirección, teléfono, correo, horario y cómo llegar ` +
        'en CDMX, Guadalajara, Monterrey, Puebla, Querétaro, León, Mérida y más.';
    const keywords = distFirst
      ? 'distribuidores Café Etrusca,distribuidores autorizados Café Etrusca,Café Etrusca México'
      : 'sucursales Café Etrusca,Café Etrusca cerca de mí,tienda insumos cafetería,Café Etrusca CDMX,Café Etrusca Guadalajara,Café Etrusca Monterrey';
    const all = [...this.branches, ...this.operations];
    const pageName = distFirst ? 'Distribuidores Café Etrusca' : 'Sucursales Café Etrusca';
    const crumbName = distFirst ? 'Distribuidores' : 'Sucursales';
    const listForPage = distFirst ? this.distributors : all;

    this.seo.set({
      title,
      description,
      keywords,
      path: distFirst ? '/distribuidores/' : '/sucursales/',
      ogType: 'website',
      jsonLd: ({ origin, url }) => [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          '@id': url + '#webpage',
          name: pageName,
          url,
          description,
          isPartOf: { '@id': origin + '/#website' },
          about: { '@id': origin + '/#organization' },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: listForPage.length,
            itemListElement: listForPage.map((b, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: { '@id': `${url}#${b.anchor}` }
            }))
          }
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: crumbName, item: url }
          ]
        },
        ...(distFirst ? [] : all.map((b) => {
          const loc = b.location;
          const lat = Number(loc.latitude);
          const lng = Number(loc.longitude);
          const phone = b.phones.find((p) => p.href);
          const node: Record<string, any> = {
            '@context': 'https://schema.org',
            '@type': 'LocalBusiness',
            '@id': `${url}#${b.anchor}`,
            name: `Café Etrusca ${b.name}`,
            url: `${url}#${b.anchor}`,
            image: absoluteAssetUrl('images/logo-etrusca.webp'),
            parentOrganization: { '@id': origin + '/#organization' },
            address: {
              '@type': 'PostalAddress',
              streetAddress: loc.address,
              addressLocality: LOCALITY_BY_ID[loc.id] || loc.city,
              addressRegion: REGION_BY_ID[loc.id] || undefined,
              postalCode: loc.postalCode || undefined,
              addressCountry: 'MX'
            }
          };
          if (phone?.href) node['telephone'] = phone.href.replace('tel:', '');
          if (b.email) node['email'] = b.email;
          if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
            node['geo'] = { '@type': 'GeoCoordinates', latitude: lat, longitude: lng };
          }
          if (b.mapsUrl) node['hasMap'] = b.mapsUrl;
          const hours = openingHours(loc.id);
          if (hours) node['openingHoursSpecification'] = hours;
          return node;
        })),
        ...this.distributors.map((b) => {
          const p = b.place;
          const phone = b.phones.find((ph) => ph.href);
          const node: Record<string, any> = {
            '@context': 'https://schema.org',
            '@type': 'LocalBusiness',
            '@id': `${url}#${b.anchor}`,
            name: `Café Etrusca ${b.name}`,
            url: `${url}#${b.anchor}`,
            image: absoluteAssetUrl('images/logo-etrusca.webp'),
            parentOrganization: { '@id': origin + '/#organization' },
            address: {
              '@type': 'PostalAddress',
              streetAddress: b.address,
              addressLocality: p.ciudad || b.cityLabel || undefined,
              addressRegion: p.estado || undefined,
              addressCountry: 'MX'
            }
          };
          if (phone?.href) node['telephone'] = phone.href.replace('tel:', '');
          if (b.email) node['email'] = b.email;
          if (Number.isFinite(p.lat) && Number.isFinite(p.lng) && p.lat && p.lng) {
            node['geo'] = { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng };
          }
          return node;
        })
      ]
    });
  }
}
