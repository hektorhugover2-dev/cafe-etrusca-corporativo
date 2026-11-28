import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import { absoluteAssetUrl } from '../../../../../shared/kernel/config/assets-url';
import { SedeMapComponent } from '../../../../../shared/ui/sede-map/sede-map.component';
import { MapPlace, placeDirectionsUrl } from '../../../../../shared/kernel/utils/google-maps';
import {
  DistributorPageRef,
  distributorPagePath,
  distributorPageRef
} from '../../../../../shared/kernel/data/distributor-pages';
import { DISTRIBUTOR_VIEWS, ExtraView } from '../branches-page/branches-page.component';

/**
 * /distribuidores/<slug>/ — página propia de cada distribuidor autorizado (Héctor, 28 nov 2026).
 * Contenido: SOLO nombre, dirección, teléfonos y correo tal cual los muestra /distribuidores/ (DISTRIBUTOR_VIEWS,
 * fuente contacto.data.ts → DISTRIBUTORS) + mapa y «Cómo llegar». Sin horario, WhatsApp, fotos, opiniones, cursos,
 * talleres, precios, promociones ni stock. Schema: LocalBusiness + BreadcrumbList (sin AggregateRating/Review).
 * Prerender: app.routes.server.ts (getPrerenderParams con los 13 slugs).
 */
@Component({
  selector: 'app-distributor-detail-page',
  standalone: true,
  imports: [RouterLink, SedeMapComponent],
  templateUrl: './distributor-detail-page.component.html',
  styleUrl: './distributor-detail-page.component.scss'
})
export class DistributorDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private seo = inject(SeoService);
  private destroyRef = inject(DestroyRef);

  ref: DistributorPageRef | null = null;
  view: ExtraView | null = null;
  mapPlaces: MapPlace[] = [];
  mapSelected: MapPlace | null = null;
  directionsUrl = '';
  /** «Distribuidor autorizado de Café Etrusca en {ciudad}[, {estado}].» */
  lead = '';

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((pm) => this.load(pm.get('slug')));
  }

  /** Nombre de la ficha con la marca: «Café Etrusca Distribuidor Los Mochis» (igual que el JSON-LD de /distribuidores/). */
  get fullName(): string {
    return this.view ? `Café Etrusca ${this.view.name}` : '';
  }

  private load(slug: string | null): void {
    const ref = distributorPageRef(slug);
    const view = ref ? DISTRIBUTOR_VIEWS.find((v) => v.name === ref.name) ?? null : null;
    if (!ref || !view) {
      this.router.navigateByUrl('/distribuidores/', { replaceUrl: true });
      return;
    }
    this.ref = ref;
    this.view = view;
    this.mapPlaces = [view.place];
    this.mapSelected = null;
    this.directionsUrl = placeDirectionsUrl(view.place);
    this.lead = `Distribuidor autorizado de Café Etrusca en ${this.where(view)}.`;
    this.applySeo();
  }

  /** Ciudad (y estado si aporta): «Delicias, Chihuahua», «Tlalnepantla, Estado de México», «Ciudad de México». */
  private where(view: ExtraView): string {
    const city = (view.place.ciudad || view.cityLabel || '').trim();
    const state = (view.place.estado || '').trim();
    const same = city.toLowerCase() === state.toLowerCase();
    const cdmx = state === 'CDMX' && city === 'Ciudad de México';
    return state && !same && !cdmx ? `${city}, ${state}` : city;
  }

  private applySeo(): void {
    const ref = this.ref;
    const view = this.view;
    if (!ref || !view) return;
    const place = view.place;
    const phones = view.phones.map((p) => p.href?.replace(/^tel:/, '')).filter((p): p is string => !!p);
    const where = this.where(view);
    this.seo.set({
      title: `${this.fullName}: dirección y teléfono`,
      description:
        `${view.name} de Café Etrusca en ${where}: dirección, teléfono${view.email ? ', correo' : ''} y cómo llegar.`,
      keywords: `${view.name},Café Etrusca ${view.name.replace(/^Distribuidor\s+/, '')},distribuidor autorizado Café Etrusca`,
      path: distributorPagePath(ref.slug),
      ogType: 'website',
      jsonLd: ({ origin, url }) => [
        {
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          '@id': url + '#localbusiness',
          name: this.fullName,
          url,
          image: absoluteAssetUrl('images/logo-etrusca.webp'),
          parentOrganization: { '@id': origin + '/#organization' },
          address: {
            '@type': 'PostalAddress',
            streetAddress: view.address,
            addressLocality: place.ciudad || view.cityLabel || undefined,
            addressRegion: place.estado || undefined,
            addressCountry: 'MX'
          },
          ...(Number.isFinite(place.lat) && Number.isFinite(place.lng) && place.lat && place.lng
            ? { geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng } }
            : {}),
          ...(phones.length ? { telephone: phones.length === 1 ? phones[0] : phones } : {}),
          ...(view.email ? { email: view.email } : {})
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: 'Distribuidores', item: origin + '/distribuidores/' },
            { '@type': 'ListItem', position: 3, name: this.fullName, item: url }
          ]
        }
      ]
    });
  }
}
