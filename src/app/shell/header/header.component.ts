import { Component, HostListener, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter, Subscription } from 'rxjs';
import { coursesByKind, Course } from '../../domains/education/presentation/education.data';
import { coursePublicPath } from '../../domains/education/presentation/course-public-paths';
import { ASSETS_BASE_URL } from '../../shared/kernel/config/assets-url';

export interface MegaCat {
  id: string;
  label: string;
  tone: 'lime' | 'yellow' | 'cyan' | 'pink';
  link: string;
  icon?: string;
}

export interface MegaLink {
  title: string;
  desc: string;
  link: string;
  icon: string;  tone?: 'yellow' | 'lime' | 'cyan' | 'pink' | 'orange' | 'coral';
}

export interface MegaFeatured {
  image: string;
  alt: string;
  title: string;
  brand: string;
  brandLink: string;
  brandAria: string;
  desc: string;
  link: string;
  fragment?: string;
  tone: 'lime' | 'orange';
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnDestroy {
  /** Base de imágenes/videos (CDN R2 o /assets local). Ver assets-url.ts */
  protected readonly assetsBase = ASSETS_BASE_URL;
  isScrolled = false;
  isHome = true;
  productPanel = 'insumos';
  /** Subcategoría de insumos resaltada en el mega menú (hover); null = según la URL. */
  insumoHighlight: 'polvos' | 'tisanas' | 'other' | null = null;
  eduPanel = 'cursos';
  /** true when URL is /educacion/:kind (or deeper). Hub uses the recommend layout. */
  isEduSection = false;
  /**
   * Desktop: true cuando el cursor o el foco pasa por Cursos/Talleres/Experiencias/Sesiones.
   * Fuera de /educacion/:kind permite mostrar el panel de esa categoría (como en Productos)
   * en lugar de "Te recomendamos"; se reinicia al salir del mega menú de Educación.
   */
  eduPreview = false;

  /** Panel de categoría visible: siempre en /educacion/:kind; en el resto, al pasar por el submenú. */
  get showEduPanels(): boolean {
    return this.isEduSection || this.eduPreview;
  }

  /** Desktop: al pasar el cursor o el foco por una categoría de Educación se abre su panel. */
  onEduCatEnter(id: string) {
    if (typeof window !== 'undefined' && window.innerWidth < 992) return;
    this.eduPanel = id;
    this.eduPreview = true;
  }

  /** Al salir con el cursor del mega menú de Educación se vuelve al estado según la URL. */
  onEduMenuLeave() {
    this.resetEduPreview();
  }

  /** Al salir el foco (Tab) del mega menú de Educación se vuelve al estado según la URL. */
  onEduMenuFocusOut(ev: FocusEvent) {
    const host = ev.currentTarget as HTMLElement | null;
    const next = ev.relatedTarget as Node | null;
    if (host && next && host.contains(next)) return;
    this.resetEduPreview();
  }

  private resetEduPreview() {
    if (!this.eduPreview) return;
    this.eduPreview = false;
    this.syncEduFromUrl(this.router.url);
  }
  private sub: Subscription;

  
  private syncEduFromUrl(url: string) {
    const path = (url || '').split('?')[0].split('#')[0];
    this.isEduSection = path.startsWith('/educacion/');
    if (path.startsWith('/educacion/cursos')) this.eduPanel = 'cursos';
    else if (path.startsWith('/educacion/talleres')) this.eduPanel = 'talleres';
    else if (path.startsWith('/educacion/experiencias')) this.eduPanel = 'experiencias';
    else if (path.startsWith('/educacion/sesiones')) this.eduPanel = 'sesiones';
  }

  private syncProductPanelFromUrl(url: string) {
    const path = (url || '').split('?')[0].split('#')[0];
    if (path.startsWith('/productos/cafe')) this.productPanel = 'cafe';
    else if (path.startsWith('/insumos-para-cafeterias') || path.startsWith('/productos/insumos')) this.productPanel = 'insumos';
    else if (path.startsWith('/accesorios-para-poner-una-cafeteria')) this.productPanel = 'accesorios';
    else if (path.startsWith('/maquinaria-y-equipo-para-cafeterias') || path.startsWith('/productos/maquinas')) this.productPanel = 'maquinas';
  }

  productCats: MegaCat[] = [
    { id: 'cafe', label: 'Café', tone: 'lime', link: '/productos/cafe', icon: `${ASSETS_BASE_URL}/images/productos/nav/cafe.webp` },
    { id: 'insumos', label: 'Insumos', tone: 'yellow', link: '/insumos-para-cafeterias', icon: `${ASSETS_BASE_URL}/images/productos/nav/insumos.webp` },
    { id: 'accesorios', label: 'Accesorios', tone: 'cyan', link: '/accesorios-para-poner-una-cafeteria', icon: `${ASSETS_BASE_URL}/images/productos/nav/accesorios.webp` },
    { id: 'maquinas', label: 'Máquinas', tone: 'pink', link: '/maquinaria-y-equipo-para-cafeterias', icon: `${ASSETS_BASE_URL}/images/productos/nav/maquinas.webp` }
  ];

    cafeLinks: MegaLink[] = [
    { icon: `${ASSETS_BASE_URL}/images/cafe/nav/premium.webp`, title: 'Café premium', desc: 'Línea confiable y balanceada', link: '/productos/cafe/premium', tone: 'yellow' },
    { icon: `${ASSETS_BASE_URL}/images/cafe/nav/especialidad.webp`, title: 'Café de especialidad', desc: 'Barista Champ, orígenes con historia', link: '/productos/cafe/especialidad', tone: 'orange' },
    { icon: `${ASSETS_BASE_URL}/images/cafe/nav/verde.webp`, title: 'Café en verde', desc: 'Materia prima con trazabilidad', link: '/productos/cafe/verde', tone: 'lime' }
  ];

    maquinaLinks: MegaLink[] = [
  { icon: `${ASSETS_BASE_URL}/images/maquinas/nav/espresso.webp`, title: 'Espresso', desc: 'Máquinas Reneka para barra profesional', link: '/maquinaria-y-equipo-para-cafeterias/espresso' },
  { icon: `${ASSETS_BASE_URL}/images/maquinas/nav/licuadoras.webp`, title: 'Licuadoras', desc: 'Hamilton Beach y La Fenice para barra profesional', link: '/maquinaria-y-equipo-para-cafeterias/licuadoras' },
  { icon: `${ASSETS_BASE_URL}/images/maquinas/nav/molinos.webp`, title: 'Molinos', desc: 'Ceado y Fiorenzato para espresso y filtro', link: '/maquinaria-y-equipo-para-cafeterias/molinos' },
  { icon: `${ASSETS_BASE_URL}/images/maquinas/nav/tostadores.webp`, title: 'Tostadores', desc: 'Tostadores Coffee Tech y Nucleus Link de laboratorio a tienda', link: '/maquinaria-y-equipo-para-cafeterias/tostadores' }
];

    insumoLinks: MegaLink[] = [
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/bases-en-polvo.webp`, title: 'Polvos', desc: 'Bases y sabores en polvo', link: '/insumos-para-cafeterias/bases-en-polvo', tone: 'lime' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/pures.webp`, title: 'Purés y concentrados', desc: 'Textura y sabor', link: '/insumos-para-cafeterias/pures', tone: 'cyan' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/jarabes.webp`, title: 'Jarabes', desc: 'Variedad de sabores', link: '/insumos-para-cafeterias/jarabes', tone: 'yellow' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/toppings.webp`, title: 'Bubble tea', desc: 'Insumos para bubble tea', link: '/insumos-para-cafeterias/toppings', tone: 'coral' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/salsas.webp`, title: 'Salsas', desc: 'Salsas para bebidas', link: '/insumos-para-cafeterias/salsas', tone: 'lime' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/tisanas.webp`, title: 'Tisanas', desc: 'Mezclas para infusiones.', link: '/insumos-para-cafeterias/tisanas', tone: 'orange' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/te.webp`, title: 'Tés', desc: 'Tés', link: '/insumos-para-cafeterias/te', tone: 'pink' },
    { icon: `${ASSETS_BASE_URL}/images/insumos/categorias/tisanas.webp`, title: 'Bienestar', desc: 'Opciones sin azúcar, light y naturales', link: '/insumos-para-cafeterias/bienestar', tone: 'orange' }
  ];

  accesorioLinks: MegaLink[] = [
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/barista-espresso.webp`, title: 'Barista y espresso', desc: 'Herramientas para un espresso perfecto', link: '/accesorios-para-poner-una-cafeteria/barista-espresso', tone: 'cyan' },
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/metodo-extraccion.webp`, title: 'Método de extracción', desc: 'Elementos para métodos manuales', link: '/accesorios-para-poner-una-cafeteria/metodo-extraccion', tone: 'lime' },
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/te-servicio.webp`, title: 'Té y servicio', desc: 'Accesorios para cada infusión', link: '/accesorios-para-poner-una-cafeteria/te-servicio', tone: 'yellow' },
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/bebidas-frias.webp`, title: 'Bebidas frías y complementos', desc: 'Soluciones para bebidas frías y creativas', link: '/accesorios-para-poner-una-cafeteria/bebidas-frias', tone: 'orange' },
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/catacion-medicion.webp`, title: 'Catación y medición', desc: 'Precisión para mejores resultados', link: '/accesorios-para-poner-una-cafeteria/catacion-medicion', tone: 'pink' },
    { icon: `${ASSETS_BASE_URL}/images/accesorios/nav/limpieza.webp`, title: 'Limpieza y mantenimiento', desc: 'Cuida tu equipo y alarga su vida útil', link: '/accesorios-para-poner-una-cafeteria/limpieza', tone: 'coral' }
  ];

  eduCats: MegaCat[] = [
    { id: 'cursos', label: 'Cursos', tone: 'lime', link: '/educacion/cursos', icon: '/assets/images/educacion/nav-linea/cat-cursos.webp' },
    { id: 'talleres', label: 'Talleres', tone: 'yellow', link: '/educacion/talleres', icon: '/assets/images/educacion/nav-linea/cat-talleres.webp' },
    { id: 'experiencias', label: 'Experiencias', tone: 'cyan', link: '/educacion/experiencias', icon: '/assets/images/educacion/nav-linea/cat-experiencias.webp' },
    { id: 'sesiones', label: 'Sesiones', tone: 'pink', link: '/educacion/sesiones', icon: '/assets/images/educacion/nav-linea/cat-sesiones.webp' }
  ];

  cursoLinks: MegaLink[] = [
    { icon: '/assets/images/educacion/nav-linea/formacion-de-emprendedores.svg', title: 'Formación de emprendedores', desc: 'Bases para abrir y operar tu cafetería', link: '/emprendiendo-mi-negocio-de-barra-de-cafe-y-cafeteria', tone: 'lime' },
    { icon: '/assets/images/educacion/nav-linea/tostado-basico.svg', title: 'Tostado básico', desc: 'Etapas de tueste y curvas con criterio', link: '/taller-basico-de-tostado-de-cafe', tone: 'yellow' }
  ];

  tallerLinks: MegaLink[] = [
    { icon: '/assets/images/educacion/nav-linea/formacion-barista.svg', title: 'Formación para un barista', desc: 'Fundamentos de barra profesional', link: '/educacion/talleres/formacion-barista', tone: 'lime' },
    { icon: '/assets/images/educacion/nav-linea/arte-latte.svg', title: 'Arte latte', desc: 'Técnica y práctica de vertido', link: '/taller-de-arte-latte-nivel-basico', tone: 'yellow' },
    { icon: '/assets/images/educacion/nav-linea/metodos-de-extraccion.svg', title: 'Métodos de extracción', desc: 'Brewing con precisión', link: '/taller-de-brew-bar', tone: 'cyan' },
    { icon: '/assets/images/educacion/nav-linea/bebidas-frias.webp', title: 'Bebidas frías', desc: 'Menú frío con giro de temporada', link: '/educacion/talleres/bebidas-frias', tone: 'orange' },
    { icon: '/assets/images/educacion/nav-linea/bubble-tea-iced-coffee.svg', title: 'Bubble tea e iced coffee', desc: 'Clásicos y variaciones', link: '/taller-de-bubble-tea-&-iced-coffee', tone: 'coral' },
    { icon: '/assets/images/educacion/nav-linea/barista-especializado.svg', title: 'Barista especializado', desc: 'Nivel avanzado de barra', link: '/taller-para-baristas-especializados', tone: 'lime' },
    { icon: '/assets/images/educacion/nav-linea/arte-latte-especializado.svg', title: 'Arte latte especializado', desc: 'Diseños y consistencia', link: '/taller-de-arte-latte-especializados', tone: 'yellow' },
    { icon: '/assets/images/educacion/nav-linea/bubble-tea-especializado.svg', title: 'Bubble tea especializado', desc: 'Nivel avanzado de bubble tea', link: '/taller-de-bubble-tea-especializado', tone: 'coral' },
    { icon: '/assets/images/educacion/nav-linea/mixologia.svg', title: 'Mixología', desc: 'Creatividad en bebidas', link: '/taller-de-mixologia-con-cafe-sin-alcohol', tone: 'pink' }
  ];

  private readonly eduNavIconBySlug: Record<string, string> = {
    'arte-creatividad-mixologia': '/assets/images/educacion/nav-linea/arte-creatividad-mixologia-negro.webp',
    'coffee-lover-en-invierno': '/assets/images/educacion/nav-linea/coffee-lover-en-invierno-negro.webp',
    'inmersiona-te': '/assets/images/educacion/nav-linea/inmersiona-te-negro.webp',
    'pumpkin-vibes': '/assets/images/educacion/nav-linea/pumpkin-vibes-negro.webp',
    'elixir-del-terror': '/assets/images/educacion/nav-linea/elixir-del-terror-negro.webp',
    'un-otono-calido': '/assets/images/educacion/nav-linea/un-otono-calido-negro.webp',
    'sorbos-de-chillout-en-otono': '/assets/images/educacion/nav-linea/sorbos-de-chillout-en-otono-negro.webp',
    'cafe-de-temporada': '/assets/images/educacion/nav-linea/cafe-de-temporada-negro.webp',
    'tisanas-para-las-posadas': '/assets/images/educacion/nav-linea/tisanas-para-las-posadas-negro.webp',
    'nochebuena-calida': '/assets/images/educacion/nav-linea/nochebuena-calida-negro.webp',
    'un-invierno-chillout': '/assets/images/educacion/nav-linea/un-invierno-chillout-negro.webp',
    'entre-capas-y-texturas': '/assets/images/educacion/nav-linea/entre-capas-y-texturas-negro.webp',
    'atrevete-a-probar-lo-innovador-en-2027': '/assets/images/educacion/nav-linea/atrevete-a-probar-lo-innovador-en-2027-negro.webp',
    'bebidas-que-enamoran': '/assets/images/educacion/nav-linea/bebidas-que-enamoran-negro.webp',
    'matchamania-recargado': '/assets/images/educacion/nav-linea/matchamania-recargado-negro.webp',
    'tea-and-refreshers': '/assets/images/educacion/nav-linea/tea-and-refreshers-negro.webp',
    'el-lado-frio-del-cafe': '/assets/images/educacion/nav-linea/el-lado-frio-del-cafe-negro.webp',
    'tisanas-en-primavera': '/assets/images/educacion/nav-linea/tisanas-en-primavera-negro.webp',
    'primavera-refrescante': '/assets/images/educacion/nav-linea/primavera-refrescante-negro.webp',
  };

  private readonly eduLinkTones: Array<MegaLink['tone']> = ['cyan', 'pink', 'orange', 'lime', 'yellow', 'coral'];

  private courseToEduMegaLink(c: Course, fallbackIcon: string, index: number): MegaLink {
    const desc = (c.summary || c.kicker || '').trim();
    return {
      icon: this.eduNavIconBySlug[c.slug] || fallbackIcon,
      title: c.title,
      desc: desc.length > 72 ? desc.slice(0, 69) + '...' : desc,
      link: coursePublicPath(c),
      tone: this.eduLinkTones[index % this.eduLinkTones.length],
    };
  }

  /** Experiencias vigentes: fechas actuales o futuras (misma regla que las cards). */
  get experienciaLinks(): MegaLink[] {
    return coursesByKind('experiencias').map((c, i) =>
      this.courseToEduMegaLink(c, '/assets/images/educacion/nav-linea/cat-experiencias.webp', i)
    );
  }

  /** Sesiones vigentes: fechas actuales o futuras (misma regla que las cards). */
  get sesionLinks(): MegaLink[] {
    return coursesByKind('sesiones').map((c, i) =>
      this.courseToEduMegaLink(c, '/assets/images/educacion/nav-linea/cat-sesiones.webp', i)
    );
  }


  private readonly megaFeatDefault: MegaFeatured = {
    image: `${ASSETS_BASE_URL}/images/nav/torani-pumpkin.webp`,
    alt: 'Jarabe sabor calabaza Torani',
    title: 'Jarabe sabor calabaza',
    brand: 'Torani',
    brandLink: '/insumos-para-cafeterias/jarabes/torani',
    brandAria: 'Ver jarabes Torani',
    desc: 'Ideal para bebidas frías y calientes.',
    link: '/insumos-para-cafeterias/jarabes',
    tone: 'lime'
  };

  private readonly megaFeatPolvos: MegaFeatured = {
    image: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-active-chocolate-capomo-bote-700-g-ibp-271-2026-11-27.webp`,
    alt: 'ChillOut Active base en polvo sabor chocolate con semilla de capomo, bote 700 g',
    title: 'Base en polvo sabor chocolate',
    brand: 'OSH ChillOut',
    brandLink: '/insumos-para-cafeterias/bases-en-polvo/chillout',
    brandAria: 'Ver bases en polvo ChillOut',
    desc: 'Con semilla de capomo, bote 700 g.',
    link: '/insumos-para-cafeterias/bases-en-polvo/chillout',
    fragment: 'active',
    tone: 'lime'
  };

  private readonly megaFeatTisanas: MegaFeatured = {
    image: `${ASSETS_BASE_URL}/images/insumos/chillout/chillout-tisana-menta-tropical-capomo-bolsa-250-g-iti-117-2026-11-27.webp`,
    alt: 'ChillOut tisana sabor menta tropical con semilla de capomo, bolsa 250 g',
    title: 'Tisana sabor menta tropical',
    brand: 'OSH ChillOut',
    brandLink: '/insumos-para-cafeterias/tisanas/chillout',
    brandAria: 'Ver tisanas ChillOut',
    desc: 'Con semilla de capomo, bolsa 250 g.',
    link: '/insumos-para-cafeterias/tisanas/chillout',
    tone: 'orange'
  };

  onInsumoEnter(item: MegaLink) {
    const t = (item.title || '').trim().toLowerCase();
    if (t === 'polvos') this.insumoHighlight = 'polvos';
    else if (t === 'tisanas') this.insumoHighlight = 'tisanas';
    else this.insumoHighlight = 'other';
  }

  private insumoKeyFromUrl(): 'polvos' | 'tisanas' | null {
    const path = (this.router.url || '').split('?')[0].split('#')[0];
    if (path.startsWith('/insumos-para-cafeterias/bases-en-polvo')) return 'polvos';
    if (path.startsWith('/insumos-para-cafeterias/tisanas')) return 'tisanas';
    return null;
  }

  get featuredProduct(): MegaFeatured {
    if (this.productPanel !== 'insumos') return this.megaFeatDefault;
    const key = this.insumoHighlight ?? this.insumoKeyFromUrl();
    if (key === 'polvos') return this.megaFeatPolvos;
    if (key === 'tisanas') return this.megaFeatTisanas;
    return this.megaFeatDefault;
  }

  get activeProductCat() {
    return this.productCats.find((c) => c.id === this.productPanel) ?? this.productCats[1];
  }

  get activeEduCat() {
    return this.eduCats.find((c) => c.id === this.eduPanel) ?? this.eduCats[0];
  }

  get eduLinks(): MegaLink[] {
    switch (this.eduPanel) {
      case 'cursos': return this.cursoLinks;
      case 'talleres': return this.tallerLinks;
      case 'experiencias': return this.experienciaLinks;
      case 'sesiones': return this.sesionLinks;
      default: return this.cursoLinks;
    }
  }

  get eduCtaLabel(): string {
    switch (this.eduPanel) {
      case 'cursos': return 'Ver todos los cursos';
      case 'talleres': return 'Ver todos los talleres';
      case 'experiencias': return 'Ver todas las experiencias';
      case 'sesiones': return 'Ver todas las sesiones';
      default: return 'Ver formación';
    }
  }

  constructor(private router: Router) {
    this.syncProductPanelFromUrl(this.router.url);
    this.syncEduFromUrl(this.router.url);
    this.isHome = this.isHomeUrl(this.router.url);
    this.sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
      this.syncProductPanelFromUrl(this.router.url);
        this.eduPreview = false;
        this.syncEduFromUrl(this.router.url);
        this.isHome = this.isHomeUrl(e.urlAfterRedirects);
        this.insumoHighlight = null;
      });
  }

  private isHomeUrl(url: string): boolean {
    const path = url.split('?')[0];
    return path === '/' || path === '';
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = typeof window !== 'undefined' && window.scrollY > 50;
  }

  /** Cierra el collapse de Bootstrap solo en viewport móvil (< lg). */
  closeMobileMenu() {
    if (typeof window === 'undefined' || window.innerWidth >= 992) return;
    const nav = document.getElementById('navbarNav');
    if (!nav || !nav.classList.contains('show')) return;

    const BS = (window as any).bootstrap;
    if (BS?.Collapse) {
      const instance = BS.Collapse.getInstance(nav) || new BS.Collapse(nav, { toggle: false });
      instance.hide();
      return;
    }

    nav.classList.remove('show');
    const toggler = document.querySelector('.navbar-toggler') as HTMLElement | null;
    toggler?.setAttribute('aria-expanded', 'false');
    toggler?.classList.add('collapsed');
  }

  /** En desktop navega al hub; en móvil solo abre/cierra el submenú. */
  onMegaRootClick(ev: MouseEvent) {
    if (typeof window !== 'undefined' && window.innerWidth < 992) {
      ev.preventDefault();
    }
  }

  onMobileNavClick(ev: Event) {
    if (typeof window === 'undefined' || window.innerWidth >= 992) return;
    const a = (ev.target as HTMLElement | null)?.closest?.('a');
    if (!a) return;
    if (a.classList.contains('dropdown-toggle') && !a.hasAttribute('data-nav-root')) return;
    this.closeMobileMenu();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}