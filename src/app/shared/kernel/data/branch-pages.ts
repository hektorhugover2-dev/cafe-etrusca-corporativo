/**
 * Páginas propias de cada sucursal: /sucursales/<slug>/ (brief 2026-11-28).
 * El slug es el mismo `venueSlug` de locations.data.ts (sede de cursos), así que las páginas de curso
 * (`<curso>-en-<slug>`, ediciones de /cursos-y-talleres/ y emprende) enlazan de regreso con este mapa.
 * Archivo chico y sin dependencias: lo usan las rutas, el sitemap, /sucursales/ y las páginas de curso.
 * Fuera a propósito: CEDIS Vallejo, CEDIS Zapopan y distribuidores (no tienen página propia).
 */
export interface BranchPageRef {
  /** venueSlug / segmento de la URL. */
  slug: string;
  /** id en /api/Location (locations.data.ts). */
  locationId: number;
  /** Nombre corto para «Sedes: Zona Rosa · Viaducto · Iztapalapa». */
  short: string;
  /** Nombre público de la sucursal (sin «Sucursal», sin «CEDIS»). */
  name: string;
}

export const BRANCH_PAGE_REFS: ReadonlyArray<BranchPageRef> = [
  { slug: 'zona-rosa-cdmx', locationId: 1, short: 'Zona Rosa', name: 'Café Etrusca Zona Rosa CDMX' },
  { slug: 'viaducto-cdmx', locationId: 3, short: 'Viaducto', name: 'Café Etrusca Viaducto CDMX' },
  { slug: 'iztapalapa-cdmx', locationId: 51, short: 'Iztapalapa', name: 'Café Etrusca Iztapalapa CDMX' },
  { slug: 'guadalajara', locationId: 13, short: 'Guadalajara', name: 'Café Etrusca Guadalajara' },
  { slug: 'leon', locationId: 11, short: 'León', name: 'Café Etrusca León' },
  { slug: 'merida', locationId: 44, short: 'Mérida', name: 'Café Etrusca Mérida' },
  { slug: 'monterrey', locationId: 9, short: 'Monterrey', name: 'Café Etrusca Monterrey' },
  { slug: 'puebla', locationId: 8, short: 'Puebla', name: 'Café Etrusca Puebla' },
  { slug: 'queretaro', locationId: 6, short: 'Querétaro', name: 'Café Etrusca Querétaro' },
  { slug: 'tijuana', locationId: 5, short: 'Tijuana', name: 'Café Etrusca Tijuana' },
  { slug: 'toluca', locationId: 4, short: 'Toluca', name: 'Café Etrusca Toluca (Metepec)' },
  { slug: 'xalapa', locationId: 2, short: 'Xalapa', name: 'Café Etrusca Xalapa' }
];

export const BRANCH_PAGE_SLUGS: ReadonlyArray<string> = BRANCH_PAGE_REFS.map((b) => b.slug);

/** Sedes CDMX del curso principal /curso-de-barista-cdmx/ (orden de /sucursales/). */
export const CDMX_BRANCH_SLUGS: ReadonlyArray<string> = ['zona-rosa-cdmx', 'viaducto-cdmx', 'iztapalapa-cdmx'];

/** Slugs de emprende que no llevan «-cdmx» (emprendiendo-…-en-iztapalapa). */
const ALIASES: Readonly<Record<string, string>> = { iztapalapa: 'iztapalapa-cdmx' };

export function branchPageRef(slug: string | null | undefined): BranchPageRef | null {
  const s = String(slug || '').trim().toLowerCase();
  const wanted = ALIASES[s] || s;
  return BRANCH_PAGE_REFS.find((b) => b.slug === wanted) || null;
}

export function branchPageRefById(locationId: number | null | undefined): BranchPageRef | null {
  return BRANCH_PAGE_REFS.find((b) => b.locationId === Number(locationId)) || null;
}

/** /sucursales/<slug>/ (con «/» final, como el canonical). */
export function branchPagePath(slug: string): string {
  return `/sucursales/${slug}/`;
}
