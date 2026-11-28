/**
 * Páginas propias de cada distribuidor: /distribuidores/<slug>/ (Héctor, 28 nov 2026).
 * Archivo chico y sin dependencias: lo usan las rutas, el sitemap, el prerender y /distribuidores/ (Opción A).
 * `name` es el nombre exacto de la ficha en contacto.data.ts (DISTRIBUTORS) y en /distribuidores/; no se renombra
 * ninguno (Chihuahua, Coyoacán y Los Cabos van como están). Fuera a propósito: CEDIS Zapopan y las sucursales.
 */
export interface DistributorPageRef {
  /** Segmento de la URL. */
  slug: string;
  /** Nombre exacto de la ficha («Distribuidor Los Mochis»). */
  name: string;
}

export const DISTRIBUTOR_PAGE_REFS: ReadonlyArray<DistributorPageRef> = [
  { slug: 'los-mochis', name: 'Distribuidor Los Mochis' },
  { slug: 'chihuahua', name: 'Distribuidor Chihuahua' },
  { slug: 'coyoacan', name: 'Distribuidor Coyoacán' },
  { slug: 'satelite', name: 'Distribuidor Satélite' },
  { slug: 'del-valle', name: 'Distribuidor Del Valle' },
  { slug: 'naucalpan', name: 'Distribuidor Naucalpan' },
  { slug: 'coapa', name: 'Distribuidor Coapa' },
  { slug: 'revolucion', name: 'Distribuidor Revolución' },
  { slug: 'aguascalientes', name: 'Distribuidor Aguascalientes' },
  { slug: 'la-paz', name: 'Distribuidor La Paz' },
  { slug: 'los-cabos', name: 'Distribuidor Los Cabos' },
  { slug: 'pachuca', name: 'Distribuidor Pachuca' },
  { slug: 'san-luis-potosi', name: 'Distribuidor San Luis Potosí' }
];

export const DISTRIBUTOR_PAGE_SLUGS: ReadonlyArray<string> = DISTRIBUTOR_PAGE_REFS.map((d) => d.slug);

/** lastmod del sitemap para estas páginas. */
export const DISTRIBUTOR_PAGES_LASTMOD = '2026-11-28';

export function distributorPageRef(slug: string | null | undefined): DistributorPageRef | null {
  const s = String(slug || '').trim().toLowerCase();
  return DISTRIBUTOR_PAGE_REFS.find((d) => d.slug === s) || null;
}

export function distributorPageRefByName(name: string | null | undefined): DistributorPageRef | null {
  const n = String(name || '').trim();
  return DISTRIBUTOR_PAGE_REFS.find((d) => d.name === n) || null;
}

/** /distribuidores/<slug>/ (con «/» final, como el canonical). */
export function distributorPagePath(slug: string): string {
  return `/distribuidores/${slug}/`;
}
