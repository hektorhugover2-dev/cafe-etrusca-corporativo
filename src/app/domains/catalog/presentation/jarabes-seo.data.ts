/**
 * Textos SEO de la categoría /insumos-para-cafeterias/jarabes/
 * (brief 2026-12-03-brief-jarabes-para-cafe). Sin precios, stock ni claims pendientes.
 * Los enlaces de ficha se arman con los slugs del snapshot de la API (product-sheets.data.ts, 2026-11-26; coinciden con el sitemap del 3 dic 2026). No se importa el snapshot completo.
 */
/** code → slug verificado en el snapshot / sitemap. */
const SHEET_SLUGS: Record<string, string> = {
  'IJA-151': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-VAINILLA-BOTELLA-1l',
  'IJA-039': 'TORANI-JARABE-CLASICO-SABOR-VAINILLA-BOTELLA-750ml',
  'IJA-114': 'TORANI-JARABE-SUGAR-FREE-SABOR-VAINILLA-BOTELLA-750ml',
  'IJA-082': 'TORANI-JARABE-PUREMADE-SABOR-VAINILLA-BOTELLA-750ml',
  'IJA-152': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-VAINILLA-FRANCESA-1l',
  'IJA-022': 'TORANI-JARABE-CLASICO-SABOR-VAINILLA-FRANCESA-BOTELLA-750ml',
  'IJA-122': 'TORANI-JARABE-SUGAR-FREE-SABOR-VAINILLA-FRANCESA-BOTELLA-750ml',
  'IJA-150': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-CARAMELO-BOTELLA-1l',
  'IJA-003': 'TORANI-JARABE-CLASICO-SABOR-CARAMEL-BOTELLA-750ml',
  'IJA-107': 'TORANI-JARABE-SUGAR-FREE-SABOR-CARAMELO-BOTELLA-750ml',
  'IJA-056': 'TORANI-JARABE-CLASICO-SABOR-CARAMELO-SALADO-BOTELLA-750ml',
  'IJA-153': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-CREMA-DE-AVELLANA-BOTELLA-1l',
  'IJA-023': 'TORANI-JARABE-CLASICO-SABOR-AVELLANA-BOTELLA-750ml',
  'IJA-106': 'TORANI-JARABE-SUGAR-FREE-SABOR-AVELLANA-BOTELLA-750ml',
  'IJA-076': 'TORANI-JARABE-PUREMADE-SABOR-AVELLANA-BOTELLA-750ml',
  'IJA-015': 'TORANI-JARABE-CLASICO-SABOR-CEREZA-BOTELLA-750ml',
  'IJA-115': 'TORANI-JARABE-SUGAR-FREE-SABOR-CEREZA-NEGRA-BOTELLA-750ml',
  'IJA-144': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-FRESA-BOTELLA-1l',
  'IJA-032': 'TORANI-JARABE-CLASICO-SABOR-FRESA-BOTELLA-750ml',
  'IJA-120': 'TORANI-JARABE-SUGAR-FREE-SABOR-FRESA-BOTELLA-750ml',
  'IJA-005': 'TORANI-JARABE-CLASICO-SABOR-CHOCOLATE-BLANCO-BOTELLA-750ml',
  'IJA-108': 'TORANI-JARABE-SUGAR-FREE-SABOR-CHOCOLATE-BLANCO-BOTELLA-750ml',
  'IJA-148': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-CREMA-IRLANDESA-BOTELLA-1l',
  'IJA-017': 'TORANI-JARABE-CLASICO-SABOR-CREMA-IRLANDESA-BOTELLA-750ml',
  'IJA-117': 'TORANI-JARABE-SUGAR-FREE-SABOR-CREMA-IRLANDESA-BOTELLA-750ml',
  'IJA-016': 'TORANI-JARABE-CLASICO-SABOR-COCO-BOTELLA-750ml',
  'IJA-109': 'TORANI-JARABE-SUGAR-FREE-SABOR-COCO-BOTELLA-750ml',
  'IJA-012': 'TORANI-JARABE-CLASICO-SABOR-BLUEBERRY-BOTELLA-750ml',
  'IJA-149': 'CHILLOUT-JARABE-DE-AGAVE-AZUL-SABOR-AMARETTO-BOTELLA-1l'
};


export const JARABES_SEO_TITLE = 'Jarabes para café y cafetería: sabores y usos | Café Etrusca';
export const JARABES_SEO_DESCRIPTION =
  'Jarabes para café y cafetería: ChillOut y Torani Clásico, Sugar Free y Puremade. Elige por línea y bebida, revisa recetas en ml y calcula tu precio.';
export const JARABES_SEO_IMAGE_ALT = 'Jarabes ChillOut y Torani para café y cafetería';
export const JARABES_CALC_PATH = '/calculadora-de-precios';
export const JARABES_PAGE_PATH = '/insumos-para-cafeterias/jarabes/';
export const JARABES_INTRO =
  'Los jarabes para café son saborizantes líquidos que se dosifican en la bebida para repetir el mismo sabor en cada vaso y ampliar el menú de tu cafetería. En Café Etrusca hay cuatro líneas: ChillOut (jarabe de agave azul, botella de 1 L) y Torani en versión Clásico, Sugar Free y Puremade (botella de 750 ml). Elige por sabor, línea y tipo de bebida, y calcula tu precio.';

export interface JarabesSheetLink {
  code: string;
  href: string;
  label?: string;
}

export interface JarabesFlavorRow {
  sabor: string;
  chillout: JarabesSheetLink | null;
  clasico: JarabesSheetLink | null;
  sugarFree: JarabesSheetLink | null;
  puremade: JarabesSheetLink | null;
}

export interface JarabesDrinkRow {
  tipo: string;
  receta: string;
  jarabe: string;
  vaso: string;
  href: string;
}

export interface JarabesFaqPart {
  t: string;
  route?: string;
}

export interface JarabesFaqItem {
  q: string;
  a: string;
  parts: JarabesFaqPart[];
  anchor?: string;
}

function sheet(code: string, label?: string): JarabesSheetLink {
  const slug = SHEET_SLUGS[code];
  if (!slug) {
    throw new Error('Ficha de jarabe sin slug verificado: ' + code);
  }
  return { code, href: '/Producto/Detalle/' + code + '/' + slug + '/', label };
}

export const JARABES_FLAVOR_ROWS: JarabesFlavorRow[] = [
  { sabor: 'Vainilla', chillout: sheet('IJA-151'), clasico: sheet('IJA-039'), sugarFree: sheet('IJA-114'), puremade: sheet('IJA-082') },
  { sabor: 'Vainilla francesa', chillout: sheet('IJA-152'), clasico: sheet('IJA-022'), sugarFree: sheet('IJA-122'), puremade: null },
  { sabor: 'Caramelo', chillout: sheet('IJA-150'), clasico: sheet('IJA-003', 'Caramel'), sugarFree: sheet('IJA-107'), puremade: null },
  { sabor: 'Caramelo salado', chillout: null, clasico: sheet('IJA-056'), sugarFree: null, puremade: null },
  { sabor: 'Avellana', chillout: sheet('IJA-153', 'Crema de avellana'), clasico: sheet('IJA-023'), sugarFree: sheet('IJA-106'), puremade: sheet('IJA-076') },
  { sabor: 'Cereza', chillout: null, clasico: sheet('IJA-015'), sugarFree: sheet('IJA-115', 'Cereza negra'), puremade: null },
  { sabor: 'Fresa', chillout: sheet('IJA-144'), clasico: sheet('IJA-032'), sugarFree: sheet('IJA-120'), puremade: null },
  { sabor: 'Chocolate blanco', chillout: null, clasico: sheet('IJA-005'), sugarFree: sheet('IJA-108'), puremade: null },
  { sabor: 'Crema irlandesa', chillout: sheet('IJA-148'), clasico: sheet('IJA-017'), sugarFree: sheet('IJA-117'), puremade: null },
  { sabor: 'Coco', chillout: null, clasico: sheet('IJA-016'), sugarFree: sheet('IJA-109'), puremade: null },
  { sabor: 'Blueberry', chillout: null, clasico: sheet('IJA-012'), sugarFree: null, puremade: null }
];

export const JARABES_DRINKS: JarabesDrinkRow[] = [
  { tipo: 'Latte caliente', receta: 'Pretzel Latte', jarabe: '30 ml de jarabe Torani Caramelo salado', vaso: '360 ml', href: '/recetas/pretzel-latte/' },
  { tipo: 'Latte', receta: 'Cake Cherry Latte', jarabe: '15 ml de jarabe Torani Cereza', vaso: '360 ml', href: '/recetas/cake-cherry/' },
  { tipo: 'Iced coffee', receta: 'Iced Coffee Coconut', jarabe: '15 ml de Torani Crema Irlandesa', vaso: '360 ml', href: '/recetas/iced-coffee-coconut/' },
  { tipo: 'Cold brew', receta: 'Tropical cold brew', jarabe: '45 ml de jarabe Torani Clásico Coco', vaso: '480 ml', href: '/recetas/tropical-cold-brew/' },
  { tipo: 'Cold brew', receta: 'Calabaza brûlée', jarabe: '45 ml de Torani Pumpkin Pie (en la crema batida)', vaso: '480 ml', href: '/recetas/calabaza-brulee/' },
  { tipo: 'Espresso y postre', receta: 'Affogato de Otoño', jarabe: '20 ml de Torani Avellana', vaso: '480 ml', href: '/recetas/affogato-de-otono/' },
  { tipo: 'Chai', receta: 'Chai caramel', jarabe: '30 ml de jarabe ChillOut Caramelo', vaso: 'bebida caliente', href: '/recetas/chai-caramel/' },
  { tipo: 'Soda italiana', receta: 'Soda italiana', jarabe: '30 ml de ChillOut Jarabes sabor frutal', vaso: '480 ml', href: '/recetas/soda-italiana-480ml/' },
  { tipo: 'Soda', receta: 'Sparkling cherry', jarabe: '30 ml de jarabe Torani Clásico Cereza', vaso: '480 ml', href: '/recetas/sparkling-cherry/' },
  { tipo: 'Frappé / frozen', receta: 'Fresandía frozen', jarabe: '30 ml de ChillOut Jarabes fresa', vaso: '480 ml', href: '/recetas/fresandia-frozen/' }
];

function faq(q: string, parts: JarabesFaqPart[], anchor?: string): JarabesFaqItem {
  return { q, parts, a: parts.map((p) => p.t).join(''), anchor };
}

export const JARABES_FAQS: JarabesFaqItem[] = [
  faq('¿Qué jarabes para café vende Café Etrusca?', [
    { t: 'Cuatro líneas: ChillOut (jarabe de agave azul, botella de 1 L) y Torani Clásico, Sugar Free y Puremade (botella de 750 ml). Los sabores Torani completos están en la ' },
    { t: 'página de jarabes Torani', route: '/insumos-para-cafeterias/jarabes/torani/' },
    { t: '.' }
  ]),
  faq('¿Cuál es la diferencia entre jarabe Clásico, Sugar Free y Puremade?', [
    { t: 'Clásico tiene base de azúcar de caña; Sugar Free usa edulcorantes (sucralosa y acesulfame K en las fichas revisadas); Puremade lista azúcar de caña, agua y saborizantes naturales en las fichas de vainilla y avellana. La lista de ingredientes completa está en la ficha de cada sabor.' }
  ]),
  faq('¿Qué jarabes sin azúcar tienen?', [
    { t: 'Torani Sugar Free, con sabores como vainilla, caramelo, avellana, fresa y coco. Revisa más opciones en ' },
    { t: 'jarabes y bases sin azúcar', route: '/insumos-para-cafeterias/bienestar/' },
    { t: '.' }
  ]),
  faq('¿Qué sabores de jarabe se usan más en el café?', [
    { t: 'Los sabores que más se buscan en nuestro sitio son vainilla, caramelo, avellana y cereza. Vainilla, caramelo y avellana están en Torani Clásico, en Sugar Free y en ChillOut (en ChillOut, la avellana es «crema de avellana»); la cereza está en Clásico y como cereza negra en Sugar Free.' }
  ]),
  faq('¿Cuántos mililitros de jarabe lleva una bebida?', [
    { t: 'Depende del vaso y de tu receta. En las recetas publicadas de Café Etrusca, un latte de 360 ml lleva 15 ml de jarabe de cereza o 30 ml de caramelo salado, y un cold brew de 480 ml lleva 45 ml de jarabe de coco. Para calcular la dosis, cuántas bebidas rinde una botella y cuánto cuesta el jarabe por vaso, usa la ' },
    { t: 'guía de pumps', route: '/blog/cuantos-pumps-de-jarabe-por-bebida/' },
    { t: '.' }
  ], 'cuantos-ml-de-jarabe'),
  faq('¿Cómo sé cuántas bebidas rinde una botella de jarabe?', [
    { t: 'Divide los mililitros de la botella entre los mililitros de jarabe de cada bebida. En la ' },
    { t: 'guía de pumps', route: '/blog/cuantos-pumps-de-jarabe-por-bebida/' },
    { t: ' está la fórmula completa.' }
  ]),
  faq('¿Los jarabes sirven para bebidas frías y calientes?', [
    { t: 'Sí. Las fichas de Torani Clásico que traen el dato indican «bebidas calientes y frías», y las recetas publicadas incluyen lattes calientes, cold brew, sodas y frappés.' }
  ])
];

export function jarabesCollectionJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': 'https://cafeetrusca.com/insumos-para-cafeterias/jarabes/#page',
    url: 'https://cafeetrusca.com/insumos-para-cafeterias/jarabes/',
    name: 'Jarabes para café y cafetería: sabores y usos',
    inLanguage: 'es-MX',
    isPartOf: { '@type': 'WebSite', name: 'Café Etrusca', url: 'https://cafeetrusca.com/' }
  };
}

export function jarabesFaqJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': 'https://cafeetrusca.com/insumos-para-cafeterias/jarabes/#faq',
    mainEntity: JARABES_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
}

export function flavorCellText(cell: JarabesSheetLink | null): string {
  if (!cell) return '—';
  return cell.label ? cell.code + ' (' + cell.label + ')' : cell.code;
}