import { catalogByCourseSlug, daysLabel, hoursLabel } from '../../../shared/kernel/data/course-catalog.data';
import { ASSETS_BASE_URL } from '../../../shared/kernel/config/assets-url';

export type EduKind = 'cursos' | 'experiencias' | 'talleres' | 'sesiones';

export interface EduCategory {
  slug: EduKind;
  label: string;
  navLabel: string;
  title: string;
  subtitle: string;
  body: string;
  icon: string;
  tone: 'lime' | 'sand' | 'cream' | 'yellow';
  heroImage: string;
  stats: { label: string; value: string; hint?: string }[];
}

export interface CourseDate {
  days: string;
  month: string;
  branch: string;
  duration: string;
  hours: string;
  start?: string;
  end?: string;
  email?: string;
  telephone?: string;
  mapUrl?: string;
  mapEmbed?: string;
  locationName?: string;
  categoryName?: string;
  emailBarista?: string;
  /** Event detail page (/cursos-y-talleres/<slug>) when the date comes from /api/Event. */
  eventPath?: string;
}

export interface Course {
  id: number | null;
  slug: string;
  kind: EduKind;
  kicker: string;
  title: string;
  summary: string;
  duration: string;
  hours: string;
  schedule: string;
  image: string;
  banner: string;
  /** true = fuera de los listados (hub, menú, sitemap). La página de detalle sigue disponible por URL. */
  hidden?: boolean;
  ideal?: string;
  highlights: { title: string; text: string }[];
  synopsis: string;
  syllabus: { title: string; text: string }[];
  learn: string[];
  audience: string[];
  includes: string[];
  quote?: { text: string; name: string; place: string };
  dates: CourseDate[];
  /** Clave SAP (course-catalog.data.ts); set for courses in the official table. */
  clave?: string;
  /** Official price in MXN (course-catalog.data.ts). */
  price?: number;
  // NUEVO: Agregamos el objeto SEO
  seo?: {
    title: string;
    description: string;
    keywords: string;
  };
}

const INCLUDES_BASE = [
  'Material de apoyo',
  'Prácticas guiadas',
  'Diploma de participación',
  'Uso de equipos profesionales',
  'Acompañamiento del instructor'
];

/** Sesiones sabatinas: no incluyen prácticas guiadas ni diploma (a diferencia de cursos y talleres). */
const INCLUDES_SESIONES = [
  'Material de apoyo',
  'Uso de equipos profesionales',
  'Acompañamiento del instructor'
];

/** Experiencias: no incluyen diploma (a diferencia de cursos y talleres). */
const INCLUDES_EXPERIENCIAS = [
  'Material de apoyo',
  'Prácticas guiadas',
  'Uso de equipos profesionales',
  'Acompañamiento del instructor'
];

// Course dates come ONLY from /api/Event (live in the browser; public/data/events.json snapshot
// while prerendering). The old sample arrays (June/July "Viaducto / Zona Rosa / Vallejo") were removed.

export const EDU_NAV: EduCategory[] = [
  {
    slug: 'cursos',
    label: 'Cursos',
    navLabel: 'Cursos',
    title: 'Nuestros cursos',
    subtitle: 'Formación completa para quienes quieren construir bases sólidas, profesionalizarse y llevar su pasión por el café al siguiente nivel.',
    body: 'Formación completa para quienes quieren construir bases sólidas, profesionalizarse y llevar su pasión por el café al siguiente nivel.',
    icon: `${ASSETS_BASE_URL}/images/educacion/icon-cursos.webp`,
    tone: 'lime',
    heroImage: `${ASSETS_BASE_URL}/images/educacion/cursos-card.webp`,
    stats: [
      { label: 'Metodología', value: '100% integral', hint: '(Teoría + Práctica)' },
      { label: 'Duración', value: '2 días', hint: '(14 horas)' },
      { label: 'Horario', value: '9:00 a.m. inicio' }
    ]
  },
  {
    slug: 'experiencias',
    label: 'Experiencias',
    navLabel: 'Experiencias',
    title: 'Experiencias',
    subtitle: 'Encuentros sensoriales para vivir el café y el té con todos los sentidos.',
    body: 'Sesiones cortas, inmersivas y diseñadas para descubrir perfiles, orígenes y rituales.',
    icon: `${ASSETS_BASE_URL}/images/educacion/icon-experiencias.webp`,
    tone: 'sand',
    heroImage: `${ASSETS_BASE_URL}/images/educacion/curso-photo.webp`,
    stats: [
      { label: 'Formato', value: 'Inmersivo', hint: '(Sensorial + cata)' },
      { label: 'Duración', value: '1 día', hint: '(3 a 4 horas)' },
      { label: 'Horario', value: '10:00 a.m. inicio' }
    ]
  },
  {
    slug: 'talleres',
    label: 'Talleres',
    navLabel: 'Talleres',
    title: 'Talleres de especialización',
    subtitle: 'Práctica intensiva para perfeccionar una técnica puntual.',
    body: 'Arte latte, métodos de extracción y más. Un día, manos a la barra.',
    icon: `${ASSETS_BASE_URL}/images/educacion/icon-talleres.webp`,
    tone: 'cream',
    heroImage: `${ASSETS_BASE_URL}/images/educacion/baristas.webp`,
    stats: [
      { label: 'Metodología', value: '70% práctica', hint: '(Manos a la barra)' },
      { label: 'Duración', value: '1 día', hint: '(6 horas)' },
      { label: 'Horario', value: '10:00 a.m. inicio' }
    ]
  },
  {
    slug: 'sesiones',
    label: 'Sesiones',
    navLabel: 'Sesiones sabatinas',
    title: 'Sesiones sabatinas',
    subtitle: 'Encuentros de fin de semana para seguir aprendiendo en comunidad.',
    body: 'Formato abierto, calendario rotativo y cupo limitado por sucursal.',
    icon: `${ASSETS_BASE_URL}/images/educacion/icon-sesiones.webp`,
    tone: 'yellow',
    heroImage: `${ASSETS_BASE_URL}/images/calendario-sesiones-slider.webp`,
    stats: [
      { label: 'Formato', value: 'Comunidad', hint: '(Cupo limitado)' },
      { label: 'Duración', value: '1 sábado', hint: '(2 horas)' },
      { label: 'Horario', value: '10:00 a.m. inicio' }
    ]
  }
];

const SESION_H = { duration: '1 día', hours: '4 h' } as const;
/** Con año (2027+) fija start/end exactos; sin año se usa la inferencia por mes de courseDateToDate. */
const SESION_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const sesionIso = (days: string, month: string, year?: number) => {
  if (!year) return {};
  const m = String(SESION_MESES.indexOf(month.toLowerCase()) + 1).padStart(2, '0');
  const d = days.padStart(2, '0');
  return { start: year + '-' + m + '-' + d + 'T10:00:00', end: year + '-' + m + '-' + d + 'T12:00:00' };
};
const sesionQro = (days: string, month: string, year?: number) => [
  { days, month, branch: 'Querétaro', ...SESION_H, ...sesionIso(days, month, year) }
];
const sesionMty = (days: string, month: string, year?: number) =>
  ['Monterrey', 'Viaducto (CDMX)', 'Puebla', 'Tijuana', 'Iztapalapa (CDMX)'].map((branch) => ({
    days,
    month,
    branch,
    ...SESION_H,
    ...sesionIso(days, month, year)
  }));
const sesionGdl = (days: string, month: string, year?: number) =>
  ['Guadalajara', 'Zona Rosa (CDMX)', 'Xalapa', 'Toluca', 'Mérida', 'León'].map((branch) => ({
    days,
    month,
    branch,
    ...SESION_H,
    ...sesionIso(days, month, year)
  }));

const RAW_COURSES: Course[] = [
  {
    id: 10,
    slug: 'formacion-de-emprendedores',
    kind: 'cursos',
    kicker: 'Curso',
    title: 'Formación de emprendedores',
    summary: 'Sumérgete en el mundo completo del emprendimiento cafetero, explorando todos los aspectos clave para convertir tu pasión en un negocio.',
    duration: '2 días',
    hours: '14 horas',
    schedule: '9:00 a.m. - 5:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/curso-formacion-emprendedores.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/curso-formacion-emprendedores.webp`,
    ideal: 'Ideal si quieres abrir, mejorar o estructurar tu cafetería y convertir tu pasión en un negocio rentable.',
    highlights: [
      { title: 'Planeación estratégica', text: 'Define tu propuesta de valor, analiza el mercado y construye un plan sólido.' },
      { title: 'Herramientas operativas', text: 'Estandariza procesos, controla costos y asegura la eficiencia de tu operación.' },
      { title: 'Modelos de negocio flexibles', text: 'Explora formatos como Matcha Bar, Bubble Tea Lab, barras de café por olas y otras.' }
    ],
    synopsis: '¿Estás considerando unirte al creciente mercado de las barras de café? Este curso de dos días está diseñado para proporcionarte los conocimientos esenciales y las herramientas prácticas para lanzar y hacer crecer tu negocio con éxito. Nuestro objetivo es ofrecerte una ruta clara para comprender los factores clave que determinan la viabilidad y rentabilidad de tu emprendimiento.',
    syllabus: [
      { title: 'Introducción al emprendimiento', text: 'Panorama del mercado, oportunidades y errores frecuentes al abrir una barra.' },
      { title: 'Planeación estratégica y modelos de negocio', text: 'Propuesta de valor, ticket, mix de menú y formatos flexibles.' },
      { title: 'Gestión operativa y rentabilidad', text: 'Costos, merma, mermas de receta y control de inventario.' },
      { title: 'Temas prácticos de barra y bebidas', text: 'Flujo de estación, recetas base y estándares de servicio.' },
      { title: 'Catación, protocolos y mantenimiento', text: 'Calidad en taza, protocolos SCA y cuidado de equipos.' }
    ],
    learn: [
      'Gestión y rentabilidad del negocio',
      'Operación de equipos profesionales',
      'Estándares de calidad internacionales (SCA)',
      'Catación y atributos del café'
    ],
    audience: [
      'Personas que desean abrir una cafetería.',
      'Emprendedores que buscan escalar su negocio.',
      'Dueños de cafetería que desean profesionalizar su operación.'
    ],
    includes: INCLUDES_BASE,
    quote: {
      text: 'Excelente formación en Café Etrusca. El Curso de 2 días vale totalmente la pena; los instructores tienen una paciencia increíble para explicar la teoría y luego aplicarla en la práctica.',
      name: 'Javier S.',
      place: 'Querétaro'
    },
    dates: [],
    seo: {
      title: "Emprendiendo Mi Negocio de Barra de Café y Cafetería",
      description: "Emprendiendo Mi Negocio de Barra de Café y Cafetería es un taller donde aprenderás cómo abrir correctamente tu cafetería iniciándote como Barista.",
      keywords: "barra de cafe,curso de cafeteria,negocio de cafeteria,barras de cafeteria,cursos cafeteria,emprendimiento cafetero,Café Etrusca,cursos para barista"
    }
  },
  {
    id: 5,
    slug: 'tostado-basico',
    kind: 'cursos',
    kicker: 'Curso',
    title: 'Tostado básico',
    summary: 'Adquiere un conocimiento completo de las etapas de tueste y desarrolla la habilidad de interpretar con precisión las curvas de tostado.',
    duration: '2 días',
    hours: '15 horas',
    schedule: '9:00 a.m. - 5:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/curso-tostado.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/curso-tostado.webp`,
    ideal: 'Ideal si quieres entender el grano, el proceso de tueste y cómo influyen en el sabor de tu café.',
    highlights: [
      { title: 'El grano verde', text: 'Identifica origen, densidad, humedad y defectos antes de tostar.' },
      { title: 'Curvas de tueste', text: 'Lee y ajusta perfiles para resaltar dulzor, acidez y cuerpo.' },
      { title: 'Control de calidad', text: 'Cata el resultado y corrige el perfil para tu menú.' }
    ],
    synopsis: 'En dos días recorres el proceso completo de tueste: del café verde a la taza. Aprendes a manejar el tostador, interpretar curvas y tomar decisiones de perfil según el origen y el uso (espresso, filtro o lote).',
    syllabus: [
      { title: 'Café verde y defectos', text: 'Selección, almacenamiento y lectura de muestra.' },
      { title: 'Máquina y variables', text: 'Carga, aire, gas y puntos de quiebre.' },
      { title: 'Desarrollo de curvas', text: 'Primer crack, desarrollo y enfriado.' },
      { title: 'Perfiles por método', text: 'Espresso, filtro y tueste medio.' },
      { title: 'Cata de control', text: 'Protocolo de mesa y ajustes.' }
    ],
    learn: [
      'Lectura de curvas de tueste',
      'Manejo seguro del tostador',
      'Perfiles según origen y método',
      'Control de calidad en taza'
    ],
    audience: [
      'Tostadores que inician.',
      'Dueños de cafetería que quieren tostar su propio café.',
      'Baristas que buscan entender el grano más allá de la barra.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: "Taller básico de tostado de café | impartido por SCA Trainers",
      description: "Taller básico de tostado de café: Un taller teórico-práctico donde aprenderás los procesos de calidad en el tostado y cómo desarrollar perfiles de tueste.",
      keywords: "cafe tostado,tostado de cafe,tostar cafe,curso de tostado de cafe,cursos café,SCA Trainers,Café Etrusca"
    }
  },
  {
    // TODO(SEO fase 1 — requiere a Héctor): precio y fechas CDMX de este taller no están en el código.
    // El sitio viejo (/curso-de-barista-cdmx, revisado 25 sep 2026) muestra "$2000 MXN precio de promoción,
    // precio de lista $2750 MXN" y "1 día / 6 horas"; aquí dice 2 días / 14 horas. Confirmar antes de publicar.
    // Las fechas reales llegan de la API de eventos (categoryId = id).
    id: 1, 
    slug: 'formacion-barista',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Formación para un barista',
    summary: 'Bases sólidas de barra: espresso, leche, servicio y estándares para operar con consistencia.',
    duration: '2 días',
    hours: '14 horas',
    schedule: '9:00 a.m. - 5:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-formacion-barista.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-formacion-barista.webp`,
    ideal: 'Ideal si empiezas en barra o quieres estandarizar a tu equipo.',
    highlights: [
      { title: 'Espresso consistente', text: 'Molienda, dosis, tiempo y calibración diaria.' },
      { title: 'Leche y textura', text: 'Vaporizado, microespuma y temperatura de servicio.' },
      { title: 'Flujo de estación', text: 'Mise en place, tickets y calidad bajo presión.' }
    ],
    synopsis: 'Curso inicial para formar baristas con criterio. Combinamos teoría de extracción con práctica en máquina profesional para que salgas con recetas, protocolos y seguridad en barra.',
    syllabus: [
      { title: 'El café y la extracción', text: 'Solubles, ratio y variables.' },
      { title: 'Máquina y molino', text: 'Calibración, limpieza y mantenimiento básico.' },
      { title: 'Leche y arte latte intro', text: 'Textura, jarra y patrones básicos.' },
      { title: 'Menú de barra', text: 'Bebidas clásicas y recetas Etrusca.' },
      { title: 'Servicio y calidad', text: 'Estándares, tiempos y experiencia del cliente.' }
    ],
    learn: [
      'Calibración de espresso',
      'Vaporizado de leche',
      'Recetas de barra',
      'Protocolos de limpieza'
    ],
    audience: [
      'Baristas de nuevo ingreso.',
      'Equipos de cafetería.',
      'Emprendedores que van a operar su propia barra.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: "Taller básico para baristas - Impartido por instructores de la SCA",
      description: "Taller Formación para un barista (TYC-005): bases sólidas de barra con espresso, leche, servicio y estándares para operar con consistencia.",
      keywords: "sca cafe,cursos de baristas,cursos de café,cursos para baristas,curso para barista de cafe,taller de barista,Café Etrusca"
    }
  },
  {
    id: 41, // categoryId BD (event_category 41 INMERSIONA-TE NAVIDAD, slug BD experiencia-inmersiona-te): fechas desde /api/Event?categoryId=41; las fechas estáticas de abajo son fallback
    slug: 'inmersiona-te',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'Inmersiona-Té en Navidad',
    summary: 'Inmersión sensorial al té con temática navideña: rituales, sabores de temporada y maridajes para tu menú.',
    duration: '1 día',
    hours: '3 horas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-inmersiona-te.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-inmersiona-te.webp`,
    ideal: 'Ideal si quieres incorporar té de especialidad a tu carta.',
    highlights: [
      { title: 'Orígenes y familias', text: 'Verde, oolong, negro y tisanas: cómo se distinguen.' },
      { title: 'Ritual de infusión', text: 'Agua, tiempo y vajilla para extraer lo mejor.' },
      { title: 'Menú y maridaje', text: 'Ideas para barra, matcha y bubble tea.' }
    ],
    synopsis: 'Una experiencia corta y sensorial para entender el té como se entiende el café: origen, proceso y taza. Sales con un mapa de productos y recetas aplicables al día siguiente.',
    syllabus: [
      { title: 'Mapa del té', text: 'Familias, orígenes y procesos.' },
      { title: 'Cata guiada', text: 'Perfiles, temperatura y tiempo.' },
      { title: 'Aplicación en menú', text: 'Fríos, calientes y mixología ligera.' }
    ],
    learn: [
      'Familias de té',
      'Protocolo de infusión',
      'Armado de menú',
      'Maridaje básico'
    ],
    audience: [
      'Coffee lovers curiosos del té.',
      'Baristas y dueños que quieren ampliar carta.',
      'Equipos de matcha bar o bubble tea.'
    ],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [...sesionGdl('14', 'Diciembre'), ...sesionMty('14', 'Diciembre'), ...sesionQro('14', 'Diciembre')],
    seo: {
      title: "Inmersiona-Té en Navidad | Experiencia Café Etrusca",
      description: 'Experiencia Inmersiona-Té en Navidad el 14 de diciembre 2026 en sucursales Etrusca.',
      keywords: 'inmersiona-té,navidad,té,experiencias,Café Etrusca'
    }
  },
  {
    id: 42, // categoryId BD (event_category 42, slug BD experiencia-mixologia): fechas desde /api/Event?categoryId=42 (ids 2277-2280, 29 marzo 2027); las fechas estáticas de abajo son fallback
    slug: 'arte-creatividad-mixologia',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'El arte y la creatividad de preparar mixología',
    summary: 'Experiencia práctica para crear bebidas con técnica de mixología, creatividad y presentación de barra.',
    duration: '1 día',
    hours: '3 horas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-arte-creatividad-mixologia-2026-12-07.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-arte-creatividad-mixologia-2026-12-07.webp`,
    ideal: 'Ideal si quieres potenciar tu menú con coctelería y bebidas creativas.',
    highlights: [
      { title: 'Técnica', text: 'Balance, texturas y ensamble de vaso.' },
      { title: 'Creatividad', text: 'Sabores, garnishes y presentación.' },
      { title: 'Cupo por sucursal', text: 'Experiencia presencial en red Etrusca.' }
    ],
    synopsis: 'Una mañana de mixología aplicada a cafetería: recetas, ritmo y look de barra.',
    syllabus: [
      { title: 'Bases', text: 'Herramientas, ratios y mise en place.' },
      { title: 'Práctica', text: 'Armado de bebidas firma.' },
      { title: 'Cierre', text: 'Tips para tu carta.' }
    ],
    learn: ['Mixología', 'Presentación', 'Menú de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Equipos de barra.'],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [
      { days: '29', month: 'Marzo', branch: 'Mérida', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-arte-y-creatividad-de-preparar-mixologia-en-merida-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'León', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-arte-y-creatividad-de-preparar-mixologia-en-leon-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Tijuana', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-arte-y-creatividad-de-preparar-mixologia-en-tijuana-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Iztapalapa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-arte-y-creatividad-de-preparar-mixologia-en-iztapalapa-cdmx-marzo-2027' }
    ],
    seo: {
      title: 'Mixología | Experiencia Café Etrusca',
      description: 'Experiencia de mixología el 29 de marzo 2027 en sucursales Etrusca.',
      keywords: 'mixología,experiencias,Café Etrusca'
    }
  },
  {
    id: 40, // categoryId BD (event_category 40 COFFEE LOVERS INVIERNO, slug BD experiencia-coffee-lovers-primavera): fechas desde /api/Event?categoryId=40; las fechas estáticas de abajo son fallback
    slug: 'coffee-lover-en-invierno',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'Coffee lover en invierno',
    summary: 'Experiencia sensorial de café para invierno: perfiles, bebidas cálidas y ritual de taza.',
    duration: '1 día',
    hours: '3 horas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-coffee-lover-en-invierno.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-coffee-lover-en-invierno.webp`,
    ideal: 'Ideal para coffee lovers y equipos que quieren menú de invierno.',
    highlights: [
      { title: 'Invierno en taza', text: 'Bebidas cálidas y especiadas.' },
      { title: 'Sensorial', text: 'Cata y perfiles de temporada.' },
      { title: 'Cupo por sucursal', text: 'Experiencia presencial en red Etrusca.' }
    ],
    synopsis: 'Vive el café de invierno: aroma, extracción y recetas reconfortantes para tu barra.',
    syllabus: [
      { title: 'Calentamiento', text: 'Perfiles y objetivo del día.' },
      { title: 'Práctica', text: 'Bebidas de invierno.' },
      { title: 'Cierre', text: 'Ideas para tu menú.' }
    ],
    learn: ['Café de invierno', 'Cata', 'Bebidas cálidas', 'Menú'],
    audience: ['Coffee lovers.', 'Baristas.', 'Dueños de cafetería.'],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [...sesionGdl('09', 'Noviembre'), ...sesionMty('09', 'Noviembre'), ...sesionQro('09', 'Noviembre')],
    seo: {
      title: 'Coffee lover en invierno | Experiencia Café Etrusca',
      description: 'Experiencia Coffee lover en invierno el 9 de noviembre 2026 en sucursales Etrusca.',
      keywords: 'coffee lover,invierno,experiencias,Café Etrusca'
    }
  },
  {
    id: null, // No se encontró un ID exacto para "Experiencia sensorial" en la tabla provista
    slug: 'experiencia-sensorial',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'Experiencia sensorial',
    summary: 'Entrena nariz y paladar para describir café con un lenguaje común.',
    duration: '1 día',
    hours: '4 horas',
    schedule: '10:00 a.m. - 2:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/cursos-card.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/cursos-card.webp`,
    highlights: [
      { title: 'Aromas de referencia', text: 'Identifica notas con kits y ejercicios guiados.' },
      { title: 'Rueda de sabores', text: 'Pasa de “me gusta” a un vocabulario preciso.' },
      { title: 'Cata a ciegas', text: 'Compara orígenes y procesos en mesa.' }
    ],
    synopsis: 'Una sesión para despertar el sentido. Ideal como primer contacto con la cata o como refuerzo para equipos de barra.',
    syllabus: [
      { title: 'Olfato y memoria', text: 'Calibración con aromas.' },
      { title: 'Gusto y textura', text: 'Dulzor, acidez, amargo y cuerpo.' },
      { title: 'Mesa de cata', text: 'Protocolo simplificado y registro.' }
    ],
    learn: [
      'Vocabulario sensorial',
      'Identificación de notas',
      'Cata comparativa',
      'Registro de taza'
    ],
    audience: [
      'Coffee lovers.',
      'Baristas en formación.',
      'Equipos de calidad.'
    ],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [],
    seo: {
      title: "Experiencia sensorial de café | Café Etrusca",
      description: "Adquiere las habilidades para evaluar, describir y diferenciar las características de un café de especialidad. Cata guiada con rueda de sabores.",
      keywords: "experiencia sensorial,cata de café,rueda de sabores,café de especialidad,mezcla de café,Café Etrusca"
    }
  },
  {
    id: 3, 
    slug: 'catacion-de-cafe',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'Catación de café',
    summary: 'Protocolo de mesa para evaluar café como en la industria de especialidad.',
    duration: '1 día',
    hours: '4 horas',
    schedule: '9:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/cursos-photo.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/cursos-photo.webp`,
    highlights: [
      { title: 'Protocolo SCA', text: 'Tostión de muestra, molienda, tiempo y puntaje.' },
      { title: 'Defectos en taza', text: 'Reconoce fermento, fenólico, rio y más.' },
      { title: 'Calibración de mesa', text: 'Alinea criterios con el grupo.' }
    ],
    synopsis: 'Aprende a catar con método. Útil para comprar café, armar blends o comunicar calidad a tu equipo.',
    syllabus: [
      { title: 'Setup de mesa', text: 'Agua, ratios y formato.' },
      { title: 'Evaluación', text: 'Fragancia, aroma, sabor, acidez, cuerpo y balance.' },
      { title: 'Cierre', text: 'Puntaje y decisión de compra.' }
    ],
    learn: [
      'Protocolo de catación',
      'Puntaje de taza',
      'Detección de defectos',
      'Decisión de compra'
    ],
    audience: [
      'Compradores de café.',
      'Tostadores.',
      'Baristas avanzados.'
    ],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [],
    seo: {
      title: "Catación de café | Protocolo SCA - Café Etrusca",
      description: "Aprende el protocolo SCA de catación: fragancia, aroma, sabor, acidez, cuerpo y balance. Reconoce defectos en taza y calibra criterios de mesa.",
      keywords: "catación de café,cupping,protocolo SCA,defectos en taza,Café Etrusca,cursos para barista"
    }
  },

  {
    id: 37, // categoryId BD (event_category 37, slug BD experiencia-aprende-a-crear-tu-propia-mezcla-de-cafe): fechas desde /api/Event?categoryId=37 (ids 2269-2276, 29 marzo 2027); las fechas estáticas de abajo son fallback
    slug: 'crear-mezcla-de-cafe',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: '¡Aprende a crear tu propia mezcla de café!',
    summary: 'Adquiere las habilidades para evaluar, describir y diferenciar las características de un café de especialidad, y crea tu propia mezcla.',
    duration: '1 día',
    hours: '3 horas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-crear-mezcla-de-cafe-2026-12-07.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-crear-mezcla-de-cafe-2026-12-07.webp`,
    ideal: 'Ideal si quieres entender origen y tueste para armar una mezcla que identifique tu cafetería.',
    highlights: [
      { title: 'ABC del sabor', text: 'Origen, proceso y tueste: cómo se construye el perfil en taza.' },
      { title: 'Cata comparativa', text: 'Vocabulario para evaluar, describir y diferenciar cafés de especialidad.' },
      { title: 'Tu propia mezcla', text: 'Combina orígenes y grados de tueste con el acompañamiento de catadores y tostadores.' }
    ],
    synopsis: 'A menudo nos preguntamos cuál es el mejor café, qué método usar o si el tueste debe ser medio u oscuro. Modificar estas variables te da la oportunidad de elaborar un café único. En esta experiencia creas tu propia mezcla, identificas su perfil de sabor y usas herramientas para entender cafés de alta calidad según la ocasión: un café de mañana, un cold brew o un regalo.',
    syllabus: [
      { title: 'El campo y el productor', text: 'El origen del café y las manos que lo trabajan antes de la taza.' },
      { title: 'El beneficio y el tueste', text: 'La transformación del grano y el desarrollo de un perfil de tueste.' },
      { title: 'La taza', text: 'El eslabón final: cata sensorial comparativa y preparación.' },
      { title: 'Prepara tu propia mezcla', text: 'Mezcla orígenes y tuestes para un perfil exclusivo de tu cafetería.' }
    ],
    learn: [
      'Evaluar y describir un café de especialidad',
      'Relacionar origen, proceso y tueste con el sabor',
      'Hacer una cata sensorial comparativa',
      'Crear tu propia mezcla de café'
    ],
    audience: [
      'Dueños de cafetería que quieren una mezcla propia.',
      'Coffee lovers que quieren entender el perfil de taza.',
      'Equipos que compran café de especialidad.'
    ],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [
      { days: '29', month: 'Marzo', branch: 'Querétaro', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-queretaro-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Zona Rosa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-zona-rosa-cdmx-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Guadalajara', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-guadalajara-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Monterrey', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-monterrey-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Puebla', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-puebla-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Xalapa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-xalapa-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Toluca', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-toluca-marzo-2027' },
      { days: '29', month: 'Marzo', branch: 'Viaducto', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-03-29T10:00:00', end: '2027-03-29T13:00:00', eventPath: '/cursos-y-talleres/experiencia-crear-mezcla-de-cafe-viaducto-cdmx-marzo-2027' }
    ],
    seo: {
      title: 'Experiencia ¡Aprende a crear tu propia mezcla de café!',
      description: 'Adquiere las habilidades para evaluar, describir y diferenciar las características de un café de especialidad, y crea tu propia mezcla. Experiencia el 29 de marzo 2027 en sucursales Etrusca.',
      keywords: 'mezcla de café,café de especialidad,cata sensorial,tueste,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'oasis-bebidas-frias',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'El oasis del sabor con bebidas frías',
    summary: 'En esta experiencia aprenderás sobre la elaboración de bebidas frías con y sin café, integrando técnicas actuales, ingredientes de calidad y tendencias de menú.',
    duration: '1 día',
    hours: '3 horas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-oasis-bebidas-frias.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-oasis-bebidas-frias.webp`,
    ideal: 'Ideal si quieres ampliar el menú frío con y sin café.',
    highlights: [
      { title: 'Con café', text: 'Iced latte, iced cappuccino, cold brew / nitro, frappés y mocktails.' },
      { title: 'Sin café', text: 'Chocolates fríos, smoothies y bebidas vegetales con superfoods.' },
      { title: 'Técnica en frío', text: 'Shaker, enfriado rápido, toppings y cómo evitar la separación.' }
    ],
    synopsis: 'Aprenderás a elaborar bebidas frías con y sin café, integrando técnicas actuales, ingredientes de calidad, tendencias de mercado y creatividad para la oferta del menú.',
    syllabus: [
      { title: 'Bebidas con café', text: 'Iced latte / iced cappuccino, cold brew / nitro, frappés (moka, vainilla, caramelo) y mocktails con base de café.' },
      { title: 'Bebidas sin café', text: 'Chocolates fríos, smoothies y bebidas vegetales con superfoods.' },
      { title: 'Insumos y complementos', text: 'Leches vegetales, jams, concentrados, insumos de temporada, toppings y endulzantes.' },
      { title: 'Técnicas de preparación', text: 'Enfriado rápido, shaker y cómo evitar la separación en bebidas frías.' }
    ],
    learn: [
      'Preparar iced latte, cold brew, frappés y mocktails',
      'Elaborar chocolates fríos, smoothies y bebidas vegetales',
      'Elegir leches, toppings e insumos de temporada',
      'Aplicar técnicas de shaker y enfriado rápido'
    ],
    audience: [
      'Dueños que quieren reforzar el menú frío.',
      'Baristas de bebidas frías.',
      'Coffee lovers interesados en mixología sin alcohol.'
    ],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [],
    seo: {
      title: 'Experiencia el oasis del sabor con bebidas frías',
      description: 'En esta experiencia aprenderás sobre la elaboración de bebidas frías con y sin café, integrando técnicas actuales, ingredientes de calidad, tendencias de mercado y creatividad para la oferta del menú.',
      keywords: 'oasis del sabor,bebidas frías,cold brew,frappés,mocktails,Café Etrusca'
    }
  },
  {
    id: 44, // categoryId BD (event_category 44, slug BD experiencia-cold-brew): fechas desde /api/Event?categoryId=44 (ids 2281-2292, 15 febrero 2027); las fechas estáticas de abajo son fallback
    slug: 'cold-brew-lab',
    kind: 'experiencias',
    kicker: 'Experiencia',
    title: 'Cold Brew-Lab, la ciencia de la extracción en frío',
    summary: 'Experiencia Cold Brew-Lab, la ciencia de la extracción en frío.',
    duration: '1 día',
    hours: '3 horas efectivas',
    schedule: '10:00 a.m. - 1:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/exp-cold-brew-lab-2026-12-07.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/exp-cold-brew-lab-2026-12-07.webp`,
    highlights: [
      { title: 'Cold Brew-Lab', text: 'La ciencia de la extracción en frío.' }
    ],
    synopsis: 'Es una experiencia 100% práctica diseñada para dominar el café en frío desde el laboratorio sensorial hasta las tendencias de consumo 2027. Con el café frío consolidado como un consumo de todo el año y la personalización liderando el mercado, este taller combina teoría aplicada, un estudio a fondo del sistema Toddy y Mizudashi, y práctica en barra para que aprendas a extraer, calibrar diluciones y crear bebidas de autor rentables y memorables.',
    syllabus: [
      { title: 'Panorama 2027 y tendencias de consumo', text: 'Breve introducción estratégica sobre hacia dónde va el café frío en 2027. Consumo de acuerdo a las tendencias actuales, personalización práctica, perfiles funcionales y bebidas listas para sorprender, para entender cómo diseñar una propuesta relevante hoy.' },
      { title: 'Cata a ciegas de extracciones en frío', text: 'Evaluarás sin prejuicios tres perfiles distintos.' },
      { title: 'Estudio y preparación desde 0', text: 'Profundizar en el funcionamiento, molienda, tiempos y extracción del método, montando tus propias recetas.' },
      { title: 'Calibración y el arte de la dilución', text: 'Probarás lotes previamente reposados de ambos métodos y experimentarás con el concentrado de Toddy en distintas recetas para dominar la consistencia y controlar la dilución, y así encontrar el balance ideal según tu perfil de gusto.' },
      { title: 'Recetario Cold Brew', text: 'Prepararás bebidas base y de tendencia pensadas para la barra moderna.' },
      { title: 'Creación de bebida de autor', text: 'Pondrás a prueba tu creatividad combinando los insumos disponibles en el curso para diseñar, nombrar y presentar tu propia creación original alineada a las tendencias actuales.' }
    ],
    learn: [
      'Panorama 2027 y tendencias de consumo',
      'Cata a ciegas de extracciones en frío',
      'Estudio y preparación desde 0',
      'Calibración y el arte de la dilución',
      'Recetario Cold Brew',
      'Creación de bebida de autor'
    ],
    audience: [],
    includes: INCLUDES_EXPERIENCIAS,
    dates: [
      { days: '15', month: 'Febrero', branch: 'Querétaro', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-queretaro-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Zona Rosa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-zona-rosa-cdmx-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Guadalajara', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-guadalajara-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Monterrey', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-monterrey-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Mérida', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-merida-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Puebla', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-puebla-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'León', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-leon-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Xalapa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-xalapa-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Tijuana', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-tijuana-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Toluca', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-toluca-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Viaducto', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-viaducto-cdmx-febrero-2027' },
      { days: '15', month: 'Febrero', branch: 'Iztapalapa', duration: '1 día', hours: '10:00 am a 1:00 pm', start: '2027-02-15T10:00:00', end: '2027-02-15T13:00:00', eventPath: '/cursos-y-talleres/experiencia-cold-brew-en-iztapalapa-cdmx-febrero-2027' }
    ],
    seo: {
      title: 'Cold Brew-Lab, la ciencia de la extracción en frío | Experiencia Café Etrusca',
      description: 'Experiencia Cold Brew-Lab, la ciencia de la extracción en frío, el 15 de febrero 2027 en sucursales Etrusca.',
      keywords: 'cold brew,cold brew-lab,extracción en frío,experiencias,Café Etrusca'
    }
  },

  {
    id: 2,
    slug: 'arte-latte',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Arte Latte',
    summary: 'Domina la textura de la leche y los patrones clásicos para elevar la presentación de cada taza.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-arte-latte.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-arte-latte.webp`,
    ideal: 'Ideal si ya vaporizas leche y quieres consistencia en el arte.',
    highlights: [
      { title: 'Microespuma', text: 'Textura brillante, sin burbuja, lista para dibujar.' },
      { title: 'Patrones clásicos', text: 'Corazón, rosetta, tulipán y variaciones.' },
      { title: 'Contraste y simetría', text: 'Control del vertido y corrección en taza.' }
    ],
    synopsis: 'Taller de un día, casi todo práctica. Sales con la mano más suelta, criterios de textura y una rutina para ensayar en tu barra.',
    syllabus: [
      { title: 'Leche y jarra', text: 'Elección de leche, temperatura y ángulo.' },
      { title: 'Vertido base', text: 'Punto, flujo y altura.' },
      { title: 'Patrones', text: 'Corazón, tulip y rosetta.' },
      { title: 'Rutina de práctica', text: 'Ejercicios para llevar a casa.' }
    ],
    learn: [
      'Textura de leche',
      'Patrones clásicos',
      'Control de vertido',
      'Presentación de taza'
    ],
    audience: [
      'Baristas en barra.',
      'Equipos que quieren estandarizar presentación.',
      'Coffee lovers con práctica previa de leche.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: "Taller básico de arte latte - Aprende a realizar figuras en taza",
      description: "Taller de arte latte está desarrollado por Campeones Nacionales para perfeccionar tu técnica de espumado/vaciado para realizar figuras perfectas.",
      keywords: "arte latte basico,arte latte curso,curso de arte latte,figuras arte latte,figuras en la taza de café,Café Etrusca"
    }
  },
  {
    id: null, // No se encontró un ID exacto para "Métodos de extracción" (Podría ser el ID 4: BREW BAR & COLD BREW)
    slug: 'metodos-de-extraccion',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Métodos de extracción',
    summary: 'Caliente y frío: V60, prensa, batch, toddy y más, con recetas para menú.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/cursos-photo.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/cursos-photo.webp`,
    highlights: [
      { title: 'Filtro caliente', text: 'V60, chemex y batch brew con recetas repetibles.' },
      { title: 'Cold brew y toddy', text: 'Ratios, tiempo y servicio en barra.' },
      { title: 'Ajuste por café', text: 'Molienda y agua según origen.' }
    ],
    synopsis: 'Un día para dominar métodos más allá del espresso. Ideal para armar una carta de filtro y bebidas frías con criterio.',
    syllabus: [
      { title: 'Agua y molienda', text: 'Variables que más mueven la taza.' },
      { title: 'Métodos calientes', text: 'Manuales y batch.' },
      { title: 'Métodos fríos', text: 'Inmersión, toddy y servicio.' }
    ],
    learn: [
      'Recetas de filtro',
      'Cold brew y toddy',
      'Ajuste de molienda',
      'Carta de métodos'
    ],
    audience: [
      'Baristas de filtro.',
      'Dueños que quieren menú de métodos.',
      'Equipos de barra completa.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: "Taller de Brew Bar & Cold Brew",
      description: "Taller de brew bar donde aprenderás a utilizar los métodos artesanales para la preparación de cafés y podrás descubrir las tendencias en Brew Bar.",
      keywords: "Curso Brew Bar,Cold Brew,métodos de extracción,V60,café,bar de café,Café Etrusca"
    }
  },

  {
    id: 38,
    slug: 'bebidas-frias',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Bebidas Frías',
    summary: 'Aprenderás a elaborar frapés, smoothies, tisanas frías y sodas italianas utilizando correctamente bases, jarabes y licuadoras.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-bebidas-frias.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-bebidas-frias.webp`,
    ideal: 'Ideal si quieres armar o mejorar el menú frío de tu barra.',
    highlights: [
      { title: 'Categorías del menú frío', text: 'Bebidas frías, frappés, sodas italianas y smoothies con impacto visual.' },
      { title: 'Preparaciones previas', text: 'Layering, shaker, licuadora, cold brew, foams, crema batida, cold tea y tisana.' },
      { title: 'Costeo y operación', text: 'Porciones, insumos, acomodo de barra fría y ejercicio práctico de costeo.' }
    ],
    synopsis: 'Hoy las bebidas frías son una de las fuentes de ingreso más altas y con mayor margen para cafeterías y barras de café. Este taller te da las herramientas para conocer las principales categorías de un menú frío, las técnicas de preparación, cantidades, uso correcto de insumos y el manejo de equipo y accesorios.',
    syllabus: [
      { title: 'Categoría de bebidas para el menú frío', text: 'Bebidas frías, smoothies, sodas italianas y opciones de temporada o festividades.' },
      { title: 'Técnicas de preparación', text: 'Insumos, porciones adecuadas y el hielo como ingrediente fundamental.' },
      { title: 'Preparaciones previas', text: 'Por capas o layering, mixing glass, shaker, licuadora, cold brew, foams, crema batida, cold tea y cold tisana.' },
      { title: 'Costeo de bebida', text: 'Ejemplo y ejercicio práctico para calcular recetas de forma independiente.' },
      { title: 'Equipos, accesorios y operación', text: 'Acomodo y operación de la barra fría para un manejo óptimo.' }
    ],
    learn: [
      'Dominar las categorías del menú frío y su presentación',
      'Aplicar técnicas de preparación de forma adecuada',
      'Hacer preparaciones previas para optimizar tiempos',
      'Mejorar la operación con insumos, porciones y equipo',
      'Calcular recetas y costeo de bebidas'
    ],
    audience: [
      'Dueños de cafetería que quieren fortalecer el menú frío.',
      'Baristas que operan barra de bebidas frías.',
      'Equipos que buscan estandarizar recetas y porciones.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller Bebidas Frías',
      description: 'Domina las categorías de bebidas para el menú frío: frappés, smoothies, sodas italianas y preparaciones previas. Optimiza la operación y ganancias de tu barra.',
      keywords: 'taller bebidas frías,frappés,smoothies,sodas italianas,menú frío,barra de café,Café Etrusca'
    }
  },
  {
    id: 7,
    slug: 'bubble-tea-iced-coffee',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Bubble Tea & Iced Coffee',
    summary: 'Explora el fascinante mundo de la tapioca. Este curso te sumerge en cada aspecto de este versátil ingrediente: apariencia, sabor, color y textura.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-bubble-tea.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-bubble-tea.webp`,
    ideal: 'Ideal si quieres incorporar bubble tea e iced coffee a tu menú.',
    highlights: [
      { title: 'Bases de té y milk tea', text: 'Té, tisanas, milk tea, chocolate y su combinación con toppings.' },
      { title: 'Tapioca y texturas', text: 'Cocción de tapioca, perlas explosivas y presentaciones con cuerpo.' },
      { title: 'Menú y costeo', text: 'Opciones de carta, estandarización de recetas y nociones de costos.' }
    ],
    synopsis: 'El Bubble Tea no es solo una bebida creativa: es un concepto de negocio. Por su versatilidad, personalización y diversidad de toppings se volvió un producto estrella. Revisamos la preparación de tapioca, distintos tipos de té e iced coffee para armar bebidas con sabor, color y textura.',
    syllabus: [
      { title: 'Qué es el Bubble Tea', text: 'Origen, expansión y popularidad en México.' },
      { title: 'Ingredientes base', text: 'Té, tisanas y sus beneficios; leche / milk tea y chocolate.' },
      { title: 'Toppings', text: 'Tapioca: características, beneficios y cuidados; perlas explosivas.' },
      { title: 'Técnicas de preparación', text: 'Cocer tapioca, preparar tés e iced coffee.' },
      { title: 'Menú y costeo', text: 'Opciones de menú, presentación, servicio y estandarización de recetas.' }
    ],
    learn: [
      'Elaborar recetas clásicas de Bubble Tea',
      'Cocer tapioca y preparar distintos tipos de té e iced coffee',
      'Conocer la versatilidad de los insumos y su manejo',
      'Aplicar presentación y servicio de bebidas',
      'Aplicar nociones iniciales de costos y estandarización'
    ],
    audience: [
      'Emprendedores que quieren sumar bubble tea a su barra.',
      'Baristas que preparan bebidas frías y con textura.',
      'Dueños que buscan un producto estrella para el menú.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller de Bubble tea & iced coffee',
      description: 'Taller de Bubble tea & iced, combina diferentes aspectos que lo hacen único: toppings originales que le dan textura a la bebida, combinación de sabores, presentación atractiva y la posibilidad de personalizar tu bebida.',
      keywords: 'Taller de Bubble tea & iced coffee,curso de bubble tea,curso de iced coffee,tapioca,boba,Café Etrusca'
    }
  },
  {
    id: 16,
    slug: 'formacion-barista-especializado',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Formación para un barista especializado',
    summary: 'Es momento de analizar el espresso pues es la base principal de una bebida. Perfecciona extracción, calibración y flujo de trabajo en barra.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-barista-especializado.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-barista-especializado.webp`,
    ideal: 'Ideal si ya operas barra y quieres profundizar espresso, TDS y estándares SCA.',
    highlights: [
      { title: 'Espresso con criterio', text: 'Sub-extracción, sobre-extracción, EBF, porcentaje de extracción y TDS.' },
      { title: 'Flujo de estación', text: 'Manejo de estaciones, higiene y rapidez en barra.' },
      { title: 'Leche y servicio', text: 'Espumado, vertido, estándares SCA y servicio al cliente.' }
    ],
    synopsis: 'Taller práctico para el manejo y operación de barras de café, impartido por instructores certificados por la SCA. Analizamos el espresso como base de la bebida, el espacio de trabajo para un flujo constante y herramientas para medir sólidos disueltos y la espresso brew fórmula.',
    syllabus: [
      { title: 'Procesos del espresso', text: 'Molienda, dosificación y compactación bajo estándares internacionales.' },
      { title: 'Preparación del espresso ideal', text: 'Espresso brew fórmula, porcentaje de extracción, TDS y cuadro de control.' },
      { title: 'Evaluación sensorial', text: 'Flavor wheel, nariz del café y formato CVA (Coffee Value Assessment).' },
      { title: 'Leche y bebidas', text: 'Fases de la leche, estándares de bebidas según la SCA y vertido.' },
      { title: 'Equipo, agua e higiene', text: 'Limpieza preventiva, calidad del agua, normas de higiene en México y servicio al cliente.' }
    ],
    learn: [
      'Calibración correcta del molino',
      'Técnicas depuradas para espresso',
      'Identificar sub-extracción y sobre-extracción',
      'Espumado y vertido correcto de leche',
      'Manejo de estación, higiene y mantenimiento preventivo'
    ],
    audience: [
      'Baristas que ya operan barra y quieren especializarse.',
      'Equipos de cafetería que buscan estándares SCA.',
      'Emprendedores que van a profesionalizar su operación.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller básico para baristas especializado - Curso con instructores certificados SCA',
      description: 'Aprende espresso, extracción, calibración, leche, estándares de la SCA y servicio al cliente en nuestro taller para baristas especializados. Ideal para principiantes y cafeterías.',
      keywords: 'curso barista especializado,taller de barista,curso barista SCA,curso de espresso,barista profesional,Café Etrusca'
    }
  },
  {
    id: 26,
    slug: 'arte-latte-especializado',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Arte Latte Especializado',
    summary: 'Perfecciona tu técnica de espumado y vaciado para diseños más allá de los patrones básicos, con estándares SCA.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-arte-latte-especializado.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-arte-latte-especializado.webp`,
    ideal: 'Ideal si ya dominas corazón y rosetta y quieres patrones combinados y técnica de líneas.',
    highlights: [
      { title: 'Espresso para arte', text: 'Cómo funciona el espresso en el arte latte y su impacto en taza.' },
      { title: 'Patrones avanzados', text: 'Roseta, cisne y combinaciones: tulipán + roseta o roseta + roseta.' },
      { title: 'Estándar SCA', text: 'Latte art standard y técnica de líneas para el detalle.' }
    ],
    synopsis: 'El toque final en un cappuccino, latte o flat white es el arte latte. Este taller, desarrollado con el criterio de campeones nacionales, te enseña texturizado para diseños a partir de dos o más patrones y la técnica de líneas, además de los estándares de latte art según la Specialty Coffee Association.',
    syllabus: [
      { title: 'Espresso para arte', text: 'Comprender el espresso y su impacto en bebidas con arte latte.' },
      { title: 'Leche', text: 'Composición, estabilidad, procesos, posición de la lanceta, hissing y temperatura.' },
      { title: 'Herramientas', text: 'Tipos de jarras y estándar de leche al espumar.' },
      { title: 'Latte art standard SCA', text: 'Cómo identificar un buen diseño según la SCA.' },
      { title: 'Técnica de líneas', text: 'Detalles en diseños de dos o más patrones.' }
    ],
    learn: [
      'Elaborar espressos bajo estándares SCA para arte latte',
      'Identificar un buen diseño con el latte art standard',
      'Texturizar leche para roseta, cisne y patrones combinados',
      'Aplicar técnica de líneas para el detalle'
    ],
    audience: [
      'Baristas con práctica previa de arte latte básico.',
      'Equipos que quieren elevar la presentación en taza.',
      'Baristas que buscan el estándar SCA de latte art.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller Especializado de arte latte - Aprende a realizar figuras en taza',
      description: 'Taller de arte latte especializado está desarrollado por Campeones Nacionales para perfeccionar tu técnica de espumado/vaciado para realizar figuras perfectas.',
      keywords: 'arte latte especializado,curso de arte latte,figuras en la taza de café,latte art standard,Café Etrusca'
    }
  },
  {
    id: 12,
    slug: 'bubble-tea-especializado',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Bubble Tea Especializado',
    summary: 'Descubre el secreto detrás de una de las tendencias más populares en México. Aprende a combinar sabores, texturas y colores para crear bebidas irresistibles.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-bubble-tea-especializado.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-bubble-tea-especializado.webp`,
    ideal: 'Ideal si ya preparas bubble tea y quieres operar, costear e innovar la barra.',
    highlights: [
      { title: 'Modelo de negocio', text: 'Mercado latinoamericano, segmentos y plan para barras de bubble tea.' },
      { title: 'Menú y rentabilidad', text: 'Diseña tu menú, costeo y control de bases, toppings e insumos.' },
      { title: 'Nuevas texturas', text: 'Clasificaciones de bebidas, nuevos toppings, equipos y accesorios.' }
    ],
    synopsis: 'Taller para diseñar, operar y optimizar una barra de bubble tea: técnicas de preparación, costos, insumos y tendencias. El objetivo es estandarizar bebidas, cuidar calidad e innovar para un negocio rentable ante el consumidor moderno.',
    syllabus: [
      { title: 'Mercado y modelo de negocio', text: 'Mercado latinoamericano, segmentos y plan de negocio para barras bubble tea.' },
      { title: 'Menú y costeo', text: 'Diseña tu menú y principios básicos de costeo y rentabilidad.' },
      { title: 'Operación', text: 'Manejo y control de bases, toppings e insumos; higiene y seguridad.' },
      { title: 'Tendencia y texturas', text: 'Clasificaciones de bebidas, nuevos toppings, equipos y accesorios.' }
    ],
    learn: [
      'Preparar y controlar bases, toppings e insumos',
      'Elegir el modelo de negocio según tu mercado',
      'Calcular costos y maximizar rentabilidad',
      'Desarrollar un menú con bebidas de tendencia',
      'Aplicar prácticas de higiene y nuevas texturas'
    ],
    audience: [
      'Dueños de barra o cafetería con oferta de bubble tea.',
      'Emprendedores que van a abrir un concepto de bubble tea.',
      'Equipos que ya operan y quieren estandarizar e innovar.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller de Bubble Tea Especializado',
      description: 'Únete al Taller de Bubble Tea Especializado, diseñado para elevar tu negocio al siguiente nivel con nuevas técnicas, sabores, texturas y presentaciones atractivas que captarán la atención en redes sociales y atraerán a más clientes.',
      keywords: 'Taller de Bubble tea especializado,curso de Bubble Tea,milk tea,tiger milk tea,jellies,crystal bobba,Café Etrusca'
    }
  },
  {
    id: 9,
    slug: 'mixologia',
    kind: 'talleres',
    kicker: 'Taller',
    title: 'Mixología',
    summary: 'Explora técnicas esenciales para crear bebidas en tendencia, incluyendo alternativas de café y opciones sin alcohol.',
    duration: '1 día',
    hours: '6 horas',
    schedule: '9:00 a.m. - 3:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/taller-mixologia.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/taller-mixologia.webp`,
    ideal: 'Ideal si quieres ampliar el menú de la cafetería con cocktails y mocktails.',
    highlights: [
      { title: 'Técnicas de elaboración', text: 'Siete técnicas principales con ingredientes de fácil adquisición y conservación.' },
      { title: 'Cocktails y mocktails', text: 'Bebidas con alcohol y sin él, aprovechando lo que ya tienes en barra.' },
      { title: 'Recetario rentable', text: 'Costeo, cristalería, utensilios y un recetario dinámico.' }
    ],
    synopsis: 'Los cocktails son una forma creativa de beber café. Este taller te permite ampliar el menú con técnicas para bebidas con alcohol y sin él, aprovechando utensilios, equipos e insumos con los que regularmente ya cuenta una cafetería.',
    syllabus: [
      { title: 'Fundamentos', text: 'Qué es la mixología, un cocktail y un mocktail.' },
      { title: 'Herramientas', text: 'Utensilios, equipos y tipos de cristalería.' },
      { title: 'Ingredientes', text: 'Frutales, especias, lácteos, extractos, maceraciones, fermentados, destilados y licores.' },
      { title: 'Técnicas y presentación', text: 'Elaboración, presentación y recetario dinámico.' },
      { title: 'Costeo y tendencia', text: 'Costeo de bebidas y tendencias o eventos relevantes en México.' }
    ],
    learn: [
      'Aplicar técnicas principales de preparación de bebidas',
      'Aprovechar insumos, accesorios y equipos de la cafetería',
      'Desarrollar bebidas con un sistema de costeo',
      'Armar un recetario rentable y dinámico'
    ],
    audience: [
      'Dueños de cafetería que quieren ampliar el menú.',
      'Baristas interesados en mocktails y cocktails de café.',
      'Equipos que buscan bebidas de tendencia sin montar un bar completo.'
    ],
    includes: INCLUDES_BASE,
    dates: [],
    seo: {
      title: 'Taller de mixología con café sin alcohol',
      description: 'Taller de mixología con café sin alcohol donde aprenderás a crear bebidas de tendencia y desarrollarás usos alternativos a los insumos que tiene tu negocio.',
      keywords: 'Taller de mixología,cursos mixologia,mocktails,bebidas de café,Café Etrusca'
    }
  },

{
    id: null,
    slug: 'verano-chillout',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Verano ChillOut',
    summary: 'Sesión gratuita de temporada para armar bebidas frías de verano, con recetas listas para barra.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-verano-chillout.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-verano-chillout.webp`,
    highlights: [
      { title: 'Menú de verano', text: 'Bebidas frías y combinaciones ChillOut para la temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de menú frío de verano: recetas, emplatado y ritmo de barra para la temporada ChillOut.',
    syllabus: [
      { title: 'Calentamiento', text: 'Objetivo del día y mise en place.' },
      { title: 'Práctica guiada', text: 'Recetas frías y servicio.' },
      { title: 'Cierre', text: 'Notas para repetir en tu barra.' }
    ],
    learn: ['Bebidas frías', 'Menú de temporada', 'Ritmo de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionQro('30', 'Junio'), ...sesionMty('04', 'Julio'), ...sesionGdl('11', 'Julio')],
    seo: {
      title: 'Verano ChillOut | Sesiones Café Etrusca',
      description: 'Sesión gratuita ChillOut: bebidas frías de verano en sucursales Etrusca, julio 2026.',
      keywords: 'verano chillout,sesiones sabatinas,bebidas frías,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'bubble-power-session',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Bubble Power Session',
    summary: 'Sesión gratuita para dominar bubble tea y bebidas con perlas, de la receta al servicio.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-bubble-power-session.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-bubble-power-session.webp`,
    highlights: [
      { title: 'Bubble tea', text: 'Perlas, tés y ensamble de vaso.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de bubble tea: texturas, recetas y presentación para vender en barra.',
    syllabus: [
      { title: 'Calentamiento', text: 'Ingredientes y flujo.' },
      { title: 'Práctica guiada', text: 'Recetas power y servicio.' },
      { title: 'Cierre', text: 'Notas para tu menú.' }
    ],
    learn: ['Bubble tea', 'Perlas', 'Montaje', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionGdl('04', 'Julio'), ...sesionQro('07', 'Julio'), ...sesionMty('11', 'Julio')],
    seo: {
      title: 'Bubble Power Session | Sesiones Café Etrusca',
      description: 'Sesión gratuita de bubble tea en sucursales Etrusca, julio 2026.',
      keywords: 'bubble tea,bubble power,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'tisanas-en-verano',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Tisanas en verano',
    summary: 'Sesión gratuita de tisanas e infusiones para el menú de temporada.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-tisanas-en-verano.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-tisanas-en-verano.webp`,
    highlights: [
      { title: 'Tisanas', text: 'Infusiones, hielo y servicio de verano.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Armado de tisanas de verano: recetas, tiempos de infusión y presentación.',
    syllabus: [
      { title: 'Calentamiento', text: 'Tés e infusiones.' },
      { title: 'Práctica guiada', text: 'Recetas frías y calientes.' },
      { title: 'Cierre', text: 'Notas de barra.' }
    ],
    learn: ['Tisanas', 'Infusión', 'Menú de verano', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionQro('14', 'Julio'), ...sesionMty('18', 'Julio'), ...sesionGdl('25', 'Julio')],
    seo: {
      title: 'Tisanas en verano | Sesiones Café Etrusca',
      description: 'Sesión gratuita de tisanas de verano en sucursales Etrusca, julio 2026.',
      keywords: 'tisanas,infusiones,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'versatilidad-mezcla-especial-1',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Versatilidad de la mezcla especial No. 1',
    summary: 'Sesión gratuita para explorar la Mezcla Especial No. 1 en espresso, filtro y bebidas de barra.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-versatilidad-mezcla-especial-1.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-versatilidad-mezcla-especial-1.webp`,
    highlights: [
      { title: 'Una mezcla, varios usos', text: 'Espresso, filtro y menú con la Especial No. 1.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica con la Mezcla Especial No. 1: perfil, extracción y recetas versátiles.',
    syllabus: [
      { title: 'Calentamiento', text: 'Perfil de la mezcla.' },
      { title: 'Práctica guiada', text: 'Espresso, filtro y bebidas.' },
      { title: 'Cierre', text: 'Notas de receta.' }
    ],
    learn: ['Mezcla especial', 'Espresso', 'Filtro', 'Menú'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('18', 'Julio'),
      ...sesionQro('21', 'Julio'),
      ...sesionMty('25', 'Julio'),
      ...sesionGdl('29', 'Agosto'),
      ...sesionQro('08', 'Septiembre'),
      ...sesionMty('12', 'Septiembre')
    ],
    seo: {
      title: 'Mezcla especial No. 1 | Sesiones Café Etrusca',
      description: 'Sesión gratuita sobre la versatilidad de la Mezcla Especial No. 1, jul-sep 2026.',
      keywords: 'mezcla especial,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'orgullo-mexicano',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Orgullo mexicano: nuestros galardonados',
    summary: 'Sesión gratuita alrededor de los cafés mexicanos galardonados de Etrusca.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-orgullo-mexicano.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-orgullo-mexicano.webp`,
    highlights: [
      { title: 'Origen México', text: 'Cafés galardonados y su historia en taza.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Cata y barra con los cafés mexicanos premiados de Etrusca.',
    syllabus: [
      { title: 'Calentamiento', text: 'Orígenes y premios.' },
      { title: 'Práctica guiada', text: 'Cata y recetas.' },
      { title: 'Cierre', text: 'Notas para tu menú.' }
    ],
    learn: ['Café mexicano', 'Cata', 'Origen', 'Menú'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionQro('28', 'Julio'),
      ...sesionMty('01', 'Agosto'),
      ...sesionGdl('08', 'Agosto'),
      ...sesionQro('25', 'Agosto'),
      ...sesionMty('29', 'Agosto'),
      ...sesionGdl('12', 'Septiembre')
    ],
    seo: {
      title: 'Orgullo mexicano | Sesiones Café Etrusca',
      description: 'Sesión gratuita de cafés mexicanos galardonados, jul-sep 2026.',
      keywords: 'orgullo mexicano,café de México,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'bubble-lab',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Bubble Lab',
    summary: 'Laboratorio gratuito de bubble tea: recetas, perlas y montaje de vaso.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-bubble-lab.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-bubble-lab.webp`,
    highlights: [
      { title: 'Lab de bubble', text: 'Pruebas de receta y texturas.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de laboratorio para bubble tea: perlas, bases y servicio.',
    syllabus: [
      { title: 'Calentamiento', text: 'Ingredientes y estaciones.' },
      { title: 'Práctica guiada', text: 'Recetas de lab.' },
      { title: 'Cierre', text: 'Notas de receta.' }
    ],
    learn: ['Bubble tea', 'Perlas', 'Recetas', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionGdl('01', 'Agosto'), ...sesionQro('04', 'Agosto'), ...sesionMty('08', 'Agosto')],
    seo: {
      title: 'Bubble Lab | Sesiones Café Etrusca',
      description: 'Sesión gratuita Bubble Lab en sucursales Etrusca, agosto 2026.',
      keywords: 'bubble lab,bubble tea,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'innovacion-en-jarabes',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Innovación en jarabes',
    summary: 'Sesión gratuita para armar bebidas con jarabes de temporada y técnicas de barra.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-innovacion-en-jarabes.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-innovacion-en-jarabes.webp`,
    highlights: [
      { title: 'Jarabes', text: 'Usos, dosificación y menú de temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica con jarabes: recetas nuevas, balance y servicio.',
    syllabus: [
      { title: 'Calentamiento', text: 'Catálogo y dosificación.' },
      { title: 'Práctica guiada', text: 'Bebidas de menú.' },
      { title: 'Cierre', text: 'Notas para tu carta.' }
    ],
    learn: ['Jarabes', 'Balance', 'Menú', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionQro('11', 'Agosto'),
      ...sesionQro('15', 'Agosto'),
      ...sesionMty('15', 'Agosto'),
      ...sesionGdl('22', 'Agosto'),
      ...sesionGdl('19', 'Septiembre'),
      ...sesionQro('22', 'Septiembre'),
      ...sesionMty('26', 'Septiembre')
    ],
    seo: {
      title: 'Innovación en jarabes | Sesiones Café Etrusca',
      description: 'Sesión gratuita de jarabes de temporada en sucursales Etrusca, ago-sep 2026.',
      keywords: 'jarabes,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'matchamania',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Matchamanía',
    summary: 'Sesión gratuita de matcha: batido, recetas y bebidas de menú.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-matchamania.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-matchamania.webp`,
    highlights: [
      { title: 'Matcha', text: 'Preparación, textura y recetas de barra.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de matcha para barra: usucha, lattes y bebidas de temporada.',
    syllabus: [
      { title: 'Calentamiento', text: 'Calidad y batido.' },
      { title: 'Práctica guiada', text: 'Recetas de menú.' },
      { title: 'Cierre', text: 'Notas para tu carta.' }
    ],
    learn: ['Matcha', 'Latte', 'Textura', 'Menú'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('15', 'Agosto'),
      ...sesionQro('18', 'Agosto'),
      ...sesionMty('22', 'Agosto'),
      ...sesionQro('15', 'Septiembre'),
      ...sesionMty('19', 'Septiembre'),
      ...sesionGdl('26', 'Septiembre')
    ],
    seo: {
      title: 'Matchamanía | Sesiones Café Etrusca',
      description: 'Sesión gratuita de matcha en sucursales Etrusca, ago-sep 2026.',
      keywords: 'matcha,matchamanía,sesiones sabatinas,Café Etrusca'
    }
  }
  ,
  {
    id: null,
    slug: 'elixir-del-terror',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Elixir del terror',
    summary: 'Sesión gratuita de temporada para armar bebidas de terror listas para barra en octubre.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-elixir-del-terror.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-elixir-del-terror.webp`,
    highlights: [
      { title: 'Temporada de terror', text: 'Bebidas creativas con vibe Halloween.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de menú de terror: recetas, presentación y ritmo de barra para octubre.',
    syllabus: [
      { title: 'Calentamiento', text: 'Objetivo del día y mise en place.' },
      { title: 'Práctica guiada', text: 'Recetas y servicio.' },
      { title: 'Cierre', text: 'Notas para repetir en tu barra.' }
    ],
    learn: ['Bebidas de temporada', 'Presentación', 'Ritmo de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionGdl('03', 'Octubre'), ...sesionQro('05', 'Octubre'), ...sesionMty('10', 'Octubre')],
    seo: {
      title: 'Elixir del terror | Sesiones Café Etrusca',
      description: 'Sesión gratuita Elixir del terror en sucursales Etrusca, octubre 2026.',
      keywords: 'elixir del terror,sesiones sabatinas,Halloween,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'pumpkin-vibes',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Pumpkin vibes',
    summary: 'Sesión gratuita de bebidas pumpkin para la temporada de otoño.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: `${ASSETS_BASE_URL}/images/educacion/sesion-pumpkin-vibes.webp`,
    banner: `${ASSETS_BASE_URL}/images/educacion/sesion-pumpkin-vibes.webp`,
    highlights: [
      { title: 'Pumpkin season', text: 'Sabores y texturas de calabaza para barra.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de menú pumpkin: recetas, balance y servicio para otoño.',
    syllabus: [
      { title: 'Calentamiento', text: 'Ingredientes y flujo.' },
      { title: 'Práctica guiada', text: 'Recetas pumpkin y servicio.' },
      { title: 'Cierre', text: 'Notas para tu menú de temporada.' }
    ],
    learn: ['Sabores pumpkin', 'Menú de otoño', 'Ritmo de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('03', 'Octubre'),
      ...sesionGdl('10', 'Octubre'),
      ...sesionMty('17', 'Octubre'),
      ...sesionQro('19', 'Octubre'),
      ...sesionGdl('24', 'Octubre')
    ],
    seo: {
      title: 'Pumpkin vibes | Sesiones Café Etrusca',
      description: 'Sesión gratuita Pumpkin vibes en sucursales Etrusca, octubre 2026.',
      keywords: 'pumpkin vibes,sesiones sabatinas,otoño,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'un-otono-calido',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Un otoño cálido',
    summary: 'Sesión gratuita de bebidas cálidas y reconfortantes de otoño.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-un-otono-calido.webp',
    banner: '/assets/images/educacion/sesiones/sesion-un-otono-calido.webp',
    highlights: [
      { title: 'Otoño en taza', text: 'Bebidas calientes y especiadas para la temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de menú cálido de otoño: recetas, extracción y servicio.',
    syllabus: [
      { title: 'Calentamiento', text: 'Perfiles y mise en place.' },
      { title: 'Práctica guiada', text: 'Bebidas cálidas y servicio.' },
      { title: 'Cierre', text: 'Notas para repetir en barra.' }
    ],
    learn: ['Bebidas cálidas', 'Especias de temporada', 'Ritmo de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('17', 'Octubre'),
      ...sesionMty('24', 'Octubre'),
      ...sesionQro('26', 'Octubre'),
      ...sesionGdl('31', 'Octubre'),
      ...sesionMty('07', 'Noviembre')
    ],
    seo: {
      title: 'Un otoño cálido | Sesiones Café Etrusca',
      description: 'Sesión gratuita Un otoño cálido en sucursales Etrusca, oct-nov 2026.',
      keywords: 'otoño cálido,sesiones sabatinas,bebidas calientes,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'sorbos-de-chillout-en-otono',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Sorbos de ChillOut en otoño',
    summary: 'Sesión gratuita ChillOut con bebidas frescas adaptadas al otoño.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-sorbos-de-chillout-en-otono.webp',
    banner: '/assets/images/educacion/sesiones/sesion-sorbos-de-chillout-en-otono.webp',
    highlights: [
      { title: 'ChillOut de otoño', text: 'Recetas frías con vibe de temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica ChillOut: recetas frías, texturas y servicio para otoño.',
    syllabus: [
      { title: 'Calentamiento', text: 'Líneas ChillOut y mise en place.' },
      { title: 'Práctica guiada', text: 'Recetas y ensamble.' },
      { title: 'Cierre', text: 'Notas para tu barra.' }
    ],
    learn: ['ChillOut', 'Bebidas frías', 'Temporada', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionMty('31', 'Octubre'), ...sesionGdl('07', 'Noviembre'), ...sesionQro('10', 'Noviembre')],
    seo: {
      title: 'Sorbos de ChillOut en otoño | Sesiones Café Etrusca',
      description: 'Sesión gratuita ChillOut de otoño en sucursales Etrusca, oct-nov 2026.',
      keywords: 'chillout,sesiones sabatinas,otoño,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'cafe-de-temporada',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Café de temporada',
    summary: 'Sesión gratuita para trabajar cafés y bebidas de temporada en barra.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-cafe-de-temporada.webp',
    banner: '/assets/images/educacion/sesiones/sesion-cafe-de-temporada.webp',
    highlights: [
      { title: 'Café de temporada', text: 'Perfiles y recetas para nov-dic.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de café de temporada: extracción, recetas y servicio.',
    syllabus: [
      { title: 'Calentamiento', text: 'Perfiles y objetivo del día.' },
      { title: 'Práctica guiada', text: 'Recetas de temporada.' },
      { title: 'Cierre', text: 'Notas para tu menú.' }
    ],
    learn: ['Café de temporada', 'Extracción', 'Recetas', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('21', 'Noviembre'),
      ...sesionMty('21', 'Noviembre'),
      ...sesionQro('23', 'Noviembre'),
      ...sesionGdl('12', 'Diciembre'),
      ...sesionQro('15', 'Diciembre'),
      ...sesionMty('19', 'Diciembre')
    ],
    seo: {
      title: 'Café de temporada | Sesiones Café Etrusca',
      description: 'Sesión gratuita Café de temporada en sucursales Etrusca, nov-dic 2026.',
      keywords: 'café de temporada,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'tisanas-para-las-posadas',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Tisanas para las posadas',
    summary: 'Sesión gratuita de tisanas e infusiones para la temporada de posadas.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-tisanas-para-las-posadas.webp',
    banner: '/assets/images/educacion/sesiones/sesion-tisanas-para-las-posadas.webp',
    highlights: [
      { title: 'Tisanas de posadas', text: 'Infusiones y servicio para la temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de tisanas: tiempos de infusión, recetas y presentación.',
    syllabus: [
      { title: 'Calentamiento', text: 'Bases e infusiones.' },
      { title: 'Práctica guiada', text: 'Recetas de posadas.' },
      { title: 'Cierre', text: 'Notas para barra.' }
    ],
    learn: ['Tisanas', 'Infusiones', 'Temporada', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [...sesionGdl('28', 'Noviembre'), ...sesionQro('30', 'Noviembre'), ...sesionMty('05', 'Diciembre')],
    seo: {
      title: 'Tisanas para las posadas | Sesiones Café Etrusca',
      description: 'Sesión gratuita de tisanas para posadas en sucursales Etrusca, nov-dic 2026.',
      keywords: 'tisanas,posadas,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: null,
    slug: 'nochebuena-calida',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Nochebuena cálida',
    summary: 'Sesión gratuita de bebidas cálidas para la temporada de Nochebuena.',
    duration: '1 día',
    hours: '2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-nochebuena-calida.webp',
    banner: '/assets/images/educacion/sesiones/sesion-nochebuena-calida.webp',
    highlights: [
      { title: 'Nochebuena', text: 'Bebidas cálidas y festivas para diciembre.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Práctica de menú Nochebuena: recetas cálidas, aroma y servicio.',
    syllabus: [
      { title: 'Calentamiento', text: 'Ingredientes y flujo.' },
      { title: 'Práctica guiada', text: 'Recetas cálidas.' },
      { title: 'Cierre', text: 'Notas para tu menú festivo.' }
    ],
    learn: ['Bebidas cálidas', 'Temporada festiva', 'Ritmo de barra', 'Servicio'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('28', 'Noviembre'),
      ...sesionGdl('05', 'Diciembre'),
      ...sesionQro('07', 'Diciembre'),
      ...sesionMty('12', 'Diciembre'),
      ...sesionGdl('19', 'Diciembre')
    ],
    seo: {
      title: 'Nochebuena cálida | Sesiones Café Etrusca',
      description: 'Sesión gratuita Nochebuena cálida en sucursales Etrusca, nov-dic 2026.',
      keywords: 'nochebuena,sesiones sabatinas,bebidas cálidas,Café Etrusca'
    }
  },
  {
    id: 49,
    slug: 'un-invierno-chillout',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Un invierno ChillOut',
    summary: 'Sesión gratuita con ChillOut Mix: bases en polvo y premezclas para bebidas frías, calientes o frappé.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-un-invierno-chillout-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-un-invierno-chillout-card.webp',
    highlights: [
      { title: 'ChillOut Mix', text: 'Bases en polvo y premezclas para bebidas de temporada.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'ChillOut Mix cuenta con una línea de bases en polvo y premezclas para preparar bebidas tradicionales o de temporada, ya sea frías, calientes o frappé. Es un producto de alta calidad, buen rendimiento y excelente sabor.',
    syllabus: [
      { title: 'Versatilidad total', text: 'Ideal para preparaciones frías, calientes o en frappé.' },
      { title: 'Alta calidad y rendimiento', text: 'Optimiza la productividad y estandarización en tu barra.' },
      { title: 'Excelente sabor', text: 'Perfil aromático y delicioso que cautiva en cada sorbo.' }
    ],
    learn: ['Bebidas frías, calientes y frappé', 'Bases en polvo y premezclas', 'Rendimiento y estandarización', 'Perfil de sabor'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('09', 'Enero', 2027),
      ...sesionQro('11', 'Enero', 2027),
      ...sesionMty('16', 'Enero', 2027)
    ],
    seo: {
      title: 'Un invierno ChillOut | Sesiones Café Etrusca',
      description: 'Sesión gratuita Un invierno ChillOut: bases en polvo y premezclas en sucursales Etrusca, enero 2027.',
      keywords: 'un invierno chillout,chillout mix,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 50,
    slug: 'entre-capas-y-texturas',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Entre capas y texturas',
    summary: 'Sesión gratuita para elaborar foams y construir capas y texturas en bebidas de cafetería.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-entre-capas-y-texturas-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-entre-capas-y-texturas-card.webp',
    highlights: [
      { title: 'Foams y capas', text: 'Crema para batir, leche y los ingredientes de tu barra.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Aprende a elaborar y personalizar foams a partir de crema para batir, leche y muchos ingredientes que tienes en la barra, explorando sus aplicaciones en bebidas mediante técnicas de decoración, construcción de capas y combinación de texturas para desarrollar propuestas creativas en cafetería.',
    syllabus: [
      { title: 'Foams y versiones', text: 'Foams, milk foam, cloud foams, cheese foam y muchas versiones.' },
      { title: 'Decoración y capas', text: 'Técnicas de decoración y construcción de capas.' },
      { title: 'Combinación de texturas', text: 'Aplicaciones de los foams en bebidas de cafetería.' }
    ],
    learn: ['Elaborar foams', 'Personalizar foams', 'Construcción de capas', 'Combinación de texturas'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('09', 'Enero', 2027),
      ...sesionGdl('16', 'Enero', 2027),
      ...sesionQro('18', 'Enero', 2027)
    ],
    seo: {
      title: 'Entre capas y texturas | Sesiones Café Etrusca',
      description: 'Sesión gratuita Entre capas y texturas: foams, capas y texturas en sucursales Etrusca, enero 2027.',
      keywords: 'foams,cheese foam,cloud foam,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 51,
    slug: 'atrevete-a-probar-lo-innovador-en-2027',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Atrévete a probar lo innovador en 2027',
    summary: 'Sesión gratuita para conocer y poner en práctica nuevas tendencias y productos para tu barra.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-atrevete-a-probar-lo-innovador-en-2027-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-atrevete-a-probar-lo-innovador-en-2027-card.webp',
    highlights: [
      { title: 'Lo innovador en 2027', text: 'Tendencias, productos nuevos y su integración al menú.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Encuentro gratuito para conocer, explorar y poner en práctica nuevas tendencias dentro del mundo del café y las bebidas.',
    syllabus: [
      { title: 'Tendencias de consumo', text: 'Identificar los nuevos hábitos y preferencias que buscan hoy los clientes en barra y cafetería.' },
      { title: 'Nuevos productos', text: 'Explorar propuestas innovadoras, funcionales y versátiles para destacar nuestra oferta.' },
      { title: 'Integración al menú', text: 'Llevar estas ideas a la práctica para enriquecer nuestra carta y sorprender a cada cliente.' }
    ],
    learn: ['ChillOut Fruit y té concentrado', 'ChillOut Active Super Food', 'Tenzyu', 'Soup latte'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('23', 'Enero', 2027),
      ...sesionMty('06', 'Febrero', 2027)
    ],
    seo: {
      title: 'Atrévete a probar lo innovador en 2027 | Sesiones Café Etrusca',
      description: 'Sesión gratuita Atrévete a probar lo innovador en 2027 en sucursales Etrusca, ene-feb 2027.',
      keywords: 'tendencias 2027,tenzyu,chillout,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 52,
    slug: 'bebidas-que-enamoran',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Bebidas que enamoran',
    summary: 'Sesión gratuita para desarrollar bebidas especiales de San Valentín para tu cafetería.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-bebidas-que-enamoran-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-bebidas-que-enamoran-card.webp',
    highlights: [
      { title: 'San Valentín', text: 'Bebidas atractivas y comercialmente viables.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Desarrolla bebidas especiales para San Valentín, explorando técnicas de preparación, equilibrio de sabores y recursos de presentación que permitan crear propuestas atractivas y comercialmente viables para cafeterías.',
    syllabus: [
      { title: 'Preparación y sabor', text: 'Técnicas de preparación y equilibrio de sabores.' },
      { title: 'Presentación', text: 'Recursos de presentación para propuestas atractivas.' },
      { title: 'Recetario de temporada', text: 'Uso de bebidas del recetario de temporada.' }
    ],
    learn: ['Bebidas cremosas y dulces', 'Bebidas frutales y refrescantes', 'Bebidas con café y alternativas sin café', 'Bebidas de autor con presentaciones temáticas'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('23', 'Enero', 2027),
      ...sesionQro('25', 'Enero', 2027),
      ...sesionGdl('30', 'Enero', 2027)
    ],
    seo: {
      title: 'Bebidas que enamoran | Sesiones Café Etrusca',
      description: 'Sesión gratuita Bebidas que enamoran: San Valentín en sucursales Etrusca, enero 2027.',
      keywords: 'san valentín,bebidas que enamoran,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 53,
    slug: 'matchamania-recargado',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Matchamanía recargado',
    summary: 'Sesión gratuita con nuevas preparaciones de matcha para integrarlo como categoría propia en tu menú.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-matchamania-recargado-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-matchamania-recargado-card.webp',
    highlights: [
      { title: 'Matcha', text: 'Tipos, características y nuevas preparaciones.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Conoce y diferencia los principales tipos de matcha, identificando sus características y aplicaciones para desarrollar propuestas de bebidas y alimentos que permitan integrar el matcha como una categoría propia dentro del menú de una cafetería.',
    syllabus: [
      { title: 'Lattes y bebidas cremosas', text: 'Leches, sabores, espumas y capas.' },
      { title: 'Bebidas de autor', text: 'Combinaciones originales y perfiles diferenciados.' },
      { title: 'Mocktelería', text: 'Matcha con frutas, cítricos, tónicas y botánicos.' },
      { title: 'Repostería', text: 'Repostería, postres y otras preparaciones.' }
    ],
    learn: ['Tipos de matcha', 'Lattes y bebidas cremosas', 'Mocktelería con matcha', 'Repostería con matcha'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('30', 'Enero', 2027),
      ...sesionGdl('06', 'Febrero', 2027),
      ...sesionQro('08', 'Febrero', 2027)
    ],
    seo: {
      title: 'Matchamanía recargado | Sesiones Café Etrusca',
      description: 'Sesión gratuita Matchamanía recargado: nuevas preparaciones de matcha en sucursales Etrusca, ene-feb 2027.',
      keywords: 'matcha,matchamanía,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 54,
    slug: 'tea-and-refreshers',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Tea and refreshers',
    summary: 'Sesión gratuita para crear bebidas con tés y tisanas ChillOut y Tenzyu, con layering y refreshers.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-tea-and-refreshers-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-tea-and-refreshers-card.webp',
    highlights: [
      { title: 'Tés y refreshers', text: 'Layering y tés y tisanas ChillOut y Tenzyu.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Explora las posibilidades de aplicación de tés y tisanas ChillOut y Tenzyu en el desarrollo de bebidas contemporáneas, utilizando técnicas de layering y refreshers para ampliar las alternativas de preparación en cafeterías.',
    syllabus: [
      { title: 'Layering y refreshers', text: 'Técnicas para ampliar las alternativas de preparación en cafeterías.' },
      { title: 'Tendencias 2027', text: 'Inspiración en tendencias de consumo 2027.' },
      { title: 'Más usos de tus insumos', text: 'Otros usos de jarabes, concentrados, jams, bases en polvo y toda la gama de insumos con los que ya cuentas en una barra.' }
    ],
    learn: ['Bebidas florales y botánicas', 'Refreshers frutales y cítricos', 'Bebidas visuales con layering', 'Tés y tisanas ChillOut y Tenzyu'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('13', 'Febrero', 2027),
      ...sesionMty('20', 'Febrero', 2027),
      ...sesionQro('22', 'Febrero', 2027)
    ],
    seo: {
      title: 'Tea and refreshers | Sesiones Café Etrusca',
      description: 'Sesión gratuita Tea and refreshers: tés, tisanas y layering en sucursales Etrusca, febrero 2027.',
      keywords: 'tea and refreshers,tés,tisanas,layering,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 55,
    slug: 'el-lado-frio-del-cafe',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'El lado frío del café, Cold Brew',
    summary: 'Sesión gratuita de cold brew: extracción en frío y su aplicación en distintas bebidas.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-el-lado-frio-del-cafe-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-el-lado-frio-del-cafe-card.webp',
    highlights: [
      { title: 'Cold brew', text: 'Extracción en frío y recetas creativas.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Explora el potencial del café frío mediante la preparación de cold brew y su aplicación en distintas bebidas.',
    syllabus: [
      { title: 'Extracción', text: 'Proporción, molienda, tiempo y filtrado.' },
      { title: 'Aplicación', text: 'Construcción de bebidas.' },
      { title: 'Experimentación', text: 'Balance, presentación y degustación.' },
      { title: 'Degustación', text: 'Perfil, cuerpo y aromáticos.' }
    ],
    learn: ['Bases de la extracción en frío', 'Características sensoriales', 'Recetas creativas con cold brew', 'Degustación'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('13', 'Febrero', 2027),
      ...sesionGdl('20', 'Febrero', 2027),
      ...sesionQro('08', 'Marzo', 2027)
    ],
    seo: {
      title: 'El lado frío del café, Cold Brew | Sesiones Café Etrusca',
      description: 'Sesión gratuita El lado frío del café, Cold Brew, en sucursales Etrusca, feb-mar 2027.',
      keywords: 'cold brew,café frío,extracción en frío,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 56,
    slug: 'tisanas-en-primavera',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Tisanas en primavera',
    summary: 'Sesión gratuita para innovar con tisanas y salir de las preparaciones típicas calientes o frías.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-tisanas-en-primavera-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-tisanas-en-primavera-card.webp',
    highlights: [
      { title: 'Tisanas', text: 'Nuevas recetas con fruta y colores naturales.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Innova más allá de lo tradicional y aprende nuevas recetas para salir de las típicas preparaciones calientes o frías.',
    syllabus: [
      { title: 'Aprender nuevas recetas', text: 'Descubre técnicas creativas y combinaciones únicas para sorprender a tus clientes.' },
      { title: 'Salir de lo típico', text: 'Rompe la rutina de las clásicas bebidas calientes o frías con nuevas propuestas.' },
      { title: '13 sabores disponibles', text: 'Colores vibrantes, aromas envolventes y sabores intensos.' }
    ],
    learn: ['Nuevas recetas con tisanas', 'Fruta deshidratada, liofilizada y cristalizada', 'Colorantes 100% naturales', 'Endulzadas con agave'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionGdl('27', 'Febrero', 2027),
      ...sesionMty('13', 'Marzo', 2027),
      ...sesionGdl('20', 'Marzo', 2027)
    ],
    seo: {
      title: 'Tisanas en primavera | Sesiones Café Etrusca',
      description: 'Sesión gratuita Tisanas en primavera en sucursales Etrusca, feb-mar 2027.',
      keywords: 'tisanas,tisanas en primavera,sesiones sabatinas,Café Etrusca'
    }
  },
  {
    id: 57,
    slug: 'primavera-refrescante',
    kind: 'sesiones',
    kicker: 'Sesión',
    title: 'Primavera refrescante',
    summary: 'Sesión gratuita de bebidas atractivas y refrescantes con color y texturas de temporada.',
    duration: '1 día',
    hours: '1 a 2 horas',
    schedule: '10:00 a.m. - 12:00 p.m.',
    image: '/assets/images/educacion/sesiones/sesion-primavera-refrescante-card.webp',
    banner: '/assets/images/educacion/sesiones/sesion-primavera-refrescante-card.webp',
    highlights: [
      { title: 'Bebidas refrescantes', text: 'Experiencias únicas con texturas y colores.' },
      { title: 'Cupo limitado', text: 'Grupos chicos por sucursal.' },
      { title: 'Sin costo', text: 'Sesión gratuita de calendario Etrusca.' }
    ],
    synopsis: 'Bebidas atractivas y refrescantes: el objetivo es crear experiencias únicas jugando con texturas y colores.',
    syllabus: [
      { title: 'Atractivo visual y color', text: 'Jugar con tonos vibrantes y capas llamativas que cautivan a primera vista.' },
      { title: 'Frescura de temporada', text: 'Preparaciones heladas diseñadas para refrescar y consentir todos los gustos.' },
      { title: 'Juego de texturas', text: 'Combinar bases frappé, fruta natural, jellies y perlas explosivas.' }
    ],
    learn: ['Atractivo visual y color', 'Frescura de temporada', 'Juego de texturas', 'Bases frappé, jellies y perlas explosivas'],
    audience: ['Baristas.', 'Dueños de cafetería.', 'Alumnos Etrusca.'],
    includes: INCLUDES_SESIONES,
    dates: [
      ...sesionMty('27', 'Febrero', 2027),
      ...sesionGdl('13', 'Marzo', 2027),
      ...sesionMty('20', 'Marzo', 2027)
    ],
    seo: {
      title: 'Primavera refrescante | Sesiones Café Etrusca',
      description: 'Sesión gratuita Primavera refrescante en sucursales Etrusca, feb-mar 2027.',
      keywords: 'primavera refrescante,bebidas frías,sesiones sabatinas,Café Etrusca'
    }
  }

];

/**
 * Official SAP table (shared/kernel/data/course-catalog.data.ts) wins over the values above:
 * duration, effective hours, schedule, price and clave.
 */
export const COURSES: Course[] = RAW_COURSES.map((c) => {
  const cat = catalogByCourseSlug(c.slug);
  const course = !cat
    ? c
    : { ...c, duration: daysLabel(cat), hours: hoursLabel(cat), schedule: cat.schedule, clave: cat.clave, price: cat.price };
  if (course.kind !== 'sesiones') return course;
  return {
    ...course,
    dates: course.dates.map((d) => (d.hours === '4 h' ? { ...d, hours: '2 h' } : d))
  };
});

export const THIS_MONTH = [
  COURSES[0],
  COURSES[3],
  COURSES[6]
];

export interface PathItem {
  label: string;
  link?: string;
}

export interface FormationPath {
  name: string;
  tone: 'barista' | 'catador' | 'tostador' | 'lover';
  items: PathItem[];
}

export const PATHS: FormationPath[] = [
  {
    name: 'Barista',
    tone: 'barista',
    items: [
      { label: 'Formación básico', link: '/educacion/talleres/formacion-barista' },
      { label: 'Especializado', link: '/taller-para-baristas-especializados' },
      { label: 'Arte latte básico', link: '/taller-de-arte-latte-nivel-basico' },
      { label: 'Especializado', link: '/taller-de-arte-latte-especializados' },
      { label: 'Bubble tea básico / especializado', link: '/taller-de-bubble-tea-&-iced-coffee' },
      { label: 'Bebidas frías', link: '/educacion/talleres/bebidas-frias' },
      { label: 'Experiencias', link: '/educacion/experiencias' },
      { label: 'Brew & Cold Brew', link: '/taller-de-brew-bar' }
    ]
  },
  {
    name: 'Catador',
    tone: 'catador',
    items: [
      { label: 'Experiencias', link: '/educacion/experiencias' },
      { label: 'Tostado', link: '/taller-basico-de-tostado-de-cafe' }
    ]
  },
  {
    name: 'Tostador',
    tone: 'tostador',
    items: [
      { label: 'Experiencias', link: '/educacion/experiencias' }
    ]
  },
  {
    name: 'Coffee lover',
    tone: 'lover',
    items: [
      { label: 'Formación básico', link: '/educacion/talleres/formacion-barista' },
      { label: 'Arte latte básico', link: '/taller-de-arte-latte-nivel-basico' },
      { label: 'Brew / Cold Brew', link: '/taller-de-brew-bar' },
      { label: 'Experiencias', link: '/educacion/experiencias' },
      { label: 'Bubble tea básico / especializado', link: '/taller-de-bubble-tea-&-iced-coffee' },
      { label: 'Bebidas frías', link: '/educacion/talleres/bebidas-frias' }
    ]
  }
];

export interface ScaCert {
  id: string;
  label: string;
  lines: string[];
  icon: string;
}

export interface Barista {
  name: string;
  place: string;
  role?: string;
  photo: string;
  certs: string[];
}

export const SCA_CERTS: ScaCert[] = [
  { id: 'intro', label: 'Introducción café', lines: ['INTRODUCCIÓN CAFÉ'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/INTRODUCCION%20CAFE.svg` },
  { id: 'barista', label: 'Barista', lines: ['BARISTA FUNDAMENTOS', 'BARISTA INTERMEDIO'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/BARISTAS%20FUNDAMENTOS-INTERMEDIO.svg` },
  { id: 'brew', label: 'Brew', lines: ['BREW FUNDAMENTOS', 'BREW INTERMEDIO'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/BREW%20FUNDAMENTOS-INTERMEDIO.svg` },
  { id: 'tostado', label: 'Tostado', lines: ['TOSTADO FUNDAMENTOS', 'TOSTADO INTERMEDIO'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/TOSTADO%20FUNDAMENTOS-INTERMEDIO.svg` },
  { id: 'tea', label: 'Professional tea', lines: ['PROFESSIONAL TEA'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/PROFESSIONAL%20TEA.svg` },
  { id: 'green', label: 'Green coffee', lines: ['GREEN COFFEE'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/GREEN%20COFFEE.svg` },
  { id: 'sensory', label: 'Sensory skills', lines: ['SENSORY SKILLS'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/SENSORY%20SKILLS.svg` },
  { id: 'qgrader', label: 'Q Grader', lines: ['Q GRADER'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/Q%20GRADER.svg` },
  { id: 'cva', label: 'CVA', lines: ['CVA'], icon: `${ASSETS_BASE_URL}/images/educacion/iconos-certificados/CVA.svg` }
];

export const LEARN_ITEMS = [
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-coffee.webp`, label: 'Bases técnicas reales' },
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-machine.webp`, label: 'Práctica con equipo profesional' },
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-person.webp`, label: 'Acompañamiento de instructores' },
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-docs.webp`, label: 'Material de apoyo' },
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-diploma.webp`, label: 'Certificado de participación' },
  { icon: `${ASSETS_BASE_URL}/images/educacion/icon-book.webp`, label: 'Aplicación inmediata' }
];

export const METHODOLOGY = [
  { n: '1', title: 'Conoce los fundamentos' },
  { n: '2', title: 'Practica con tu guía' },
  { n: '3', title: 'Resuelve dudas en tiempo real' },
  { n: '4', title: 'Aplica lo aprendido' }
];

export const FAQ = [
  { q: '¿Necesito tener conocimientos previos?', a: 'Depende del programa. Los cursos de emprendedores y coffee lover no requieren experiencia previa. Los de tostado, catación o SCA sí recomiendan bases técnicas.' },
  { q: '¿Qué incluye el curso?', a: 'Material de apoyo, prácticas guiadas, uso de equipos profesionales, acompañamiento del instructor y diploma de participación.' },
  { q: '¿Qué sucede si llego tarde?', a: 'Te pedimos puntualidad para no perder el bloque teórico. Si hay un imprevisto, avísanos para reubicarte en el grupo.' },
  { q: '¿Cómo puedo apartar mi lugar?', a: 'Escríbenos con un asesor o reserva desde el calendario. El lugar se confirma con el anticipo indicado.' },
  { q: '¿Debo llevar algo?', a: 'Ropa cómoda y cerrada. El resto del material y equipo lo ponemos nosotros.' },
  { q: '¿Qué pasa si no puedo asistir en la fecha programada?', a: 'Puedes reprogramar con aviso previo según la política de la sucursal, sujeto a cupo de la siguiente fecha.' }
];

export const QUIZ = [
  {
    q: '¿Cuál es tu nivel de experiencia con el café?',
    options: [
      { label: 'Principiante', hint: 'Soy nuevo en el mundo del café y quiero explorar las bases, desde el grano hasta la taza.', path: 'cursos' },
      { label: 'Intermedio', hint: 'Tengo algo de experiencia técnica o en barra y busco profesionalizar mis conocimientos para emprender.', path: 'cursos' },
      { label: 'Avanzado', hint: 'Soy barista con experiencia o tostador y busco perfeccionar mi técnica con certificaciones internacionales.', path: 'talleres' }
    ]
  },
  {
    q: '¿Qué te interesa más ahora?',
    options: [
      { label: 'Abrir o mejorar mi cafetería', hint: 'Negocio, costos y operación.', path: 'cursos' },
      { label: 'Técnica de barra', hint: 'Latte art, extracción y servicio.', path: 'talleres' },
      { label: 'Cata y sentidos', hint: 'Perfiles, té y experiencias.', path: 'experiencias' }
    ]
  },
  {
    q: '¿Cuánto tiempo puedes invertir?',
    options: [
      { label: 'Un sábado', hint: '4 horas o menos.', path: 'sesiones' },
      { label: 'Un día completo', hint: 'Taller o experiencia.', path: 'talleres' },
      { label: 'Un fin de semana', hint: 'Curso de 2 días.', path: 'cursos' }
    ]
  },
  {
    q: '¿Cuál es tu objetivo principal?',
    options: [
      { label: 'Emprender', hint: 'Convertir la pasión en negocio.', path: 'cursos' },
      { label: 'Certificarme', hint: 'SCA y estándares internacionales.', path: 'cursos' },
      { label: 'Disfrutar y conocer', hint: 'Coffee lover y experiencias.', path: 'experiencias' }
    ]
  },
  {
    q: '¿Prefieres aprender cómo?',
    options: [
      { label: 'En grupo y comunidad', hint: 'Sesiones sabatinas.', path: 'sesiones' },
      { label: 'Con práctica intensa', hint: 'Talleres de especialización.', path: 'talleres' },
      { label: 'Con ruta completa', hint: 'Cursos de formación.', path: 'cursos' }
    ]
  }
];

export const AUDIENCE_LISTING = [
  'Emprendedores',
  'Baristas que desean reforzar sus bases',
  'Dueños de cafeterías',
  'Amantes del café',
  'Equipos que deseen capacitarse'
];

export const BARISTAS: Barista[] = [
  { name: 'Ana García', place: 'CEDIS Vallejo, CDMX', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/ANA%20GARCIA.webp`, certs: ['barista', 'brew', 'qgrader', 'cva'] },
  { name: 'Araceli García', place: 'CEDIS Vallejo, CDMX', role: 'Barista líder · juez internacional', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/ARACELI%20GARCIA.webp`, certs: ['intro', 'barista', 'brew', 'tostado', 'tea', 'green', 'sensory', 'qgrader', 'cva'] },
  { name: 'Eder Valdez', place: 'Sucursal Monterrey', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/EDER%20VALDEZ.webp`, certs: ['barista'] },
  { name: 'Esmeralda Martínez', place: 'Sucursal Zona Rosa, CDMX', role: 'Barista instructor', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/VANESSA.webp`, certs: ['barista'] },
  { name: 'Fernando Hernández', place: 'CEDIS Vallejo, CDMX', role: 'Instructor Barista', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/FERNANDO%20HERNANDEZ.webp`, certs: ['barista', 'cva'] },
  { name: 'Gabriela Pérez', place: 'Sucursal Tijuana', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/GABRIELA%20PEREZ.webp`, certs: ['barista', 'brew'] },
  { name: 'Héctor Hernández', place: 'CEDIS Vallejo, CDMX', role: 'Formación continua', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/HECTOR%20HERNANDEZ.webp`, certs: ['tostado', 'qgrader', 'cva'] },
  { name: 'Hermelinda Flores', place: 'Sucursal León', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/HERMELINDA%20FLORES.webp`, certs: ['barista', 'brew'] },
  { name: 'Humberto Ramiro', place: 'Sucursal Puebla', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/HUMBERTO%20RAMIRO.webp`, certs: ['barista', 'brew'] },
  { name: 'Jorge Gutiérrez', place: 'Sucursal Querétaro', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/JORGE%20ADRIAN.webp`, certs: ['barista', 'brew'] },
  { name: 'Julio Aguilar', place: 'CEDIS Vallejo, CDMX', role: 'Barista instructor', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/JULIO%20AGUILAR.webp`, certs: ['barista', 'brew', 'qgrader', 'cva'] },
  { name: 'Luis Guardado', place: 'Sucursal Guadalajara', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/LUIS%20ALBERTO.webp`, certs: ['barista', 'brew', 'cva'] },
  { name: 'Mariana Quiroz', place: 'Sucursal Viaducto, CDMX', role: 'Barista instructor', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/MARIANA%20QUIROZ.webp`, certs: ['barista', 'brew'] },
  { name: 'Ribian Caamal', place: 'Sucursal Mérida', photo: `${ASSETS_BASE_URL}/images/educacion/baristas/RIBIAN%20EMMANUEL.webp`, certs: ['barista', 'brew'] }
];

export function categoryBySlug(slug: string | null) {
  return EDU_NAV.find(c => c.slug === slug) ?? null;
}


const MONTH_INDEX: Record<string, number> = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11
};

/** Interpreta una fecha de curso (día + mes en español, o start ISO). Fin del día local. */
export function courseDateToDate(date: CourseDate, ref: Date = new Date()): Date | null {
  if (date.start) {
    const parsed = new Date(date.start);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const monthKey = (date.month || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
  const month = MONTH_INDEX[monthKey];
  const day = parseInt(String(date.days ?? '').replace(/[^\d].*/, ''), 10);
  if (month == null || !Number.isFinite(day) || day < 1) return null;
  const year = ref.getFullYear();
    // Año actual: fin del día para que la sesión de hoy siga visible.
  // Cruce dic→ene: si ya pasó y el mes es temprano mientras hoy es fin de año, usa el siguiente.
  let dt = new Date(year, month, day, 23, 59, 59, 999);
  const startOfToday = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate()).getTime();
  if (dt.getTime() < startOfToday && month <= 1 && ref.getMonth() >= 10) {
    dt = new Date(year + 1, month, day, 23, 59, 59, 999);
  }
  return dt;
}

export function isCourseDatePast(date: CourseDate, ref: Date = new Date()): boolean {
  const dt = courseDateToDate(date, ref);
  if (!dt) return false;
  return dt.getTime() < ref.getTime();
}

export function upcomingCourseDates(dates: CourseDate[] | undefined, ref: Date = new Date()): CourseDate[] {
  return (dates || []).filter((d) => !isCourseDatePast(d, ref));
}

/**
 * true solo si queda al menos una fecha vigente. Sin fechas (placeholder) → false: la sesión/experiencia
 * sale del hub y del sitemap hasta tener fechas reales (tarea 7, punto 2).
 */
export function hasUpcomingCourseDates(course: Pick<Course, 'dates'>, ref: Date = new Date()): boolean {
  const dates = course.dates || [];
  if (!dates.length) return false;
  return upcomingCourseDates(dates, ref).length > 0;
}
export function coursesByKind(kind: EduKind) {
  return COURSES.filter((c) => c.kind === kind && !c.hidden).filter((c) =>
    kind === 'sesiones' || kind === 'experiencias' ? hasUpcomingCourseDates(c) : true
  );
}

export function courseBySlug(slug: string | null) {
  return COURSES.find(c => c.slug === slug) ?? null;
}
