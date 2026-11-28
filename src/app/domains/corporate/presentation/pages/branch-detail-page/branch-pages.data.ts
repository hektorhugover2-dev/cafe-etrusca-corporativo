/**
 * Datos propios de cada página /sucursales/<slug>/ (brief 2026-11-28 + indicaciones de Héctor del 28 nov).
 * Dirección, teléfonos, correo y horario NO van aquí: salen de los mismos datos de /sucursales/
 * (BRANCH_VIEWS → locations.data.ts y contacto.data.ts). Aquí solo: título/meta/H1, texto de apertura,
 * liga y pin de Google Maps, foto y calificación de Maps.
 *
 * - mapsUrl / lat / lng: ficha de Google Maps resuelta el 28 nov 2026. Zona Rosa, Viaducto, Guadalajara,
 *   Querétaro y Mérida: ligas que dio Héctor; el resto: la liga que ya usa /sucursales/ (mapsSource).
 * - photo: archivos locales en public/assets/images/sucursales/ (R2 pendiente del OK de Héctor; ver
 *   BRANCH_PHOTOS_ON_R2). Sin foto de fachada confirmada (León, Xalapa, Mérida): null → no se pinta nada.
 * - rating: calificación y número de calificaciones leídos en Google Maps (RATING_READ_DATE). Solo se pintan
 *   en la página (nunca AggregateRating/Review en el schema) y se ocultan solos si el dato tiene más de
 *   RATING_MAX_AGE_DAYS días al construir.
 * - Mérida: se presenta como sucursal «Café Etrusca Mérida» en todo (H1, título, meta, texto y JSON-LD).
 * - addressOverride: solo si Héctor pide una dirección distinta a la de /sucursales/ (hoy ninguna; la de Mérida con
 *   «Bodega 2» queda pendiente de su decisión porque /sucursales/ muestra «Av. Maquiladoras 501, Col 27…»).
 */
export interface BranchPhoto {
  /** Nombre del archivo en /assets/images/sucursales/. */
  file: string;
  width: number;
  height: number;
  alt: string;
  /** maps = foto de la ficha de Google Maps; api = imagen de /api/Location. */
  kind: 'maps' | 'api';
  /** De dónde salió (ficha de Maps o API), para el registro. */
  source: string;
}

export interface BranchPageData {
  slug: string;
  title: string;
  description: string;
  h1: string;
  /** Línea bajo el H1: «Sucursal en {colonia}, {ciudad}». */
  lead: string;
  /** Texto de apertura propio de la ciudad (datos reales, sin frases repetidas). */
  intro: string;
  /** Dirección distinta a la de /sucursales/ (hoy no se usa en ninguna sucursal). */
  addressOverride?: { display: string; street: string };
  mapsUrl: string;
  mapsSource: 'hector_explicit' | 'repo_sucursales';
  lat: number;
  lng: number;
  photo: BranchPhoto | null;
  rating: { value: number; count: number } | null;
}

/** false: las fotos se sirven desde public/ del propio sitio. true: desde el CDN de R2 (tras subirlas). */
export const BRANCH_PHOTOS_ON_R2 = true;
export const BRANCH_PHOTOS_DIR = '/assets/images/sucursales/';

/** Fecha en que se leyeron las calificaciones de Google Maps (YYYY-MM-DD). */
export const RATING_READ_DATE = '2026-11-28';
export const RATING_MAX_AGE_DAYS = 30;

/** Fecha de publicación de las páginas (lastmod del sitemap). */
export const BRANCH_PAGES_LASTMOD = '2026-11-28';

export const BRANCH_PAGES: ReadonlyArray<BranchPageData> = [
  {
    slug: 'zona-rosa-cdmx',
    title: 'Café Etrusca Zona Rosa CDMX: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Zona Rosa CDMX en Liverpool 91, Juárez. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Zona Rosa CDMX',
    lead: 'Sucursal en la colonia Juárez (Zona Rosa), Ciudad de México',
    intro: 'Café Etrusca Zona Rosa está en la calle Liverpool 91, en la colonia Juárez de la alcaldía Cuauhtémoc. Es la única de nuestras sucursales que abre el sábado hasta las 18:00 h y una de las tres sedes de cursos para baristas en la Ciudad de México.',
    mapsUrl: 'https://maps.app.goo.gl/kJ2b3wryxACPtkCM9',
    mapsSource: 'hector_explicit',
    lat: 19.4258078,
    lng: -99.1614076,
    photo: { file: 'sucursal-cafe-etrusca-zona-rosa-cdmx-fachada.webp', width: 1000, height: 1000, alt: 'Fachada de Café Etrusca Zona Rosa CDMX', kind: 'maps', source: 'https://maps.app.goo.gl/kJ2b3wryxACPtkCM9' },
    rating: { value: 4.4, count: 290 },
  },
  {
    slug: 'viaducto-cdmx',
    title: 'Café Etrusca Viaducto CDMX: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Viaducto CDMX en Miguel Ángel 2-A, Moderna. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Viaducto CDMX',
    lead: 'Sucursal en la colonia Moderna, Benito Juárez, Ciudad de México',
    intro: 'Café Etrusca Viaducto está en Miguel Ángel 2-A, en la colonia Moderna de la alcaldía Benito Juárez, y es una de las tres sedes de cursos para baristas de Café Etrusca en la Ciudad de México.',
    mapsUrl: 'https://maps.app.goo.gl/Xt2cZgxo3TXRfg7V8',
    mapsSource: 'hector_explicit',
    lat: 19.3988346,
    lng: -99.1346557,
    photo: { file: 'sucursal-cafe-etrusca-viaducto-cdmx-fachada.webp', width: 676, height: 1200, alt: 'Fachada de Café Etrusca Viaducto CDMX', kind: 'maps', source: 'https://maps.app.goo.gl/Xt2cZgxo3TXRfg7V8' },
    rating: { value: 4.2, count: 149 },
  },
  {
    slug: 'iztapalapa-cdmx',
    title: 'Café Etrusca Iztapalapa CDMX: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Iztapalapa CDMX en Porfirio Díaz 113, San Lucas. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Iztapalapa CDMX',
    lead: 'Sucursal en San Lucas, Iztapalapa, Ciudad de México',
    intro: 'Café Etrusca Iztapalapa está en Porfirio Díaz 113, en San Lucas, alcaldía Iztapalapa. Comparte con Zona Rosa y Viaducto el curso de barista de la Ciudad de México.',
    mapsUrl: 'https://maps.app.goo.gl/3C1WrSqZJ2hcKwhe6',
    mapsSource: 'repo_sucursales',
    lat: 19.3585642,
    lng: -99.0948396,
    photo: { file: 'sucursal-cafe-etrusca-iztapalapa-cdmx-fachada.webp', width: 900, height: 1200, alt: 'Fachada de Café Etrusca Iztapalapa CDMX', kind: 'maps', source: 'https://maps.app.goo.gl/3C1WrSqZJ2hcKwhe6' },
    rating: { value: 4.8, count: 23 },
  },
  {
    slug: 'guadalajara',
    title: 'Café Etrusca Guadalajara: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Guadalajara en Av. Niños Héroes 2161, Americana. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Guadalajara',
    lead: 'Sucursal en la colonia Americana, Guadalajara, Jalisco',
    intro: 'Café Etrusca Guadalajara (GDL) está en Av. Niños Héroes 2161, en la colonia Americana, y es la sede del taller básico para baristas de Café Etrusca en Jalisco.',
    mapsUrl: 'https://maps.app.goo.gl/ZxbGbW2j8zLK34vo7',
    mapsSource: 'hector_explicit',
    lat: 20.6665875,
    lng: -103.3721858,
    photo: { file: 'sucursal-cafe-etrusca-guadalajara-fachada.webp', width: 675, height: 1200, alt: 'Fachada de Café Etrusca Guadalajara', kind: 'maps', source: 'https://maps.app.goo.gl/ZxbGbW2j8zLK34vo7' },
    rating: { value: 4.5, count: 266 },
  },
  {
    slug: 'leon',
    title: 'Café Etrusca León: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca León en Plaza San Rafael, Torres Landa 1005. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca León',
    lead: 'Sucursal en Plaza San Rafael, León, Guanajuato',
    intro: 'Café Etrusca León está en el Local E de Plaza San Rafael, sobre el bulevar Juan José Torres Landa Oriente 1005, y es la sede del taller básico para baristas de Café Etrusca en Guanajuato.',
    mapsUrl: 'https://maps.app.goo.gl/1ffgAw8aeMjxuk2r9',
    mapsSource: 'repo_sucursales',
    lat: 21.0996994,
    lng: -101.6696586,
    photo: null,
    rating: { value: 4.3, count: 65 },
  },
  {
    slug: 'merida',
    title: 'Café Etrusca Mérida: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Mérida en Av. Maquiladoras 501. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Mérida',
    lead: 'Sucursal en Mérida, Yucatán',
    intro: 'Café Etrusca Mérida está en Av. Maquiladoras 501, en Mérida, y es la sede del taller básico para baristas de Café Etrusca en Yucatán.',
    mapsUrl: 'https://maps.app.goo.gl/nXSyx4kgX3pcepRZA',
    mapsSource: 'hector_explicit',
    lat: 21.0558076,
    lng: -89.6426306,
    photo: null,
    rating: { value: 4.7, count: 49 },
  },
  {
    slug: 'monterrey',
    title: 'Café Etrusca Monterrey: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Monterrey en Los Mezquites, Av. Vasconcelos 501. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Monterrey (San Pedro Garza García)',
    lead: 'Sucursal en San Pedro Garza García, Nuevo León',
    intro: 'Café Etrusca Monterrey (MTY) está en el centro comercial Los Mezquites, Av. Vasconcelos 501, esquina con Zaragoza, en San Pedro Garza García, y es la sede del taller básico para baristas en Nuevo León.',
    mapsUrl: 'https://maps.app.goo.gl/HJGtJm87HdV6S3G66',
    mapsSource: 'repo_sucursales',
    lat: 25.6614018,
    lng: -100.3996031,
    photo: { file: 'sucursal-cafe-etrusca-monterrey.webp', width: 408, height: 544, alt: 'Interior de Café Etrusca Monterrey', kind: 'api', source: '/api/Location (id 9) image' },
    rating: { value: 4.4, count: 74 },
  },
  {
    slug: 'puebla',
    title: 'Café Etrusca Puebla: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Puebla en Blvd. Atlixco 1520, La Paz. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Puebla',
    lead: 'Sucursal en la colonia La Paz, Puebla',
    intro: 'Café Etrusca Puebla está en el Local 1 de Boulevard Atlixco 1520, en la colonia La Paz, y es la sede del taller básico para baristas de Café Etrusca en Puebla.',
    mapsUrl: 'https://maps.app.goo.gl/FdHRpQoNbDXj8CQV6',
    mapsSource: 'repo_sucursales',
    lat: 19.0512394,
    lng: -98.2263899,
    photo: { file: 'sucursal-cafe-etrusca-puebla.webp', width: 408, height: 306, alt: 'Interior de Café Etrusca Puebla', kind: 'api', source: '/api/Location (id 8) image' },
    rating: { value: 4.0, count: 152 },
  },
  {
    slug: 'queretaro',
    title: 'Café Etrusca Querétaro: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Querétaro en Tecnológico Sur 10, Niños Héroes. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Querétaro',
    lead: 'Sucursal en la colonia Niños Héroes, Querétaro',
    intro: 'Café Etrusca Querétaro está en Av. Tecnológico Sur 10, en la colonia Niños Héroes, y es la sede del taller básico para baristas de Café Etrusca en Querétaro.',
    mapsUrl: 'https://maps.app.goo.gl/UTTzPcECeNYLyCsp7',
    mapsSource: 'hector_explicit',
    lat: 20.5868639,
    lng: -100.4033495,
    photo: { file: 'sucursal-cafe-etrusca-queretaro.webp', width: 408, height: 306, alt: 'Productos en Café Etrusca Querétaro', kind: 'api', source: '/api/Location (id 6) image' },
    rating: { value: 4.5, count: 391 },
  },
  {
    slug: 'tijuana',
    title: 'Café Etrusca Tijuana: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Tijuana en Plaza Ximena, Díaz Ordaz 13601. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Tijuana',
    lead: 'Sucursal en Plaza Ximena, Tijuana, Baja California',
    intro: 'Café Etrusca Tijuana está en el Local 5 de Plaza Ximena, sobre el bulevar Díaz Ordaz 13601, colonia López Lucio, y es la sede del taller básico para baristas de Café Etrusca en Baja California.',
    mapsUrl: 'https://maps.app.goo.gl/DC5dGUDc1Q8A9oSE9',
    mapsSource: 'repo_sucursales',
    lat: 32.505926,
    lng: -116.9792797,
    photo: { file: 'sucursal-cafe-etrusca-tijuana.webp', width: 426, height: 240, alt: 'Productos en Café Etrusca Tijuana', kind: 'api', source: '/api/Location (id 5) image' },
    rating: { value: 4.3, count: 63 },
  },
  {
    slug: 'toluca',
    title: 'Café Etrusca Toluca (Metepec): dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Toluca (Metepec) en Pedro Ascencio 529, Metepec. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Toluca (Metepec)',
    lead: 'Sucursal en el Barrio de Santa Cruz, Metepec, Estado de México',
    intro: 'Café Etrusca Toluca está en Metepec: calle Pedro Ascencio 529, edificio 2, local 1, en el Barrio de Santa Cruz. Es la sucursal de Café Etrusca para Toluca y Metepec, y la sede del taller básico para baristas en el Estado de México.',
    mapsUrl: 'https://maps.app.goo.gl/4ovK9DNFWHkvjweT7',
    mapsSource: 'repo_sucursales',
    lat: 19.2548221,
    lng: -99.6148027,
    photo: { file: 'sucursal-cafe-etrusca-toluca-metepec-fachada.webp', width: 720, height: 540, alt: 'Fachada de Café Etrusca Toluca (Metepec)', kind: 'maps', source: 'https://maps.app.goo.gl/4ovK9DNFWHkvjweT7' },
    rating: { value: 4.2, count: 161 },
  },
  {
    slug: 'xalapa',
    title: 'Café Etrusca Xalapa: dirección, horario y teléfono',
    description: 'Sucursal Café Etrusca Xalapa en Plaza del Teatro, Ignacio de la Llave 35. Horario, teléfonos, cómo llegar y cursos de barista en esta sede.',
    h1: 'Café Etrusca Xalapa',
    lead: 'Sucursal en Plaza del Teatro, Xalapa, Veracruz',
    intro: 'Café Etrusca Xalapa está en el Local 5 de Plaza del Teatro, Av. Ignacio de la Llave 35, colonia Guadalupe Rodríguez, y es la sede del taller básico para baristas de Café Etrusca en Veracruz.',
    mapsUrl: 'https://maps.app.goo.gl/jaBESaBKJCgu1ZTp9',
    mapsSource: 'repo_sucursales',
    lat: 19.5306029,
    lng: -96.9341874,
    photo: null,
    rating: { value: 4.5, count: 111 },
  }
];

export function branchPageData(slug: string | null | undefined): BranchPageData | null {
  const s = String(slug || '').trim().toLowerCase();
  return BRANCH_PAGES.find((b) => b.slug === s) || null;
}
