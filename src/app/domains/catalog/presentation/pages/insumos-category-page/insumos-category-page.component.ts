import { uniqueFlavors } from '../../components/flavors-modal/flavor-count';
import { flavorFromName as sharedFlavorFromName } from '../../components/flavors-modal/catalog-flavors.service';
import { FlavorsModalComponent } from '../../components/flavors-modal/flavors-modal.component';
import { HeroCrumbsComponent, HeroCrumb, breadcrumbJsonLd } from '../../../../../shared/ui/hero-crumbs/hero-crumbs.component';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InsumosNavComponent } from '../../components/insumos-nav/insumos-nav.component';
import { RecipeCardComponent } from '../../../../../shared/ui/recipe-card/recipe-card.component';
import { InsumosCtaComponent } from '../../components/insumos-cta/insumos-cta.component';
import { SeleccionCardsComponent } from '../../components/seleccion-cards/seleccion-cards.component';
import { JARABES_SEO_TITLE, JARABES_SEO_DESCRIPTION, JARABES_SEO_IMAGE_ALT, JARABES_CALC_PATH, JARABES_FLAVOR_ROWS, JARABES_DRINKS, JARABES_FAQS, jarabesCollectionJsonLd, jarabesFaqJsonLd, flavorCellText } from '../../jarabes-seo.data';
import { SELECCION_CARDS, SeleccionCard } from '../../seleccion-cards.data';
import { ScrollWaveComponent } from '../../../../../shared/ui/scroll-wave/scroll-wave.component';
import {
  InsumosCategory,
  findCategory
} from '../../insumos.data';
import { inspiraRecipes } from '../../insumos-inspira';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import { ASSETS_BASE_URL } from '../../../../../shared/kernel/config/assets-url';
import { apiUrl } from '../../../../../shared/kernel/config/api-url';
import { BuyModalService } from '../../components/buy-modal/buy-modal.service';

const JAR = `${ASSETS_BASE_URL}/images/insumos/jarabes`;

/** Flag reversible: oculta la linea Mini caramelos en /insumos-para-cafeterias/toppings/. Los datos de la linea se conservan. */
const HIDE_TOPPINGS_MINI_CARAMELOS = true;

@Component({
  selector: 'app-insumos-category-page',
  standalone: true,
  imports: [FlavorsModalComponent, HeroCrumbsComponent, RouterLink, RecipeCardComponent, InsumosNavComponent, InsumosCtaComponent, ScrollWaveComponent, SeleccionCardsComponent],
  templateUrl: './insumos-category-page.component.html',
  styleUrls: ['../../insumos-theme.scss', '../../jarabes-theme.scss', '../../pures-theme.scss']
})
export class InsumosCategoryPageComponent implements OnInit, OnDestroy {
  /** Base de imágenes/videos (CDN R2 o /assets local). Ver assets-url.ts */
  protected readonly assetsBase = ASSETS_BASE_URL;
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private buyModal = inject(BuyModalService);

  /** Búsqueda en la tienda en línea para una card de Líneas: el nombre de la línea tal como se muestra (Torani + sublínea si hace falta). */
  storeSearchTerm(line: { name: string; brand?: string }): string {
    const name = (line.name || '').trim();
    const brand = (line.brand || '').trim();
    if (/^torani$/i.test(brand) && !/torani/i.test(name)) return `Torani ${name}`;
    return name;
  }

  storeSearchUrl(line: { name: string; brand?: string }): string {
    // La tienda busca sin acentos: se quitan sólo en la consulta (el nombre mostrado no cambia).
    const q = this.storeSearchTerm(line).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return `https://tienda.cafeetrusca.com/productos?search=${encodeURIComponent(q)}`;
  }

  /** "Comprar" de las cards de Líneas: abre el modal (en línea / sucursal / asesoría). Ctrl/Cmd/Shift+clic abre la tienda directo. */
  buyLine(line: { name: string; brand?: string }, ev: MouseEvent): void {
    if (!this.isBrowser || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
    ev.preventDefault();
    const url = this.storeSearchUrl(line);
    this.buyModal.open(
      { title: this.storeSearchTerm(line), brand: line.brand, onlineUrl: url, fallbackUrl: url, fallbackLabel: 'la tienda en línea' },
      ev
    );
  }
  /** Vapor animado sobre la taza del hero de Tisanas: solo en cliente y sin prefers-reduced-motion. */
  readonly steamOn = signal(false);
  private readonly steamInit = afterNextRender(() => {
    if (!this.isBrowser) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.steamOn.set(true);
  });
  presentations: Record<string, { src: string; alt: string }[]> = {};
  slideAt: Record<string, number> = {};
  private slideTimer: ReturnType<typeof setInterval> | null = null;
  private readonly productCacheTtlMs = 12 * 60 * 60 * 1000;
  private readonly productMemory = new Map<string, Array<Record<string, string>>>();
  private readonly productInflight = new Map<string, Promise<Array<Record<string, string>>>>();
  cat: InsumosCategory | null = null;
  crumbs: HeroCrumb[] = [];
  menu = inspiraRecipes('general');

  /** "Nuestra selección": 3 cards-link a apartados relacionados (ver seleccion-cards.data.ts). */
  get seleccionCards(): SeleccionCard[] {
    return SELECCION_CARDS[this.cat?.slug ?? ''] ?? [];
  }

  readonly calcPath = JARABES_CALC_PATH;
  readonly jarabesFlavorRows = JARABES_FLAVOR_ROWS;
  readonly jarabesDrinks = JARABES_DRINKS;
  readonly jarabesFaqs = JARABES_FAQS;
  flavorCellText = flavorCellText;

  jarabesLines = [
    {
      name: 'ChillOut',
      brand: 'ChillOut',
      sub: '',
      description: 'Una marca mexicana con opciones para desarrollar, complementar y dar personalidad a bebidas frías y calientes.',
      sabores: '14 opciones',
      presentacion: '1 L',
      rendimiento: 'Aprox. 30 bebidas de 450 ml',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/jarabes-chillout.webp`,
      blob: JAR + '/blob-coral.webp',
      tone: 'coral',
      icons: { sabor: JAR + '/icon-sabor-coral.webp', pres: JAR + '/icon-pres-coral.webp', rend: JAR + '/icon-rend-coral.webp' }
    },
    {
      name: 'Clásico',
      brand: 'Torani',
      sub: 'CLÁSICO',
      description: 'Jarabe con una amplia variedad de sabores para agregar sabor a cafés, cócteles, postres y más.',
      sabores: '60 opciones',
      presentacion: '750 ml',
      rendimiento: 'Aprox. 25 bebidas de 450 ml',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/jarabes-clasico.webp`,
      blob: JAR + '/blob-yellow.webp',
      tone: 'yellow',
      icons: { sabor: JAR + '/icon-sabor-yellow.webp', pres: JAR + '/icon-pres-yellow.webp', rend: JAR + '/icon-rend-yellow.webp' }
    },
    {
      name: 'Sugar Free',
      brand: 'Torani',
      sub: 'SUGAR FREE',
      description: 'Formulación sin azúcar para cafés, coctelería y postres con el mismo perfil de sabor.',
      sabores: '17 opciones',
      presentacion: '750 ml',
      rendimiento: 'Aprox. 25 bebidas de 450 ml',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/jarabes-sugarfree.webp`,
      blob: JAR + '/blob-cyan.webp',
      tone: 'cyan',
      icons: { sabor: JAR + '/icon-sabor-cyan.webp', pres: JAR + '/icon-pres-cyan.webp', rend: JAR + '/icon-rend-cyan.webp' }
    },
    {
      name: 'Puremade',
      brand: 'Torani',
      sub: 'PUREMADE',
      description: 'Ingredientes naturales, sin conservadores ni colorantes artificiales.',
      sabores: '2 opciones',
      presentacion: '750 ml',
      rendimiento: 'Aprox. 25 bebidas de 450 ml',
      image: `${ASSETS_BASE_URL}/images/insumos/jarabes/bottle-puremade.webp`,
      blob: JAR + '/blob-lime.webp',
      tone: 'lime',
      icons: { sabor: JAR + '/icon-sabor-lime.webp', pres: JAR + '/icon-pres-lime.webp', rend: JAR + '/icon-rend-lime.webp' }
    }
  ];



  teLines = [
    {
      name: 'Euro Te',
      brand: 'Eurote',
      sub: '',
      description: 'Euro te ofrece tés con combinaciones de ingredientes que aportan variedad de perfiles y sabores.',
      sabores: '9 opciones',
      presentacion: '250 g y 1 kg',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/te/line-vector.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      apiMode: 'euro',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Stash Descafeinado',
      brand: 'Stash',
      sub: 'DESCAFEINADO',
      description: 'Stash ofrece una variedad de perfiles y sabores para quienes prefieren disfrutar de una bebida libre de cafeína.',
      sabores: 'Según catálogo',
      presentacion: '18 y 20 sobres',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/te/line-frame.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      apiMode: 'stash-decaf',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Stash',
      brand: 'Stash',
      sub: '',
      description: 'Tés Stash con sabor intenso para armar cartas calientes y frías con perfiles consistentes.',
      sabores: 'Según catálogo',
      presentacion: '18 y 20 sobres',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/te/hero-teapot.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      apiMode: 'stash',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    }
  ];

  teMenu = inspiraRecipes('te');


  tisanasLines = [
    {
      name: 'ChillOut Tisana',
      brand: 'ChillOut',
      sub: 'TISANA',
      description: 'Mezclas frutales y herbales vibrantes, creadas para inspirar momentos de bienestar, sabor y equilibrio.',
      sabores: 'Según catálogo',
      presentacion: 'Bolsa 250 g',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/tisanas/line-a.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      apiMode: 'tisana-chillout',
      page: '/insumos-para-cafeterias/tisanas/chillout',
      /** Foto propia de ITI-117 (la API no trae imagen): entra al carrusel de la línea. */
      extraImgs: [{ code: 'ITI-117', flavor: 'Menta tropical con semilla de capomo', img: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-tisana-menta-tropical-capomo-bolsa-250-g-iti-117-2026-11-27.webp` }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Euro Te Tisana',
      brand: 'Eurote',
      sub: 'TISANA',
      description: 'Euro te desarrolla tisanas combinando frutas, flores y hierbas seleccionadas, ofreciendo mezclas originales sin cafeína.',
      sabores: 'Según catálogo',
      presentacion: 'Bolsa 250 g',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/tisanas/line-b.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      apiMode: 'tisana-euro',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    }
  ];

  tisanasMenu = inspiraRecipes('tisanas');


  basesLines = [
    {
      name: 'ChillOut',
      brand: 'ChillOut',
      sub: '',
      description: 'Línea de polvos saborizados con gran variedad de opciones para crear tus propias recetas especiales.',
      sabores: '31 sabores',
      presentacion: '2 kg y 700 g',
      rendimiento: 'Según preparación',
      image: `/assets/images/marcas/logo-chillout-mix.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      apiMode: 'bases-mix',
      page: '/insumos-para-cafeterias/bases-en-polvo/chillout',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'ChillOut Just Fruit',
      brand: 'ChillOut',
      sub: 'JUST FRUIT',
      description: 'Polvos de fruta deshidratada para bebidas naturales, refrescantes y llenas de sabor frutal intenso.',
      sabores: '3 sabores',
      presentacion: '2 kg y 700 g',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/bases/logo-chillout-2.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      apiMode: 'bases-just-fruit',
      page: '/insumos-para-cafeterias/bases-en-polvo/chillout',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'ChillOut Active',
      brand: 'ChillOut',
      sub: 'ACTIVE',
      description: 'Bases en polvo con semilla de capomo, de OSH Mayan Superfood, en sabores chocolate y vainilla.',
      sabores: '2 sabores',
      presentacion: 'Bote 700 g',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-active-chocolate-capomo-bote-700-g-ibp-271-2026-11-27.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      apiMode: 'bases-chillout-active',
      page: '/insumos-para-cafeterias/bases-en-polvo/chillout',
      /** Códigos del portal de precios (26-nov-2026); la API no trae foto: se usan las fotos propias. */
      pdf: [
        { code: 'IBP-271', flavor: 'Chocolate', img: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-active-chocolate-capomo-bote-700-g-ibp-271-2026-11-27.webp` },
        { code: 'IBP-272', flavor: 'Vainilla', img: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-active-vainilla-capomo-bote-700-g-ibp-272-2026-11-27.webp` }
      ],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    },
    {
      name: 'David Rio Chai',
      brand: 'David Rio',
      sub: 'CHAI',
      description: 'Mezclas premium de chai, té e infusiones con especias y sabores excepcionales reconocidos mundialmente.',
      sabores: '9 sabores',
      presentacion: 'Desde 398 g',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/bases/logo-2.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      apiMode: 'bases-david-rio',
      page: '/insumos-para-cafeterias/bases-en-polvo/david-rio',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    },
    {
      name: 'MoCafé',
      brand: 'MoCafé',
      sub: '',
      description: 'Bases en polvo para una amplia variedad de bebidas frías y calientes de café y especialidades.',
      sabores: '24 sabores',
      presentacion: '1.360 kg',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/bases/logo-3.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      apiMode: 'bases-mocafe',
      page: '/insumos-para-cafeterias/bases-en-polvo/mocafe',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    },
    {
      name: 'Cool Capps',
      brand: 'Cool Capps',
      sub: '',
      description: 'Bases para frappés, smoothies y bebidas frías cremosas con gran rendimiento en barra comercial.',
      sabores: '12 sabores',
      presentacion: '1.580 kg',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/bases/logo-4.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      apiMode: 'bases-cool-capps',
      page: '/insumos-para-cafeterias/bases-en-polvo/cool-capps',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Cappuccine',
      brand: 'Cappuccine',
      sub: '',
      description: 'Premezclas para bebidas de rápida preparación: lattes, cappuccinos, mocha y más opciones deliciosas.',
      sabores: '16 sabores',
      presentacion: '1.362 kg',
      rendimiento: '10.41 g por 100 ml (aprox. 131 porciones)',
      image: '/assets/images/insumos/cappuccine/cappuccine-frosted-latte-bolsa-1362g-2026-11-26-sin-fondo.webp',
      pinImage: true,
      // IBP-011 Cinnamon Bun: sin foto oficial ni tabla; oculto en la página y en esta tarjeta. La ficha /Producto/Detalle/ no se toca.
      hideSkus: ['IBP-011'],
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      page: '/insumos-para-cafeterias/bases-en-polvo/cappuccine',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Hollander',
      brand: 'Hollander',
      sub: 'CHOCOLATE',
      description: 'Chocolate en polvo elaborado con cacao de alta calidad para bebidas calientes y frías de autor.',
      sabores: '3 sabores',
      presentacion: '1.130 kg',
      rendimiento: 'Según preparación',
      image: `${ASSETS_BASE_URL}/images/insumos/bases/logo-6.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      apiMode: 'bases-hollander',
      page: '/insumos-para-cafeterias/bases-en-polvo/hollander',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    },
    {
      name: 'Don Gustavo',
      brand: 'Don Gustavo',
      sub: 'CHOCOLATE',
      description: 'Chocolate Don Gustavo en polvo, chocolate mexicano tradicional con canela.',
      sabores: '1 sabor',
      presentacion: '2.025 kg',
      rendimiento: '50 g por bebida de 480 ml, 40 bebidas por empaque',
      // Caja de 2.025 kg (foto de Héctor, recortada). Local hasta subirla a R2; pinImage evita que la foto de 200 px de la API la reemplace.
      image: '/assets/images/insumos/don-gustavo/chocolate-don-gustavo-caja-2025kg-2026-11-26.webp',
      pinImage: true,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      apiMode: 'bases-don-gustavo',
      page: '/insumos-para-cafeterias/bases-en-polvo/don-gustavo',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    }
  ];

  basesMenu = inspiraRecipes('bases');


  toppingsTipos = [
    {
      title: 'Tapioca',
      description: 'Perlas masticables de almidón de yuca con consistencia suave y elástica.',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/tipo-tapioca.webp`,
      tone: 'cyan'
    },
    {
      title: 'Perlas',
      description: 'Con relleno líquido, opciones en tendencia y especificaciones adaptadas a cada modelo de negocio.',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/tipo-perlas.webp`,
      tone: 'lime'
    },
    {
      title: 'Trozos de jalea',
      description: 'Trozos de jalea versátiles para aportar textura y dulzura natural a una gran variedad de bebidas y postres.',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/tipo-trozos-de-jalea.webp`,
      tone: 'yellow'
    },
    {
      title: 'Jelly',
      description: 'Gelatinas pequeñas con consistencia firme agregando sabor y textura.',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/tipo-jelly.webp`,
      tone: 'coral'
    }
  ];

  toppingsBloques = [
    {
      num: 1,
      label: 'Tapioca',
      tone: 'cyan',
      names: ['Tapioca', 'Tapioca instantánea', 'Jarabe Longan']
    },
    {
      num: 2,
      label: 'Perlas',
      tone: 'lime',
      names: ['Popping Boba', 'POP', 'Perlas explosivas', 'Crystal Boba']
    },
    {
      num: 3,
      label: 'Trozos de jalea',
      tone: 'yellow',
      names: ['Trozos de jalea']
    },
    {
      num: 4,
      label: 'Jelly',
      tone: 'coral',
      names: ['Jelly', 'Jalea en pieza', 'Gelatina de konjac en polvo']
    },
    {
      num: 5,
      label: 'ChillOut Toppings',
      tone: 'lime',
      names: ['Mini caramelos', 'Mini mochis', 'Crema vegetal', 'Crème brûlée']
    }
  ];

  linesForBlock(block: { names: string[] }) {
    return this.toppingsLines.filter((line) => block.names.includes(line.name) && !line.hidden);
  }

  toppingsLines = [
    {
      name: 'Tapioca',
      brand: 'Tapioca',
      sub: '',
      description: 'Tapioca en perlas para bubble tea. Cocidas adquieren una textura gelatinosa.',
      sabores: 'Según preparación',
      presentacion: '3 kg y 1 kg',
      rendimiento: 'Hasta 100 / 33 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout-1.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout-1.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      apiMode: 'toppings-tapioca',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-008' }, { code: 'ICT-055' }, { code: 'ICT-009' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    },
    {
      name: 'Tapioca instantánea',
      brand: 'Tapioca',
      sub: 'INSTANTÁNEA',
      description: 'Tapioca instantánea en porciones individuales. Lista tras un minuto de calentado.',
      sabores: 'Según preparación',
      presentacion: 'Caja 50 sobres de 50 g',
      rendimiento: '50 bebidas (1 sobre por bebida)',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout-2.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout-2.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      apiMode: 'toppings-tapioca-instantanea',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-056' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    },
    {
      name: 'Popping Boba',
      brand: 'Popping Boba',
      sub: '',
      description: 'Perlas con cubierta gelatinosa y relleno líquido de diferentes sabores.',
      sabores: '16',
      presentacion: '3.4 kg',
      rendimiento: 'Hasta 113 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/line-1.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/line-1.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      apiMode: 'toppings-popping-boba',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-028', flavor: 'Fresa' }, { code: 'ICT-029', flavor: 'Granada' }, { code: 'ICT-030', flavor: 'Kiwi' }, { code: 'ICT-031', flavor: 'Mango' }, { code: 'ICT-032', flavor: 'Lichi' }, { code: 'ICT-033', flavor: 'Manzana verde' }, { code: 'ICT-034', flavor: 'Maracuyá' }, { code: 'ICT-035', flavor: 'Piña', img: `${ASSETS_BASE_URL}/images/insumos/toppings/ICT-035-transparente.webp` }, { code: 'ICT-036', flavor: 'Naranja', img: `${ASSETS_BASE_URL}/images/insumos/toppings/ICT-036-transparente.webp` }, { code: 'ICT-037', flavor: 'Yogur' }, { code: 'ICT-038', flavor: 'Mora azul' }, { code: 'ICT-039', flavor: 'Durazno' }, { code: 'ICT-040', flavor: 'Cereza' }, { code: 'ICT-059', flavor: 'Chicle' }, { code: 'ICT-060', flavor: 'Taro' }, { code: 'ICT-061', flavor: 'Pitahaya' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'POP',
      brand: 'POP',
      sub: '',
      description: 'Perlas con o sin relleno que aportan sabor y textura en cada preparación.',
      sabores: '14 opciones y 4 rellenas',
      presentacion: '1.25 kg y rellenas 850 g',
      rendimiento: 'Hasta 43 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/line-2.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/line-2.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      apiMode: 'toppings-pop',
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Perlas explosivas',
      brand: 'Perlas explosivas',
      sub: '',
      description: 'Perlas rellenas de líquido sabor a frutas. Ideales para complementar bebidas frías.',
      sabores: '7',
      presentacion: '3.2 kg',
      rendimiento: 'Hasta 90 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/line-3.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/line-3.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      apiMode: 'toppings-perlas-explosivas',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-041', flavor: 'Mango' }, { code: 'ICT-047', flavor: 'Cereza' }, { code: 'ICT-043', flavor: 'Fresa' }, { code: 'ICT-044', flavor: 'Maracuyá' }, { code: 'ICT-046', flavor: 'Mora azul' }, { code: 'ICT-045', flavor: 'Lichi' }, { code: 'ICT-048', flavor: 'Manzana verde' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    },
    {
      name: 'Crystal Boba',
      brand: 'Crystal Boba',
      sub: '',
      description: 'Perlas de konjac semitransparentes y suaves para agregar textura y un toque visual único.',
      sabores: '7',
      presentacion: '2 kg',
      rendimiento: 'Hasta 66 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/line-4.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/line-4.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      apiMode: 'toppings-crystal-boba',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-079', flavor: 'Neutras' }, { code: 'ICT-080', flavor: 'Lichi' }, { code: 'ICT-081', flavor: 'Cereza' }, { code: 'ICT-082', flavor: 'Matcha' }, { code: 'ICT-083', flavor: 'Taro' }, { code: 'ICT-084', flavor: 'Mango' }, { code: 'ICT-085', flavor: 'Azúcar morena' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    },
    {
      name: 'Trozos de jalea',
      brand: 'Trozos de jalea',
      sub: '',
      description: 'Trozos de jalea versátiles para aportar textura y dulzura natural a bebidas y postres.',
      sabores: '6',
      presentacion: '4 kg',
      rendimiento: 'Hasta 133 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-teazone.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-teazone.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-021', flavor: 'Lichi' }, { code: 'ICT-022', flavor: 'Manzana verde' }, { code: 'ICT-024', flavor: 'Mango' }, { code: 'ICT-025', flavor: 'Fresa' }, { code: 'ICT-026', flavor: 'Mix yogo tropical' }, { code: 'ICT-027', flavor: 'Café' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Jelly',
      brand: 'Jelly',
      sub: '',
      descriptionLead: 'Pequeños trozos que están compuestos en un 70% de pulpa de coco.',
      description: 'Son ideales para añadir un toque extra de sabor y una agradable textura.',
      sabores: '11',
      presentacion: '3.85 kg',
      rendimiento: 'Hasta 85 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-086', flavor: 'Fresa (corazón)' }, { code: 'ICT-087', flavor: 'Mango (estrella)' }, { code: 'ICT-011', flavor: 'Lichi' }, { code: 'ICT-012', flavor: 'Coco' }, { code: 'ICT-013', flavor: 'Manzana verde' }, { code: 'ICT-014', flavor: 'Mango' }, { code: 'ICT-015', flavor: 'Fresa' }, { code: 'ICT-016', flavor: 'Piña' }, { code: 'ICT-017', flavor: 'Maracuyá' }, { code: 'ICT-018', flavor: 'Uva' }, { code: 'ICT-019', flavor: 'Cereza' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Jarabe Longan',
      brand: 'Jarabe',
      sub: 'LONGAN',
      description: 'Jarabe que mantiene, hidrata y endulza la tapioca; ayuda a conservar el color negro brillante de las perlas.',
      sabores: 'Longan',
      presentacion: '1 l',
      rendimiento: 'Hasta 13 porciones de 74 ml aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'IJA-154' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Jalea en pieza',
      brand: 'Jalea',
      sub: 'EN PIEZA',
      description: 'Jalea en una sola pieza de forma rectangular, con trocitos de fruta o flores de acuerdo con el sabor. Hecha con konjac; lista para usarse y cortarse en la forma y tamaño deseado.',
      sabores: '4',
      presentacion: '1 kg',
      rendimiento: 'Hasta 33 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      noStore: true,
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-067', flavor: 'Yogur' }, { code: 'ICT-068', flavor: 'Piña' }, { code: 'ICT-069', flavor: 'Osmanthus' }, { code: 'ICT-070', flavor: 'Manzana' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    },
    {
      name: 'Gelatina de konjac en polvo',
      brand: 'Gelatina de konjac',
      sub: 'EN POLVO',
      description: 'Polvo para preparar gelatina de konjac.',
      sabores: '1',
      presentacion: '1 kg',
      rendimiento: 'Rinde aprox. 17 l (60 g por 1 l)',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/chillout-jelly-gelatina-konjac-polvo-1-kg-ibp-226-thumb-2026-11-27.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/chillout-jelly-gelatina-konjac-polvo-1-kg-ibp-226-thumb-2026-11-27.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      /** Código según el catálogo PDF Bubble Tea 2026, p. 37. */
      pdf: [{ code: 'IBP-226' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Mini caramelos',
      brand: 'Mini caramelos',
      sub: '',
      description: 'Pequeños caramelos de sabor fresa y mora azul que dan un toque diferente y doble textura a las bebidas.',
      sabores: '2',
      presentacion: '800 g',
      rendimiento: 'Hasta 90 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      tone: 'coral',
      noStore: true,
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      hidden: HIDE_TOPPINGS_MINI_CARAMELOS,
      pdf: [{ code: 'ICT-089', flavor: 'Fresa' }, { code: 'ICT-090', flavor: 'Mora azul' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp` }
    },
    {
      name: 'Mini mochis',
      brand: 'Mini mochis',
      sub: '',
      description: 'Dulces tradicionales japoneses hechos de arroz, de textura suave. Complemento para bebidas, yogur y postres.',
      sabores: 'Según presentación',
      presentacion: '800 g',
      rendimiento: 'Hasta 15 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-cyan.webp`,
      tone: 'cyan',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-088' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-cyan.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-cyan.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-cyan.webp` }
    },
    {
      name: 'Crema vegetal',
      brand: 'Crema vegetal',
      sub: '',
      description: 'Crema para topping (espuma de queso o tapa de leche) para bubble tea: una espuma cremosa y sedosa de textura espesa, similar a una nube.',
      sabores: '2',
      presentacion: '800 g',
      rendimiento: 'Hasta 90 bebidas aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      tone: 'lime',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'ICT-071', flavor: 'Matcha' }, { code: 'ICT-072', flavor: 'Camote morado' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp` }
    },
    {
      name: 'Crème brûlée',
      brand: 'Crème brûlée',
      sub: '',
      description: 'Postre francés en polvo para topping o bebidas frías.',
      sabores: '1',
      presentacion: '2 kg y 800 g',
      rendimiento: 'Hasta 40 / 16 bebidas o 8 / 3 l de crema aprox.*',
      image: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      logo: `${ASSETS_BASE_URL}/images/insumos/toppings/logo-chillout.webp`,
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      tone: 'yellow',
      /** Códigos y sabores según el catálogo PDF Bubble Tea (ago 2024). */
      pdf: [{ code: 'IBP-206', flavor: 'Crème brûlée' }, { code: 'IBP-207', flavor: 'Crème brûlée' }],
      icons: { sabor: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`, pres: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`, rend: `${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp` }
    }
  ];

  toppingsMenu = inspiraRecipes('toppings');

  toppingsMaquinasRec = [
    {
      title: 'Licuadoras profesionales',
      desc: 'Potencia y rendimiento para frappés, smoothies y bebidas con toppings.',
      image: `${ASSETS_BASE_URL}/images/maquinas/hbb908r.webp`,
      link: '/maquinaria-y-equipo-para-cafeterias/licuadoras',
      fragment: 'licuadoras',
      tone: 'cyan'
    },
    {
      title: 'Máquinas de espresso',
      desc: 'Equipo confiable para tu barra: calidad, instalación y servicio Etrusca.',
      image: `${ASSETS_BASE_URL}/images/maquinas/viva.webp`,
      link: '/maquinaria-y-equipo-para-cafeterias/espresso',
      fragment: 'espresso',
      tone: 'coral'
    }
  ];





  salsasLines = [
    {
      name: 'Hollander',
      brand: 'Hollander',
      sub: '',
      description: 'Salsas de textura suave y sabor intenso para mezclar, complementar y decorar bebidas y postres.',
      sabores: 'Chocolate y caramelo',
      presentacion: '1.89 L y 443 ml',
      rendimiento: 'Según dosificación',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/salsas-hollander.webp`,
      blob: JAR + '/blob-coral.webp',
      tone: 'coral',
      icons: { sabor: JAR + '/icon-sabor-coral.webp', pres: JAR + '/icon-pres-coral.webp', rend: JAR + '/icon-rend-coral.webp' }
    },
    {
      name: 'ChillOut Chamoy',
      brand: 'chillout',
      sub: '',
      description: 'El chamoy de ChillOut tiene un sabor equilibrado entre lo ácido, dulce y salado. Ideal para dar ese toque de sabor en tus bebidas.',
      sabores: 'Único sabor',
      presentacion: '1 L',
      rendimiento: 'Aprox. 33 bebidas de 480 ml*',
      image: `${ASSETS_BASE_URL}/images/insumos/salsas-bottle-chamoy.webp`,
      blob: JAR + '/blob-yellow.webp',
      tone: 'yellow',
      icons: { sabor: JAR + '/icon-sabor-yellow.webp', pres: JAR + '/icon-pres-yellow.webp', rend: JAR + '/icon-rend-yellow.webp' }
    },
    {
      name: 'Sugar Free',
      brand: 'Torani',
      sub: 'SUGAR FREE',
      description: 'Salsas sin azúcar para aportar sabor, textura y decoración a bebidas y postres.',
      sabores: 'Caramelo, chocolate oscuro y chocolate blanco.',
      presentacion: '1.89 L',
      rendimiento: 'Aprox. 63 bebidas de 480 ml*',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/salsas-sugarfree.webp`,
      blob: JAR + '/blob-cyan.webp',
      tone: 'cyan',
      icons: { sabor: JAR + '/icon-sabor-cyan.webp', pres: JAR + '/icon-pres-cyan.webp', rend: JAR + '/icon-rend-cyan.webp' }
    },
    {
      name: 'Puremade',
      brand: 'Torani',
      sub: 'PUREMADE',
      description: 'Línea de salsas para complementar, mezclar y decorar bebidas y postres.',
      sabores: 'Caramelo, chocolate oscuro, chocolate blanco y chocolate y avellana**.',
      presentacion: '1.89 L y 488 ml',
      rendimiento: 'Hasta 63 bebidas aprox. en 1.89 L*',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/salsas-puremade.webp`,
      blob: JAR + '/blob-lime.webp',
      tone: 'lime',
      icons: { sabor: JAR + '/icon-sabor-lime.webp', pres: JAR + '/icon-pres-lime.webp', rend: JAR + '/icon-rend-lime.webp' }
    }
  ];



  puresLines = [
    {
      name: 'ChillOut Fruit Concentrate',
      brand: 'ChillOut Fruit Concentrate',
      tone: 'concentrate',
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-yellow.webp`,
      description: 'Concentrados líquidos para preparar bebidas con sabores intensos de forma rápida y práctica.',
      sabores: '6',
      presentacion: '5 kg',
      rendimiento: 'Hasta 167 bebidas',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/pures-concentrate.webp`,
      icons: {"sabor":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-yellow.webp`,"pres":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-yellow.webp`,"rend":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-yellow.webp`}
    },
    {
      name: 'ChillOut Jam',
      brand: 'ChillOut Jam',
      tone: 'jam',
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-lime.webp`,
      description: 'Preparados de fruta tipo mermelada. Incluye trozos de fruta que aportan más sabor.',
      sabores: '9',
      presentacion: '4.5 / 4.2 / 1.3 / 1.2 / 1.1 kg',
      rendimiento: '24–100',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/pures-jam.webp`,
      icons: {"sabor":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-lime.webp`,"pres":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-lime.webp`,"rend":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-lime.webp`}
    },
    {
      name: 'Torani Purée Blend',
      brand: 'Torani Purée Blend',
      tone: 'puree',
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      description: 'Fruta cocida y colada, con textura espesa y sabor intenso para bebidas y coctelería.',
      sabores: '5',
      presentacion: '1.89 L',
      rendimiento: 'Hasta 66',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/pures-blend.webp`,
      icons: {"sabor":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`,"pres":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`,"rend":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp`}
    },
    {
      name: 'Torani Smoothie Mix',
      brand: 'Torani Smoothie Mix',
      tone: 'smoothie',
      blob: `${ASSETS_BASE_URL}/images/insumos/jarabes/blob-coral.webp`,
      description: 'Preparados de fruta con consistencia homogénea, ideales para smoothies, frappés y bebidas frutales.',
      sabores: '6',
      presentacion: '1.89 L',
      rendimiento: 'Hasta 63',
      image: `${ASSETS_BASE_URL}/images/insumos/line-defaults/pures-smoothie.webp`,
      icons: {"sabor":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-sabor-coral.webp`,"pres":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-pres-coral.webp`,"rend":`${ASSETS_BASE_URL}/images/insumos/jarabes/icon-rend-coral.webp`}
    }
  ];

  /** "Disfruta en" → /recetas?tipo=<chip real de recetas-listado.config.ts>. */
  puresEnjoy = [
    { label: 'Frappés', image: `${ASSETS_BASE_URL}/images/insumos/pures-y-concentrados/Frame.webp`, tipo: 'frias', ariaLabel: 'Ver recetas de frappés en el recetario' },
    { label: 'Smoothies', image: `${ASSETS_BASE_URL}/images/insumos/pures-y-concentrados/Frame-1.webp`, tipo: 'frias', ariaLabel: 'Ver recetas de smoothies en el recetario' },
    { label: 'Sodas italianas', image: `${ASSETS_BASE_URL}/images/insumos/pures-y-concentrados/Frame-2.webp`, tipo: 'frias', ariaLabel: 'Ver recetas de sodas italianas en el recetario' },
    { label: 'Coctelería', image: `${ASSETS_BASE_URL}/images/insumos/pures-y-concentrados/Frame-3.webp`, tipo: 'cocteleria', ariaLabel: 'Ver recetas de coctelería en el recetario' },
    { label: 'Bebidas frías', image: `${ASSETS_BASE_URL}/images/insumos/pures-y-concentrados/Frame-4.webp`, tipo: 'frias', ariaLabel: 'Ver recetas de bebidas frías en el recetario' }
  ];

  puresMenu = inspiraRecipes('pures');

  jarabesMenu = inspiraRecipes('jarabes');

  salsasMenu = inspiraRecipes('salsas');


  private seo = inject(SeoService);

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.startSlideTimer();
    this.route.paramMap.subscribe((params) => {
      const found = findCategory(params.get('slug'));
      if (!found) {
        this.router.navigate(['/insumos-para-cafeterias']);
        return;
      }
      this.cat = found;
      this.crumbs = [
        { label: 'Inicio', path: '/' },
        { label: 'Insumos', path: '/insumos-para-cafeterias' },
        { label: found.label, path: '/insumos-para-cafeterias/' + found.slug }
      ];
      this.hydrateLines();
      if (found.slug === 'jarabes') {
        this.seo.set({
          title: JARABES_SEO_TITLE,
          description: JARABES_SEO_DESCRIPTION,
          keywords: found.label + ', insumos para cafeterías, Café Etrusca',
          image: found.heroImage,
          imageAlt: JARABES_SEO_IMAGE_ALT,
          jsonLd: () => [breadcrumbJsonLd(this.crumbs), jarabesCollectionJsonLd(), jarabesFaqJsonLd()]
        });
      } else {
        this.seo.set({
          title: found.label + ' para cafeterías | Café Etrusca',
          description: found.body && found.body.length <= 160 ? found.body : found.subtitle || found.body,
          keywords: found.label + ', insumos para cafeterías, Café Etrusca',
          image: found.heroImage,
          jsonLd: () => [breadcrumbJsonLd(this.crumbs)]
        });
      }
    });
  }



  ngOnDestroy() {
    if (this.slideTimer) {
      clearInterval(this.slideTimer);
      this.slideTimer = null;
    }
  }

  private startSlideTimer() {
    if (this.slideTimer || typeof window === 'undefined') return;
    this.slideTimer = setInterval(() => this.advanceSlides(), 4000);
  }

  private advanceSlides() {
    const lines = this.activeLines();
    if (!lines) return;
    for (const line of lines) {
      if ((this.presentations[line.name]?.length || 0) > 1) this.stepSlide(line, 1);
    }
  }

  lineQuery(name: string): string {
    if (this.cat?.layout === 'jarabes' && name === 'ChillOut') return 'CHILLOUT JARABE DE AGAVE';
    if (this.cat?.layout === 'jarabes' && name === 'Sugar Free') return 'TORANI JARABE SUGAR FREE SABOR';
    if (this.cat?.layout === 'jarabes' && name === 'Puremade') return 'TORANI JARABE PUREMADE';
    if (this.cat?.layout === 'pures' && name === 'ChillOut Fruit Concentrate') return 'CHILLOUT FRUIT CONCENTRADO';
    if (this.cat?.layout === 'pures' && name === 'ChillOut Jam') return 'CHILLOUT JAM SABOR';
    if (this.cat?.layout === 'pures' && name === 'Torani Purée Blend') return 'TORANI PUREE BLEND SABOR';
    if (this.cat?.layout === 'salsas' && name === 'Hollander') return 'HOLLANDER SALSA SABOR';
    if (this.cat?.layout === 'salsas' && name === 'Puremade') return 'TORANI SALSA PUREMADE';
    if (this.cat?.layout === 'salsas' && name === 'Sugar Free') return 'TORANI SALSA SUGAR FREE SABOR';
    if (this.cat?.layout === 'pures' && name === 'Torani Smoothie Mix') return 'TORANI REAL SMOOTHIE';
    if (this.cat?.layout === 'te' && (name === 'Euro Te' || name === 'Eurote')) return 'EUROTÉ TÉ';
    if (this.cat?.layout === 'te' && (name === 'Stash Descafeinado' || name === 'Stash')) return 'STASH TÉ';
    if (this.cat?.layout === 'tisanas' && name === 'ChillOut Tisana') return 'CHILLOUT TISANA';
    if (this.cat?.layout === 'tisanas' && name === 'Euro Te Tisana') return 'EUROTÉ TISANA';
    if (this.cat?.layout === 'bases' && name === 'ChillOut') return 'CHILLOUT MIX BASE EN POLVO';
    if (this.cat?.layout === 'bases' && name === 'ChillOut Just Fruit') return 'CHILLOUT JUST FRUIT';
    if (this.cat?.layout === 'bases' && name === 'ChillOut Active') return 'CAPOMO';
    if (this.cat?.layout === 'bases' && name === 'David Rio Chai') return 'DAVID RIO CHAI';
    if (this.cat?.layout === 'bases' && name === 'MoCafé') return 'MOCAFE BASE EN POLVO';
    if (this.cat?.layout === 'bases' && name === 'Don Gustavo') return 'DON GUSTAVO CHOCOLATE EN POLVO';
    if (this.cat?.layout === 'bases' && name === 'Hollander') return 'HOLLANDER CHOCOLATE';
    if (this.cat?.layout === 'toppings' && name === 'Tapioca') return 'TAPIOCA';
    if (this.cat?.layout === 'toppings' && name === 'Tapioca instantánea') return 'CHILLOUT PERLAS DE TAPIOCA INSTANTANEAS';
    if (this.cat?.layout === 'toppings' && name === 'Crystal Boba') return 'CRYSTAL BOBA';
    if (this.cat?.layout === 'toppings' && name === 'Perlas explosivas') return 'TEA ZONE PERLAS EXPLOSIVAS';
    if (this.cat?.layout === 'toppings' && name === 'POP') return 'CHILLOUT CAVIAR POPPING';
    if (this.cat?.layout === 'toppings' && name === 'Popping Boba') return 'CHILLOUT PEARL';
    if (this.cat?.layout === 'toppings' && name === 'Trozos de jalea') return 'TEA ZONE JELLY';
    if (this.cat?.layout === 'toppings' && name === 'Jelly') return 'CHILLOUT JELLY';
    if (this.cat?.layout === 'toppings' && name === 'Jarabe Longan') return 'LONGAN';
    if (this.cat?.layout === 'toppings' && name === 'Jalea en pieza') return 'CHILLOUT JELLY';
    if (this.cat?.layout === 'toppings' && name === 'Gelatina de konjac en polvo') return 'CHILLOUT POLVO PARA GELATINA';
    if (this.cat?.layout === 'toppings' && name === 'Mini caramelos') return 'CHILLOUT MINI CARAMELOS';
    if (this.cat?.layout === 'toppings' && name === 'Mini mochis') return 'MINI MOCHIS';
    if (this.cat?.layout === 'toppings' && name === 'Crema vegetal') return 'CHILLOUT CREMA PARA TOPPING';
    if (this.cat?.layout === 'toppings' && name === 'Crème brûlée') return 'CHILLOUT MIX BASE EN POLVO SABOR CREME BRULEE';
    const map: Record<string, string> = {
      'Clásico': 'TORANI JARABE CLASICO SABOR',
      'ChillOut Chamoy': 'chamoy'
    };
    return map[name] || name;
  }

  private activeLines() {
    const layout = this.cat?.layout;
    if (layout === 'salsas') return this.salsasLines;
    if (layout === 'pures') return this.puresLines;
    if (layout === 'jarabes') return this.jarabesLines;
    if (layout === 'te') return this.teLines;
    if (layout === 'tisanas') return this.tisanasLines;
    if (layout === 'bases') return this.basesLines;
    if (layout === 'toppings') return this.toppingsLines.filter((line) => !line.hidden);
    return null;
  }

  hydrateLines() {
    if (!this.isBrowser) return;
    this.clearLegacyProductCache();
    const lines = this.activeLines();
    if (!lines) return;
    for (const line of lines) {
      const logo = (line as { logo?: string; image?: string }).logo || line.image;
      if (logo && !(this.presentations[line.name]?.length)) {
        this.presentations = {
          ...this.presentations,
          [line.name]: [{ src: logo, alt: (line as { brand?: string }).brand || line.name }]
        };
        this.slideAt = { ...this.slideAt, [line.name]: 0 };
      }
      this.loadLine(line);
    }
  }

  private clearLegacyProductCache() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('etrusca.product.v1:') || k.startsWith('etrusca.product.v2:'))) keys.push(k);
      }
      for (const k of keys) localStorage.removeItem(k);
    } catch {}
  }

  private productCacheKey(q: string, exact: boolean) {
    return 'etrusca.product.v3:' + q + ':T1:' + (exact ? 'all' : '20');
  }

  private readProductCache(key: string): Array<Record<string, string>> | null {
    if (this.productMemory.has(key)) return this.productMemory.get(key)!;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { at: number; rows: Array<Record<string, string>> };
      if (!parsed?.at || !Array.isArray(parsed.rows)) return null;
      if (Date.now() - parsed.at > this.productCacheTtlMs) {
        localStorage.removeItem(key);
        return null;
      }
      this.productMemory.set(key, parsed.rows);
      return parsed.rows;
    } catch {
      return null;
    }
  }

  private writeProductCache(key: string, rows: Array<Record<string, string>>) {
    this.productMemory.set(key, rows);
    try {
      localStorage.setItem(key, JSON.stringify({ at: Date.now(), rows }));
    } catch {
      // quota / private mode
    }
  }

  private fetchProducts(q: string, exact: boolean) {
    const key = this.productCacheKey(q, exact);
    const cached = this.readProductCache(key);
    if (cached) return Promise.resolve(cached);
    const inflight = this.productInflight.get(key);
    if (inflight) return inflight;

    let params = new HttpParams().set('q', q).set('Type', '1');
    if (!exact) params = params.set('limit', '20');
    const req = new Promise<Array<Record<string, string>>>((resolve) => {
      this.http.get<Array<Record<string, string>>>(apiUrl('product'), { params }).subscribe({
        next: (rows) => {
          const list = Array.isArray(rows) ? rows : [];
          this.writeProductCache(key, list);
          this.productInflight.delete(key);
          resolve(list);
        },
        error: () => {
          this.productInflight.delete(key);
          resolve([]);
        }
      });
    });
    this.productInflight.set(key, req);
    return req;
  }

  private loadLine(line: { name: string; sabores: string; image?: string; apiMode?: string }) {
    const q = this.lineQuery(line.name);
    const mode = line.apiMode || '';
    let needle = '';
    if (mode === 'euro' || (this.cat?.layout === 'te' && (line.name === 'Euro Te' || line.name === 'Eurote'))) {
      needle = 'EUROTÉ TÉ';
    } else if (mode === 'stash-decaf' || mode === 'stash' || (this.cat?.layout === 'te' && (line.name === 'Stash Descafeinado' || line.name === 'Stash'))) {
      needle = 'STASH TÉ';
    } else if (mode === 'tisana-chillout' || (this.cat?.layout === 'tisanas' && line.name === 'ChillOut Tisana')) {
      needle = 'CHILLOUT TISANA';
    } else if (mode === 'tisana-euro' || (this.cat?.layout === 'tisanas' && line.name === 'Euro Te Tisana')) {
      needle = 'EUROTÉ TISANA';
    } else if (mode === 'bases-mix' || (this.cat?.layout === 'bases' && line.name === 'ChillOut')) {
      needle = 'CHILLOUT MIX BASE EN POLVO';
    } else if (mode === 'bases-just-fruit' || (this.cat?.layout === 'bases' && line.name === 'ChillOut Just Fruit')) {
      needle = 'CHILLOUT JUST FRUIT';
    } else if (mode === 'bases-david-rio' || (this.cat?.layout === 'bases' && line.name === 'David Rio Chai')) {
      needle = 'DAVID RIO CHAI';
    } else if (mode === 'bases-mocafe' || (this.cat?.layout === 'bases' && line.name === 'MoCafé')) {
      needle = 'MOCAFE BASE EN POLVO';
    } else if (mode === 'bases-don-gustavo' || (this.cat?.layout === 'bases' && line.name === 'Don Gustavo')) {
      needle = 'DON GUSTAVO CHOCOLATE EN POLVO';
    } else if (mode === 'bases-hollander' || (this.cat?.layout === 'bases' && line.name === 'Hollander')) {
      needle = 'HOLLANDER CHOCOLATE';
    } else if (mode === 'toppings-tapioca' || (this.cat?.layout === 'toppings' && line.name === 'Tapioca')) {
      needle = 'CHILLOUT TAPIOCA|PERLAS DE TAPIOCA|TEA ZONE PERLAS DE TAPIOCA';
    } else if (mode === 'toppings-tapioca-instantanea' || (this.cat?.layout === 'toppings' && line.name === 'Tapioca instantánea')) {
      needle = 'CHILLOUT PERLAS DE TAPIOCA INSTANTANEAS';
    } else if (mode === 'toppings-crystal-boba' || (this.cat?.layout === 'toppings' && line.name === 'Crystal Boba')) {
      needle = 'CRYSTAL BOBA ORIGINAL';
    } else if (mode === 'toppings-perlas-explosivas' || (this.cat?.layout === 'toppings' && line.name === 'Perlas explosivas')) {
      needle = 'TEA ZONE PERLAS EXPLOSIVAS';
    } else if (mode === 'toppings-pop' || (this.cat?.layout === 'toppings' && line.name === 'POP')) {
      needle = 'CHILLOUT CAVIAR POPPING';
    } else if (mode === 'toppings-popping-boba' || (this.cat?.layout === 'toppings' && line.name === 'Popping Boba')) {
      needle = 'POPPING BOBA';
    } else if (this.cat?.layout === 'jarabes' && line.name === 'ChillOut') {
      needle = 'CHILLOUT JARABE DE AGAVE';
    } else if (this.cat?.layout === 'jarabes' && line.name === 'Sugar Free') {
      needle = 'TORANI JARABE SUGAR FREE SABOR';
    } else if (mode === 'jarabe-puremade' || (this.cat?.layout === 'jarabes' && line.name === 'Puremade')) {
      needle = 'TORANI JARABE PUREMADE'; // jarabe-puremade
    } else if (this.cat?.layout === 'pures' && line.name === 'ChillOut Fruit Concentrate') {
      needle = 'CHILLOUT FRUIT CONCENTRADO';
    } else if (this.cat?.layout === 'pures' && line.name === 'ChillOut Jam') {
      needle = 'CHILLOUT JAM SABOR';
    } else if (this.cat?.layout === 'pures' && line.name === 'Torani Purée Blend') {
      needle = 'TORANI PUREE BLEND SABOR';
    } else if (this.cat?.layout === 'salsas' && line.name === 'Hollander') {
      needle = 'HOLLANDER SALSA SABOR';
    } else if (this.cat?.layout === 'salsas' && line.name === 'Puremade') {
      needle = 'TORANI SALSA PUREMADE';
    } else if (this.cat?.layout === 'salsas' && line.name === 'Sugar Free') {
      needle = 'TORANI SALSA SUGAR FREE SABOR';
    } else if (this.cat?.layout === 'pures' && line.name === 'Torani Smoothie Mix') {
      needle = 'TORANI REAL SMOOTHIE';
    } else if (line.name === 'Clásico') {
      needle = 'TORANI JARABE CLASICO SABOR';
    }
    // Líneas con códigos del PDF: pedir la lista completa (sin limit=20) para encontrarlos todos.
    const exact = needle.length > 0 || !!(line as { pdf?: unknown[] }).pdf?.length;
    this.fetchProducts(q, exact).then((rows) => this.applyProductRows(line, rows, needle, exact, mode));
  }

  private hasSalsaWord(nombre: string): boolean {
    const n = (nombre || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .trim();
    return n.includes('SALSA');
  }

  private hasTisanaWord(nombre: string): boolean {
    const n = (nombre || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .trim();
    return n.includes('TISANA');
  }

  private isDecafName(nombre: string): boolean {
    const n = (nombre || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .trim();
    return (
      n.includes('LIBRE DE CAFEÍNA') ||
      n.includes('LIBRE CAFEÍNA') ||
      n.includes('DECAF') ||
      n.includes('DESCAFEIN') ||
      n.includes('CAFFEINE FREE') ||
      n.includes('CAFEINE FREE')
    );
  }

  private applyProductRows(
    line: { name: string; sabores: string; image?: string; apiMode?: string; pdf?: { code: string; flavor?: string; img?: string }[]; noStore?: boolean },
    rows: Array<Record<string, string>>,
    needle: string,
    exact: boolean,
    mode: string = ''
  ) {
    const norm = (s: string) =>
      (s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/\s+/g, ' ')
        .trim();
    const needleN = norm(needle);
    const needleParts = needleN.split('|').map((p) => p.trim()).filter(Boolean);
    // Si la línea trae códigos del catálogo PDF, solo esos productos (quita ajenos de la API).
    const pdfCodes = line.pdf?.length ? new Set(line.pdf.map((p) => p.code)) : null;
    const pdfRows = pdfCodes ? (Array.isArray(rows) ? rows : []).filter((row) => pdfCodes.has(String(row['codigo'] || row['Codigo'] || '').trim().toUpperCase())) : null;
    const list = pdfRows ?? (Array.isArray(rows) ? rows : []).filter((row) => {
      if (!exact) return true;
      const name = norm(row['nombre'] || row['Title'] || '');
      if (!needleParts.length) return false;
      if (mode === 'toppings-popping-boba') {
        return name.includes('POPPING BOBA');
      }
      if (mode === 'toppings-tapioca') {
        if (name.includes('INSTANTANE')) return false;
        if (name.includes('JARABE')) return false;
        return (
          name.startsWith('CHILLOUT TAPIOCA') ||
          name.startsWith('PERLAS DE TAPIOCA') ||
          name.startsWith('TEA ZONE PERLAS DE TAPIOCA') ||
          (name.includes('PERLAS DE TAPIOCA') && !name.includes('INSTANTANE') && !name.includes('JARABE'))
        );
      }
      return needleParts.some((part) => name === part || name.startsWith(part + ' '));
    }).filter((row) => {
      const nombre = row['nombre'] || row['Title'] || '';
      if (mode === 'stash-decaf' || mode === 'stash') {
        if (this.hasTisanaWord(nombre)) return false;
        const decaf = this.isDecafName(nombre);
        return mode === 'stash-decaf' ? decaf : !decaf;
      }
      if (mode === 'jarabe-puremade' || needleN.includes('JARABE PUREMADE') || (this.cat?.layout === 'jarabes' && needleN.includes('JARABE'))) {
        if (this.hasSalsaWord(nombre)) return false;
      }
      if (mode === 'toppings-tapioca') {
        const n = norm(nombre);
        if (n.includes('INSTANTANE')) return false;
        if (n.includes('JARABE')) return false;
      }
      return true;
    });
    const host = 'https://cafeetrusca.com';
    const productKeys = new Set<string>();
    const slides: { src: string; alt: string; key: string }[] = [];
    const flv = new Set<string>();
    for (const row of list) {
      const alt = row['nombre'] || row['Title'] || row['title'] || line.name;
      const rawCode = String(row['codigo'] || row['Codigo'] || '').trim().toUpperCase();
      const hidden = new Set(((line as { hideSkus?: string[] }).hideSkus || []).map((s) => s.toUpperCase()));
      if (rawCode && hidden.has(rawCode)) continue;
      const key = String(row['codigo'] || row['Codigo'] || alt)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/\s+/g, ' ')
        .trim();
      if (!key || productKeys.has(key)) continue;
      productKeys.add(key);
      const flavor = this.flavorFromName(alt, needleParts[0] || '');
      if (flavor) flv.add((/ SABOR /i.test(alt) ? '~' : '') + flavor);

      const raw = row['image'] || row['image_thumbnail'] || row['Image'] || row['ImageThumbnail'] || '';
      const built = raw.startsWith('http') ? raw : raw ? host + (raw.startsWith('/') ? raw : '/' + raw) : '';
      const src = this.toWebp(built);
      if (!src) continue;
      slides.push({ src, alt, key });
    }
    // Fotos propias de códigos del PDF sin foto en la API (ej. ICT-035/036).
    for (const p of line.pdf || []) if (p.img && !slides.some((sl) => sl.key === p.code)) slides.push({ src: p.img, alt: line.name + ' ' + (p.flavor || ''), key: p.code });
    // Fotos propias de productos que la API trae sin imagen y no pertenecen a una línea con códigos del PDF (ej. ITI-117).
    for (const p of (line as { extraImgs?: { code: string; flavor?: string; img: string }[] }).extraImgs || []) if (!slides.some((sl) => sl.key === p.code)) slides.push({ src: p.img, alt: line.name + ' ' + (p.flavor || ''), key: p.code });
    // Disponibilidad: códigos del PDF que no están en la tienda → aviso de sucursal / Call Center.
    if (pdfCodes && pdfRows && Array.isArray(rows) && rows.length) {
      const inStore = new Set(pdfRows.map((r) => String(r['codigo'] || r['Codigo'] || '').trim().toUpperCase()));
      const pdfList = line.pdf || [];
      const missing = uniqueFlavors(pdfList.filter((p) => p.flavor && !inStore.has(p.code) && !pdfList.some((q) => q.flavor === p.flavor && inStore.has(q.code))).map((p) => p.flavor!));
      this.unavailableByLine = { ...this.unavailableByLine, [line.name]: missing };
      this.noStoreLine = { ...this.noStoreLine, [line.name]: inStore.size === 0 };
    }
    const logoSrc = ((line as { logo?: string }).logo || '').trim();
    const productSlides = exact ? slides : slides.slice(0, 12);
    const withLogo = logoSrc
      ? [{ src: this.toWebp(logoSrc), alt: line.name, key: 'logo-default' }, ...productSlides.filter((sl) => sl.src !== this.toWebp(logoSrc))]
      : productSlides;
    if (withLogo.length && !(line as { pinImage?: boolean }).pinImage) {
      this.presentations = {
        ...this.presentations,
        [line.name]: withLogo
      };
      this.slideAt = { ...this.slideAt, [line.name]: 0 };
      // keep line.image as logo fallback; do not overwrite with product shot
      if (!line.image && withLogo[0]?.src) line.image = withLogo[0].src;
    }
    // Solo filas con 'SABOR' si las hay (evita colar productos ajenos de busquedas no exactas).
    const sabRows = [...flv].filter((f) => f.startsWith('~'));
    if (sabRows.length) { flv.clear(); sabRows.forEach((f) => flv.add(f.slice(1))); } else if (!exact) flv.clear();
    // La tarjeta cuenta los mismos sabores únicos que muestra el modal (no presentaciones/SKUs).
    const pdfFlavors = (line.pdf || []).map((p) => p.flavor || '').filter(Boolean);
    const uniq = uniqueFlavors(pdfCodes ? pdfFlavors : [...flv]).sort((a, b) => a.localeCompare(b, 'es'));
    if (uniq.length) {
      this.flavorsByLine = { ...this.flavorsByLine, [line.name]: uniq };
      line.sabores = String(uniq.length);
    }
    this.cdr.markForCheck();
  }

  private toWebp(src: string) {
    if (!src) return '';
    return src.replace(/\.(png|jpe?g|gif)(?=([?#]|$))/i, '.webp');
  }
  private withCacheBust(src: string) {
    if (!src) return '';
    const seconds = Math.floor(Date.now() / 1000);
    const sep = src.includes('?') ? '&' : '?';
    return src + sep + 'v=1.' + seconds;
  }

  // ── Modal de sabores (cards LÍNEAS) ──
  flavorsByLine: Record<string, string[]> = {};
  /** Sabores del PDF que no están en la tienda en línea (se muestran con aviso de sucursal / Call Center). */
  unavailableByLine: Record<string, string[]> = {};
  noStoreLine: Record<string, boolean> = {};
  isNoStore(line: { name: string; noStore?: boolean }) { return this.noStoreLine[line.name] ?? !!line.noStore; }
  flavorLine: { name: string; brand?: string; sub?: string; tone?: string } | null = null;
  openFlavors(line: { name: string; brand?: string; sub?: string; tone?: string }) { this.flavorLine = line; this.cdr.markForCheck(); }
  closeFlavors() { this.flavorLine = null; this.cdr.markForCheck(); }
  flavorTitle(l: { name: string; brand?: string; sub?: string }) {
    const t = [l.brand, l.sub].filter(Boolean).join(' ').trim() || l.name;
    return t.charAt(0) + t.slice(1).toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());
  }
  /** "TORANI JARABE CLASICO SABOR CARAMEL BOTELLA PET 750ml" → "Caramel". */
  private flavorFromName(nombre: string, prefix: string): string {
    return sharedFlavorFromName(nombre, prefix);
  }

  slideSrc(line: { name: string; image?: string }) {
    const slides = this.presentations[line.name];
    const src = slides?.length
      ? slides[this.slideAt[line.name] || 0].src
      : line.image || '';
    return this.withCacheBust(this.toWebp(src));
  }

  slideAlt(line: { name: string }) {
    const slides = this.presentations[line.name];
    if (slides?.length) return slides[this.slideAt[line.name] || 0].alt;
    return line.name;
  }

  slideCount(line: { name: string }) {
    return this.presentations[line.name]?.length || 0;
  }

  stepSlide(line: { name: string }, dir: number) {
    const slides = this.presentations[line.name];
    if (!slides?.length) return;
    const cur = this.slideAt[line.name] || 0;
    this.slideAt[line.name] = (cur + dir + slides.length) % slides.length;
    this.cdr.markForCheck();
  }

  compareTone(linea: string) {
    const map: Record<string, string> = {
      ChillOut: 'coral',
      'Sugar Free': 'cyan',
      Puremade: 'lime',
      'Clásico': 'yellow',
      Clasico: 'yellow',
      'Euro Te': 'yellow',
      Eurote: 'yellow',
      'Stash Descafeinado': 'coral',
      Stash: 'cyan',
      'ChillOut Tisana': 'coral',
      'Euro Te Tisana': 'yellow',
      'David Rio Chai': 'cyan',
      'MoCafé': 'lime',
      'Cool Capps': 'coral',
      Cappuccine: 'yellow',
      Hollander: 'cyan',
      'Don Gustavo': 'lime',
      'ChillOut Just Fruit': 'yellow',
      'ChillOut Active': 'lime',
      'Popping Boba': 'coral',
      POP: 'yellow',
      'Perlas explosivas': 'cyan',
      'Crystal Boba': 'lime',
      Jelly: 'coral',
      'Trozos de jalea': 'yellow',
      Tapioca: 'cyan',
      'Tapioca instantánea': 'lime',
      'Jarabe Longan': 'yellow',
      'Jalea en pieza': 'yellow',
      'Gelatina de konjac en polvo': 'coral',
      'Mini caramelos': 'coral',
      'Mini mochis': 'cyan',
      'Crema vegetal': 'lime',
      'Crème brûlée': 'yellow'
    };
    return map[linea] || 'yellow';
  }

  asCompare(extra: Record<string, unknown> | undefined) {
    return (extra?.['compare'] as Array<Record<string, string>>) ?? [];
  }

  asSeasonal(extra: Record<string, unknown> | undefined) {
    return extra?.['seasonal'] as
      | { title: string; text: string; tag: string; image: string }
      | undefined;
  }

  asSteps(extra: Record<string, unknown> | undefined) {
    return (extra?.['steps'] as Array<{ n: string; title: string; text: string; image: string }>) ?? [];
  }

  asJam(extra: Record<string, unknown> | undefined) {
    return (extra?.['jamTable'] as Array<Record<string, string>>) ?? [];
  }

  asEnjoy(extra: Record<string, unknown> | undefined) {
    return (extra?.['enjoy'] as string[]) ?? [];
  }
}
