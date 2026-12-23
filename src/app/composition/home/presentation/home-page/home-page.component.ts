import { ASSETS_BASE_URL, absoluteAssetUrl } from '../../../../shared/kernel/config/assets-url';
import { apiUrl } from '../../../../shared/kernel/config/api-url';
﻿import { DISTRIBUTORS, isHiddenFromDirectory } from '../../../../domains/corporate/presentation/pages/contact-page/contacto.data';
import { Component, ElementRef, QueryList, ViewChildren, OnDestroy, OnInit, inject, afterNextRender, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { swalToast } from '../../../../shared/kernel/utils/swal-toast';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompromisoComponent } from '../../../../shared/ui/compromiso/compromiso.component';
import { SeoService } from '../../../../shared/kernel/services/seo.service';
import { ScrollWaveComponent } from '../../../../shared/ui/scroll-wave/scroll-wave.component';
import { HomeHelpFormComponent } from '../home-help-form/home-help-form.component';
import { SedeMapComponent } from '../../../../shared/ui/sede-map/sede-map.component';
import { RouterLink } from '@angular/router';
import { Recipe, publishedRecipes } from '../../../../domains/catalog/presentation/pages/recipes-page/recetas.data';
@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [FormsModule, CommonModule, CompromisoComponent, ScrollWaveComponent, RouterLink, SedeMapComponent, HomeHelpFormComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss'
})
export class HomePageComponent implements OnInit, OnDestroy {
  /** Base de imágenes/videos (CDN R2 o /assets local). Ver assets-url.ts */
  protected readonly assetsBase = ASSETS_BASE_URL;
  /**
   * Imagen de las tarjetas de Últimos videos. Las nuevas (2026-12-17) guardan la ruta local
   * completa (/assets/images/...) porque aún no se suben a R2; las anteriores siguen en el CDN.
   */
  protected socialImage(image: string): string {
    return image.startsWith('/') ? image : `${this.assetsBase}/images/${image}`;
  }
  /** Hero: false = solo el slide "CAFE ETRUSCA" (sin dots/flechas/autoplay). true = reactiva los 7 slides. */
  protected readonly heroShowAllSlides = true; // LOCAL TEST slider 1x1 2026-11-09
  /** Desarrollo 2026-11-10: oculta del carrusel hero los slides de kits (La Fenice, Barista básico, Bubble Tea, Toddy 1 y 2) y, a petición de Héctor (t690u), también Hario. Poner true para reactivarlos. */
  protected readonly heroShowKitSlides = false;
  /** Índices de indicadores solo para slides visibles. Con kits y Hario ocultos: Feliz Navidad (1.º, 2026-12-23, vigente hasta el 25 dic 2026), Cursos 10% (1.º desde 2026-12-09, 10 s), Anticipa tus compras (2.º, 2026-12-22), Sabores de navidad David Rio (3.º, 2026-12-15), Lucky, Calculadora de precios, Promociones, Aromas de invierno, CAFÉ ETRUSCA (8). Si heroShowKitSlides=true, son 14. */
  protected get heroIndicatorIndexes(): number[] {
    const total = this.heroShowKitSlides ? 14 : 8;
    // Al vencer Cursos 10% y Promociones nov-dic (31 dic 2026) quedan 2 slides menos;
    // al vencer Anticipa tus compras (5 ene 2027) queda 1 slide menos.
    // Feliz Navidad (2026-12-23) suma 1 slide mientras esté vigente (hasta el 25 dic 2026).
    const expired =
      (this.heroSeasonalBannersVisible() ? 0 : 2) +
      (this.heroEcommerceNoticeVisible() ? 0 : 1);
    const christmas = this.heroChristmasBannerVisible() ? 1 : 0;
    return Array.from({ length: total - expired + christmas }, (_, i) => i);
  }

  /**
   * Vigencia de los banners de temporada del hero: Cursos 10% de descuento y Promociones Noviembre-Diciembre.
   * Héctor (2026-12-18): ambos se ocultan a partir del 31 de diciembre de 2026. Inclusive hasta el
   * 30 de diciembre de 2026, día calendario en America/Mexico_City (misma convención que promo-aviso.service.ts).
   */
  protected static readonly heroSeasonalBannersLastDay = '2026-12-30';

  /**
   * true si los banners de temporada siguen vigentes (hora CDMX).
   * El home se prerenderiza como HTML estático en el build, así que arranca en true (igual que el HTML
   * prerenderizado, sin desajuste de hidratación) y el navegador lo evalúa en afterNextRender.
   */
  protected readonly heroSeasonalBannersVisible = signal(true);

  /** Día calendario YYYY-MM-DD en America/Mexico_City. */
  static mexicoCityDay(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);
  }

  /** false a partir del 31 de diciembre de 2026 00:00 hora CDMX. */
  static areSeasonalBannersVisible(now: Date = new Date()): boolean {
    return HomePageComponent.mexicoCityDay(now) <= HomePageComponent.heroSeasonalBannersLastDay;
  }

  /**
   * Vigencia del banner Anticipa tus compras (aviso cierre temporal e-commerce 31 dic al 4 ene).
   * Héctor (2026-12-22): se oculta automáticamente a partir del 5 de enero de 2027 (hora CDMX).
   */
  protected static readonly heroEcommerceNoticeLastDay = '2027-01-04';

  protected readonly heroEcommerceNoticeVisible = signal(true);

  /**
   * Vigencia del banner Feliz Navidad (1.er slide del hero).
   * Héctor (2026-12-23): visible hasta el 25 de diciembre de 2026 inclusive; se oculta
   * automáticamente a partir del 26 de diciembre de 2026 00:00 (hora CDMX).
   */
  protected static readonly heroChristmasBannerLastDay = '2026-12-25';

  /** Arranca en true como el HTML prerenderizado; el navegador lo evalúa en afterNextRender. */
  protected readonly heroChristmasBannerVisible = signal(true);

  /** false a partir del 26 de diciembre de 2026 00:00 hora CDMX. */
  static isChristmasBannerVisible(now: Date = new Date()): boolean {
    return HomePageComponent.mexicoCityDay(now) <= HomePageComponent.heroChristmasBannerLastDay;
  }

  /** false a partir del 5 de enero de 2027 00:00 hora CDMX. */
  static isEcommerceNoticeVisible(now: Date = new Date()): boolean {
    return HomePageComponent.mexicoCityDay(now) <= HomePageComponent.heroEcommerceNoticeLastDay;
  }

  /**
   * Tras ocultar los banners vencidos: deja activo el primer slide visible y reinicia los indicadores
   * (índice 0 activo) y la posición de Bootstrap Carousel, para que flechas, dots y autoplay
   * sigan el nuevo orden sin quedar en blanco.
   */
  private syncHeroCarouselAfterExpiry(): void {
    const carousel = document.getElementById('heroCarousel');
    if (!carousel) {
      return;
    }
    const items = Array.from(carousel.querySelectorAll<HTMLElement>('.carousel-inner > .carousel-item'));
    items.forEach((item, i) => item.classList.toggle('active', i === 0));
    carousel.querySelectorAll<HTMLElement>('.carousel-indicators [data-bs-slide-to]').forEach((dot, i) => {
      dot.classList.toggle('active', i === 0);
      if (i === 0) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
    type BsCarousel = { to(index: number): void };
    const bs = (window as unknown as { bootstrap?: { Carousel?: { getInstance(el: Element): BsCarousel | null } } }).bootstrap;
    const instance = bs?.Carousel?.getInstance(carousel) ?? null;
    if (instance && items.length > 1) {
      instance.to(0);
    }
  }

  /** Abre el chat de Lucky (widget en public/assets/js/lucky-widget.js). */
  protected openLuckyChat(): void {
    const lucky = (globalThis as { __luckyWidget?: { open?: () => void } }).__luckyWidget;
    if (typeof lucky?.open === "function") {
      lucky.open();
      return;
    }
    const toggle = document.getElementById("lucky-toggle");
    if (toggle && toggle.getAttribute("aria-expanded") !== "true") {
      toggle.click();
    }
  }
  private http = inject(HttpClient);

  homeRecipes: Recipe[] = /* Temporada actual: invierno (colección invierno-2024). Calabaza: ['pumpkin-cold-brew', 'dirty-pumpkin-chai', 'mokalabaza-latte', 'bubble-pumpkin'] */
    ['noche-de-invierno-latte', 'copito-de-chocolate-blanco', 'latte-de-noel', 'solsticio-de-lavanda-frio']
    .map((slug) => publishedRecipes().find((r) => r.slug === slug))
    .filter((r): r is Recipe => !!r);

  displayTitle(r: Recipe): string {
    return [r.title, r.titleAccent].filter(Boolean).join(' ');
  }

  btnClass(i: number): string {
    return ['btn-rosa', 'btn-rosa', 'btn-verde', 'btn-amarillo'][i % 4];
  }

  subtitleClass(i: number): string {
    return ['sub-rosa', 'sub-rosa', 'sub-verde', 'sub-amarillo'][i % 4];
  }

  private seo = inject(SeoService);

  // ==========================================
  // VARIABLES ESTADÍSTICAS Y AYUDA
  // ==========================================
  @ViewChildren('counter') counters!: QueryList<ElementRef>;
  private observer: IntersectionObserver | null = null;
  activeOption: 'suscribir' | 'duda' | null = null;
  ayudaLuckySrc = '';
  private readonly luckyNewsletter = `${ASSETS_BASE_URL}/images/lucky-newsletter.webp`;
  private readonly luckyPool = [
    `${ASSETS_BASE_URL}/images/lucky-idle.webp`,
    `${ASSETS_BASE_URL}/images/lucky-writing.webp`,
    `${ASSETS_BASE_URL}/images/mascota.webp`
  ];
  private luckyRotateTimer: ReturnType<typeof setInterval> | null = null;

  // Mapa: Google Maps embebido (sin API ni llave), ver SedeMapComponent. Sin Leaflet.

  branches = [
    {
      lat: 19.4923666, lng: -99.1578552, nombre: 'Café Etrusca CEDIS Vallejo', nota: 'sin venta al público',
      direccion: 'Pte. 134 413, Industrial Vallejo, Azcapotzalco, 02300 Ciudad de México, CDMX',
      email: "atencion@cafeetrusca.com", telefono: "55 41 66 8777",
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', ciudad: "Ciudad de México", estado: "CDMX"
    },
    {
      lat: 19.4257134, lng: -99.16132894907378, nombre: 'Sucursal Zona Rosa',
      direccion: 'Liverpool #91, Colonia Juárez, CDMX', horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-18:00 HRS',
      email: "zonarosa@cafeetrusca.com", telefono: "(55) 5533 9402 / 04 / 05 / 06", ciudad: "Ciudad de México", estado: "CDMX"
    },
    {
      lat: 19.399054, lng: -99.134663, nombre: 'Sucursal Viaducto',
      direccion: 'Miguel Ángel #2-A, Colonia Moderna, CDMX', horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS',
      email: "viaducto@cafeetrusca.com", telefono: "(55) 5579 9981 / 5579 9251", ciudad: "Ciudad de México", estado: "CDMX"
    },
    {
      lat: 19.25494, lng: -99.6149, nombre: 'Sucursal Toluca',
      direccion: 'Calle Pedro Ascencio #529 Edificio 2 Local 1, Barrio de Santa Cruz, Metepec, Estado de México',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', email: "toluca@cafeetrusca.com",
      telefono: "(722) 238 2566 / (01 722) 238 2567", ciudad: "Toluca", estado: "Toluca"
    },
    {
      lat: 32.506225, lng: -116.979203, nombre: 'Sucursal Tijuana',
      direccion: 'Plaza Ximena, Local 5, Boulevard Díaz Ordaz #13601, Col. López Lucio',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "(664) 681 6600 / 11 ",
      email: "tijuana@cafeetrusca.com", ciudad: "Tijuana", estado: "Baja California"
    },
    {
      lat: 20.588084, lng: -100.403696, nombre: 'Sucursal Querétaro',
      direccion: 'Tecnológico Sur #10, Colonia Niños Héroes', horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS',
      email: "queretaro@cafeetrusca.com", telefono: "(442) 234 5077 / 7152 / 3562 ", ciudad: "Querétaro", estado: "Querétaro"
    },
    {
      lat: 19.05133, lng: -98.226499, nombre: 'Sucursal Puebla',
      direccion: 'Boulevard Atlixco #1520, Col. La Paz, Local 1', horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS',
      email: "puebla@cafeetrusca.com", telefono: "(222) 230 5300 / 5896", ciudad: "Puebla", estado: "Puebla"
    },
    {
      lat: 25.661205, lng: -100.399708, nombre: 'Sucursal Monterrey',
      direccion: 'Centro comercial Los Mezquites, Av. Vasconcelos #501, Interior 1 Poniente, esquina con Zaragoza, Col. Centro, Nuevo León',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', email: "monterrey@cafeetrusca.com",
      telefono: "(81) 8338 1383 / 1857", ciudad: "Monterrey", estado: "Nuevo León"
    },
    {
      lat: 21.099884, lng: -101.67006, nombre: 'Sucursal León',
      direccion: 'Local E, Plaza San Rafael, Boulevard Juan José Torres Landa, Oriente #1005, Col. Puerta de San Rafael, Ciudad de León, Guanajuato',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "(477) 212 3798 / 3800 / 962 221",
      email: "leon@cafeetrusca.com", ciudad: "León", estado: "Guanajuato"
    },
    {
      lat: 20.66651, lng: -103.37203, nombre: 'Sucursal Guadalajara',
      direccion: 'Av Niños Héroes 2161, Americana, Moderna, 44190 Guadalajara, Jal.',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', email: "guadalajara@cafeetrusca.com",
      telefono: "(33) 3827 5286 / 3827 5287", ciudad: "Guadalajara", estado: "Jalisco"
    },
    {
      lat: 19.492441, lng: -99.155717, nombre: 'Centro de Tostión Etrusca Vallejo',
      direccion: 'Av. Poniente 134 #413, Bodega B2, entrada por un lado de las vías del tren, Industrial Vallejo, Azcapotzalco, Ciudad de México, CDMX',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "(55) 5579 9860 / (55) 5590 5407 / (55) 5604 1159",
      email: "atencion@cafeetrusca.com", ciudad: "Ciudad de México", estado: "CDMX"
    },
    {
      lat: 19.530488, lng: -96.934478, nombre: 'Sucursal Xalapa',
      direccion: 'Plaza del Teatro, Local 5 Avenida Ignacio de la llave #35, Col. Guadalupe Rodríguez',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "(228) 812 0130 / 0660 ",
      email: "xalapa@cafeetrusca.com", ciudad: "Xalapa", estado: "Xalapa"
    },
    {
      lat: 21.056040, lng: -89.642618, nombre: 'Sucursal Mérida',
      direccion: 'Av. Maquiladoras 501, Col 27, 97302 Mérida, Yuc.',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "9986740024",
      email: "merida@cafeetrusca.com", ciudad: "Yucatán", estado: "Yucatán"
    },
    {
      lat: 19.3571004, lng: -99.0946023, nombre: 'Sucursal Iztapalapa',
      direccion: 'Calle Porfirio Díaz, número 113, Col. San Lucas, Alcaldía Iztapalapa, C.P. 09000, Ciudad de México',
      horarios: 'L-V 09:00-18:00 HRS SABADO 09:00-13:00 HRS', telefono: "5541668737",
      email: "iztapalapa@cafeetrusca.com", ciudad: "Ciudad de México", estado: "CDMX"
    }
  ];

  /** Sedes del mapa «Visítanos»: sucursales + distribuidores (el componente filtra por tipo y estado). */
  readonly mapPlaces: any[] = [
    ...this.branches.filter((b) => !isHiddenFromDirectory(b)).map((b) => ({ ...b, tipo: 'sucursal' })),
    ...DISTRIBUTORS
  ];
  currentBranch: any = null;


  // Últimos videos: el sorteo corre en el navegador (afterNextRender) para que
  // cambie al recargar. En SSR/prerender se usa el primer elemento de cada lista.
  readonly ultimosTiktok: { url: string; image: string; title: string; alt: string; group?: string }[] = [
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7719989012454214964',
      image: 'tiktok-tapioca-chillout-40-descuento-2026-12-17.webp',
      title: 'Tapioca ChillOut al 40% de descuento',
      alt: 'Bebida con tapioca ChillOut mientras se vierte leche desde una jarra, con el texto 40% de descuento Tapioca de ChillOut',
      group: 'tapioca-40'
    },
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7712939969999850760',
      image: 'tiktok-llego-la-navidad-a-cafe-etrusca-2026-11-27.webp',
      title: 'Llegó la navidad a Café Etrusca 🥰🌟🎄',
      alt: 'Panel dorado con el logo de Café Etrusca, cajas de regalo y pinitos de papel en el piso, y el texto It\'s time en rojo'
    },
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7707789202460527880',
      image: 'tiktok-equilibrar-gastos-urnex-dezcal.webp',
      title: '¡Las promociones llegaron!',
      alt: 'Hombre con lentes meditando sobre una mesa de madera con un bote Urnex Dezcal en la cabeza'
    },
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7707050055617776914',
      image: 'tiktok-conoces-nuestros-cursos.webp',
      title: '¿Ya conoces todos nuestros cursos?',
      alt: 'Mujer con mandil de Café Etrusca Cursos y Talleres sentada frente a un fondo de ladrillo'
    },
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7698404438922235154',
      image: 'tiktok-senal-para-emprender.webp',
      title: 'Esta es tu señal para comenzar a emprender.',
      alt: 'Hombre trabajando en una mesa con una caja de té Ten Zyu, un vaso de té y una computadora'
    },
    {
      url: 'https://www.tiktok.com/@cafe_etrusca/video/7696229075475533063',
      image: 'tiktok-pasado-presente-futuro-bebida.webp',
      title: 'Ayer fue un sueño. Hoy es una bebida que cobra vida.',
      alt: 'Tres momentos de una bebida ChillOut Chocomenta: insumos, preparación y cata'
    },
    // Fuera del sorteo (8-10 oct 2026); se conservan para restaurar.
    // {
    //   url: 'https://www.tiktok.com/@cafe_etrusca/video/7695081146052300050',
    //   image: 'tiktok-cuatro-propuestas-menu.webp',
    //   title: 'Cuatro propuestas para renovar tu menú',
    //   alt: 'Cuatro propuestas de menú sobre una mesa de madera: Dulce Matcha de calabaza frío, Otoñal de manzana dorada frío, Ancestral de cempasúchil frío y Choco spice frío'
    // },
    // {
    //   url: 'https://www.tiktok.com/@cafe_etrusca/video/7694744678234623250',
    //   image: 'tiktok-jarabe-calabaza-chai-chillout.webp',
    //   title: 'Te compartimos una idea para aprovechar al máximo nuestros insumos',
    //   alt: 'Primer plano de una botella de jarabe de agave ChillOut sabor calabaza chai'
    // },
    // {
    //   url: 'https://www.tiktok.com/@cafe_etrusca/video/7694369906170629383',
    //   image: 'tiktok-productos-en-descuento-catalogo.webp',
    //   title: 'Esto y más productos en descuento, pregunta por nuestro catálogo',
    //   alt: 'Mujer con cabello rosa sosteniendo dos latas ChillOut Mix de dulce de calabaza y chocomenta'
    // }
  ];
  // Facebook e Instagram: los 7 más recientes de Facebook y los 6 más recientes de Instagram + el post fijado de Mejores Empresas Mexicanas (priorizado). Actualizado 2026-12-17.
  // Las imágenes nuevas (2026-12-17) ya están en R2 y se cargan desde assetsBase como las demás.
  // barista-champ-global-coffee-awards-2026-silver.webp y taller-mixologia-cafe-etrusca.webp se conservan en R2; ya no entran en la rotación por no estar entre esos posts.
  readonly ultimosFacebook: { url: string; image: string; title: string; alt: string; group?: string }[] = [
    {
      url: 'https://www.facebook.com/reel/2296172007915966/',
      image: 'facebook-tapioca-chillout-40-descuento-2026-12-17.webp',
      title: '¡Una bebida con tapioca siempre es una buena idea!',
      alt: 'Tapioca en un vaso de doble pared junto a una botella de jarabe Torani Maple y un vaso con agua',
      group: 'tapioca-40'
    },
    {
      url: 'https://www.facebook.com/cafeetrusca/posts/pfbid0J5zHQ2jL3KWUH41Vgp2JZgqfQbuZmEDCvH5se7CiGVmi2CANnmxanWne3TzHVg79l',
      image: 'facebook-innovacion-economia-industria-cafe-2026-12-17.webp',
      title: '¿Cómo influye la innovación en la economía de la industria del café?',
      alt: 'Cartel de Etrus Class: Protege tu inversión, servicio y mantenimiento, con Osmar Ramírez, 17 de diciembre, 2:00 a 2:30 p. m., en vivo por Facebook'
    },
    {
      url: 'https://www.facebook.com/cafeetrusca/posts/pfbid0Hxztu4Rkd7mqPPJyuam7rtik7dophwgjqWe2PfgvyFMbpvgrNe2Ugwgr1voRKzssl',
      image: 'facebook-compromiso-promociones-2026-12-17.webp',
      title: 'No puedo, tengo un compromiso… ¡con las promociones de Café Etrusca!',
      alt: 'Jarabe Torani Maple, jarabe de frambuesa, matcha kiwi y bolsa ChillOut Cookies & cream sobre nieve, con el texto No puedo, tengo un compromiso: promociones Café Etrusca'
    },
    {
      url: 'https://www.facebook.com/reel/1667383994874648/',
      image: 'facebook-cursos-10-descuento-2026-12-17.webp',
      title: '¡Es momento de invertir en lo que te apasiona!',
      alt: 'Barista con chaleco de Café Etrusca preparando matcha junto a una jarra dorada y el texto Curso de mixología',
      group: 'cursos-barista'
    },
    {
      url: 'https://www.facebook.com/reel/1520704809988784/',
      // Miniatura: portada oficial de Instagram del mismo reel (ya en R2); el fotograma de Facebook salía oscuro y movido.
      image: 'instagram-curso-brew-bar-extraccion-2026-12-17.webp',
      title: 'Cada detalle cuenta para conseguir una buena extracción',
      alt: 'Barista con chaleco de Café Etrusca abriendo una bolsa amarilla de café y el texto Curso Brew Bar',
      group: 'cursos-barista'
    },
    {
      url: 'https://www.facebook.com/reel/2340759683440597/',
      image: 'facebook-programa-28-gradios-cafe-erika-chagoya-2026-12-17.webp',
      title: 'Programa 28 | Gradios Café con Erika Chagoya León',
      alt: 'Dos mujeres conversando frente a un micrófono durante el programa 28 con Gradios Café'
    },
    {
      url: 'https://www.facebook.com/reel/1190690616944946/',
      image: 'facebook-barista-champ-cafe-mexicano-2026-12-17.webp',
      title: 'Barista Champ, café mexicano',
      alt: 'Bolsa de café Barista Champ con el texto Barista Champ nace con el compromiso',
      group: 'barista-champ'
    }
  ];
  readonly ultimosInstagram: { url: string; image: string; title: string; alt: string; group?: string; weight?: number; featured?: boolean }[] = [
    {
      url: 'https://www.instagram.com/cafe.etrusca/p/DgiMN-rn5iu/',
      image: 'instagram-mejores-empresas-mexicanas-2026-12-17.webp',
      title: 'Reconocimiento como parte de Mejores Empresas Mexicanas',
      alt: 'El director de Café Etrusca con traje oscuro sosteniendo el trofeo de Mejores Empresas Mexicanas frente al escenario de Café Etrusca',
      weight: 6,
      featured: true
    },
    {
      url: 'https://www.instagram.com/reel/DhBO-XikxGx/',
      image: 'instagram-tapioca-chillout-40-descuento-2026-12-17.webp',
      title: '¡Una bebida con tapioca siempre es una buena idea!',
      alt: 'Bebida con tapioca ChillOut mientras se vierte leche desde una jarra, con el texto 40% de descuento Tapioca de ChillOut',
      group: 'tapioca-40'
    },
    {
      url: 'https://www.instagram.com/p/Dg8Qv5hCdSj/',
      image: 'instagram-david-rio-sabores-de-navidad-2026-12-17.webp',
      title: 'Pequeños detalles que llenan de sabor la temporada',
      alt: 'Latas de David Rio con moños rosas sobre un fondo nevado y el texto Sabores de navidad'
    },
    {
      url: 'https://www.instagram.com/reel/Dg6IwR8GfZO/',
      image: 'instagram-cursos-10-descuento-2026-12-17.webp',
      title: 'Es momento de invertir en lo que te apasiona',
      alt: 'Barista con chaleco de Café Etrusca preparando matcha y el texto Curso de mixología',
      group: 'cursos-barista'
    },
    {
      url: 'https://www.instagram.com/reel/Dg3qnOXDjyr/',
      image: 'instagram-curso-brew-bar-extraccion-2026-12-17.webp',
      title: 'Cada detalle cuenta para conseguir una buena extracción',
      alt: 'Barista con chaleco de Café Etrusca abriendo una bolsa amarilla de café y el texto Curso Brew Bar',
      group: 'cursos-barista'
    },
    {
      url: 'https://www.instagram.com/p/Dgx9kOgnFnL/',
      image: 'instagram-antojo-con-descuento-chillout-tapioca-2026-12-17.webp',
      title: 'Un antojo con descuento sabe mejor',
      alt: 'Perlas de tapioca cayendo en una bebida con el texto ChillOut Tapioca 40% de descuento',
      group: 'tapioca-40'
    },
    {
      url: 'https://www.instagram.com/reel/DgwK9hpnDjW/',
      image: 'instagram-barista-champ-cafe-mexicano-2026-12-17.webp',
      title: 'Barista Champ y el café mexicano',
      alt: 'Medalla dorada Monde Selection Gold 2026',
      group: 'barista-champ'
    }
  ];
  selectedTiktok = this.ultimosTiktok[0];
  selectedFacebook = this.ultimosFacebook[0];
  selectedInstagram = this.ultimosInstagram[0];

  constructor() {
    afterNextRender(() => {
      const stem = (image: string) => image.replace(/^.*\//, "").replace(/^(tiktok|instagram|facebook)-/i, "").toLowerCase();
      const sameContent = (
        a: { image: string; title: string; group?: string },
        b: { image: string; title: string; group?: string }
      ) =>
        a.image === b.image ||
        stem(a.image) === stem(b.image) ||
        a.title.trim().toLowerCase() === b.title.trim().toLowerCase() ||
        // Mismo grupo visual (p. ej. cursos con el mismo barista, promos de tapioca 40%).
        Boolean(a.group && b.group && a.group === b.group);
      const pickWeighted = <T extends { weight?: number }>(
        items: T[],
        weightOf: (item: T) => number = (item) => Math.max(1, item.weight ?? 1)
      ): T => {
        const total = items.reduce((sum, item) => sum + weightOf(item), 0);
        let r = Math.random() * total;
        for (const item of items) {
          r -= weightOf(item);
          if (r < 0) return item;
        }
        return items[items.length - 1];
      };
      // Recuerda en sessionStorage lo mostrado en la visita anterior para no repetirlo
      // en la misma red al recargar. Si no hay storage (SSR, modo privado), sigue sin memoria.
      const storageKey = 'etrusca-home-ultimos-videos';
      type Shown = { tiktok?: string; instagram?: string; facebook?: string };
      let previous: Shown = {};
      try {
        const raw = sessionStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object') previous = parsed as Shown;
      } catch {
        previous = {};
      }
      const pickAvoiding = <T extends { url: string; image: string; title: string; group?: string; weight?: number; featured?: boolean }>(
        items: T[],
        taken: T[],
        previousUrl?: string
      ): T => {
        const free = items.filter((item) => !taken.some((t) => sameContent(item, t)));
        // En la primera visita de la sesión priorizamos el post destacado (p. ej. premio MEM).
        if (!previousUrl) {
          const featured = free.find((item) => item.featured);
          if (featured) return featured;
        }
        // Los posts destacados siguen elegibles al recargar (con peso reducido si acaban de salir)
        // para aparecer con mayor frecuencia sin congelar la rotación de los demás posts.
        const fresh = previousUrl ? free.filter((item) => item.featured || item.url !== previousUrl) : free;
        const prevItem = previousUrl ? items.find((item) => item.url === previousUrl) : undefined;
        const freshGroup = prevItem && prevItem.group ? fresh.filter((item) => item.featured || item.group !== prevItem.group) : fresh;
        const weightOf = (item: T) => {
          const base = Math.max(1, item.weight ?? 1);
          return item.featured && previousUrl === item.url ? Math.max(1, Math.floor(base / 2)) : base;
        };
        // Prioridad: no repetir tema entre redes; luego no repetir lo de la recarga anterior
        // (ni otro post del mismo grupo visual); si no queda opción, se permite repetir.
        if (freshGroup.length) return pickWeighted(freshGroup, weightOf);
        if (fresh.length) return pickWeighted(fresh, weightOf);
        if (free.length) return pickWeighted(free, weightOf);
        return pickWeighted(items, weightOf);
      };
      this.selectedInstagram = pickAvoiding(this.ultimosInstagram, [], previous.instagram);
      this.selectedFacebook = pickAvoiding(this.ultimosFacebook, [this.selectedInstagram], previous.facebook);
      this.selectedTiktok = pickAvoiding(this.ultimosTiktok, [
        this.selectedInstagram,
        this.selectedFacebook
      ], previous.tiktok);
      try {
        const shown: Shown = {
          tiktok: this.selectedTiktok.url,
          instagram: this.selectedInstagram.url,
          facebook: this.selectedFacebook.url
        };
        sessionStorage.setItem(storageKey, JSON.stringify(shown));
      } catch {
        // Sin sessionStorage: la rotación sigue funcionando sin memoria.
      }
    });
    // Vigencia de Cursos 10% y Promociones nov-dic: solo en el navegador y después de hidratar,
    // para que el primer render coincida con el HTML prerenderizado.
    afterNextRender(() => {
      const seasonalVisible = HomePageComponent.areSeasonalBannersVisible();
      const ecommerceNoticeVisible = HomePageComponent.isEcommerceNoticeVisible();
      const christmasBannerVisible = HomePageComponent.isChristmasBannerVisible();
      if (seasonalVisible && ecommerceNoticeVisible && christmasBannerVisible) {
        return;
      }
      if (!seasonalVisible) {
        this.heroSeasonalBannersVisible.set(false);
      }
      if (!ecommerceNoticeVisible) {
        this.heroEcommerceNoticeVisible.set(false);
      }
      if (!christmasBannerVisible) {
        this.heroChristmasBannerVisible.set(false);
      }
      // Espera a que Angular quite los slides del DOM antes de sincronizar el carrusel.
      setTimeout(() => this.syncHeroCarouselAfterExpiry());
    });
  }

 ngOnInit() {
    const brand = 'Café Etrusca';
    this.seo.set({
      title: brand + ' | Todo Para Tu Cafetería - (55) 4166 8777',
      description:
        brand +
        ' Todo Para Tu Cafetería: Cursos para Baristas, Talleres para Cafeterías, Insumos, Maquinaria, Equipo, Accesorios y más para potenciar tu negocio',
      keywords:
        'arte latte,Brew Bar,Cold Brew,Mezcla Personalizada,Cafés especiales,Mezclas especiales,Café Etrusca,insumos,cafeterías,equipo para cafetería,barras de café,cursos para barista,maquinas de espresso,certificaciones',
      // Sin `image`: usa la miniatura por defecto (banner Aromas de invierno 1200x630, ver SeoService).
      ogType: 'website',
      jsonLd: ({ origin }) => [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          '@id': origin + '/#organization',
          name: brand,
          url: origin + '/',
          logo: absoluteAssetUrl('images/logo-etrusca.webp'),
          telephone: '+52-55-4166-8777',
          email: 'atencion@cafeetrusca.com',
          sameAs: [
            'https://www.facebook.com/CafeEtrusca',
            'https://www.instagram.com/cafe.etrusca/',
            'https://www.youtube.com/@CafeEtrusca',
            'https://www.tiktok.com/@cafe_etrusca'
          ]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': origin + '/#website',
          name: brand,
          url: origin + '/',
          inLanguage: 'es-MX',
          publisher: { '@id': origin + '/#organization' }
        }
      ]
    });
    this.applyDefaultCity();
  }

  ngOnDestroy() {
    this.stopLuckyRotate();
    if (this.observer) this.observer.disconnect();
  }

  // ==========================================
  // LÓGICA DEL MAPA
  // ==========================================
  
  private applyDefaultCity() {
    this.currentBranch = this.mapPlaces.find((b) => b.nombre.indexOf('CEDIS') !== -1) || this.mapPlaces[0] || null;
  }

  // ==========================================
  // OTRAS SECCIONES
  // ==========================================
  
  newsletterName = '';
  newsletterEmail = '';
  newsletterSubmitting = false;

  
  dudaName = '';
  dudaEmail = '';
  dudaTelephone = '';
  dudaSubject = '';
  dudaMessage = '';
  dudaPrivacy = false;
  dudaSubmitting = false;

  private readonly contactUsUrl = apiUrl('ContactUs');

  sendHomeContact() {
    const name = (this.dudaName || '').trim();
    const email = (this.dudaEmail || '').trim();
    const telephone = (this.dudaTelephone || '').trim();
    const subject = (this.dudaSubject || '').trim();
    const messageBody = (this.dudaMessage || '').trim();

    if (!name || !email || !messageBody) {
      void swalToast('info', 'Por favor, completa nombre, correo y mensaje.');
      return;
    }
    if (!this.dudaPrivacy) {
      void swalToast('info', 'Debes aceptar el aviso de privacidad.');
      return;
    }

    const subjectLabel: Record<string, string> = {
      productos: 'Información de productos',
      pedidos: 'Dudas sobre mi pedido',
      soporte: 'Soporte técnico de máquinas',
      otro: 'Otro comentario'
    };
    const message = subject
      ? '[' + (subjectLabel[subject] || subject) + '] ' + messageBody
      : messageBody;

    const payload = {
      name,
      fatherlastname: 'vacio',
      motherlastname: 'vacio',
      email,
      telephone: telephone || '0',
      ocupacion: '0',
      url: typeof window !== 'undefined' ? window.location.href : '',
      message
    };

    this.dudaSubmitting = true;

    const finishOk = () => {
      void swalToast('success', 'Gracias por tus datos, en un momento un asesor se comunicará contigo.');
      this.dudaName = '';
      this.dudaEmail = '';
      this.dudaTelephone = '';
      this.dudaSubject = '';
      this.dudaMessage = '';
      this.dudaPrivacy = false;
      this.dudaSubmitting = false;
    };

    const host = (typeof window !== 'undefined' ? window.location.hostname : '').toLowerCase();
    const isLocal =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local');

    if (isLocal) {
      console.info('[ContactUs/home] POST skipped on local hostname', host, payload);
      finishOk();
      return;
    }

    this.http
      .post(this.contactUsUrl, payload, {
        headers: { 'Content-Type': 'application/json' }
      })
      .subscribe({
        next: () => finishOk(),
        error: (err) => {
          console.error(err);
          void swalToast('error', 'No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde.');
          this.dudaSubmitting = false;
        }
      });
  }

  sendNewsletter() {
    const first_name = (this.newsletterName || '').trim();
    const email = (this.newsletterEmail || '').trim();
    const last_name = '';

    if (!first_name || !email) {
      void swalToast('info', 'Por favor, completa tu nombre y correo electrónico.');
      return;
    }

    this.newsletterSubmitting = true;

    const finishOk = () => {
      void swalToast('success', '¡Gracias por suscribirte!');
      this.newsletterName = '';
      this.newsletterEmail = '';
      this.newsletterSubmitting = false;
    };

    const host = (typeof window !== 'undefined' ? window.location.hostname : '').toLowerCase();
    const isLocal =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local');

    if (isLocal) {
      console.info('[Newsletter] POST skipped on local hostname', host);
      finishOk();
      return;
    }

    this.http
      .post(
        apiUrl('newsletter'),
        { first_name, last_name, email },
        { headers: { 'Content-Type': 'application/json' } }
      )
      .subscribe({
        next: () => finishOk(),
        error: (err) => {
          console.error(err);
          void swalToast('error', 'Ocurrió un error al enviar tu información.');
          this.newsletterSubmitting = false;
        }
      });
  }


  onHelpModeChange(mode: 'newsletter' | 'contact' | null) {
    this.activeOption = mode === 'newsletter' ? 'suscribir' : mode === 'contact' ? 'duda' : null;
  }

  onHelpFormTouch(ev: { mode: 'newsletter' | 'contact' | null; filling: boolean }) {
    this.stopLuckyRotate();
    if (ev.mode === 'newsletter') {
      this.ayudaLuckySrc = ev.filling ? this.luckyNewsletter : '';
      return;
    }
    if (ev.mode === 'contact') {
      if (!ev.filling) {
        this.ayudaLuckySrc = '';
        return;
      }
      this.pickRandomLucky();
      this.luckyRotateTimer = setInterval(() => this.pickRandomLucky(), 2800);
      return;
    }
    this.ayudaLuckySrc = '';
  }
  toggleOption(option: 'suscribir' | 'duda') {
    this.activeOption = this.activeOption === option ? null : option;
    this.onAyudaFormTouch();
  }

  onAyudaFormTouch() {
    this.stopLuckyRotate();
    if (this.activeOption === 'suscribir') {
      const filling = [this.newsletterName, this.newsletterEmail].some((v) => (v || '').trim().length > 0);
      this.ayudaLuckySrc = filling ? this.luckyNewsletter : '';
      return;
    }
    if (this.activeOption === 'duda') {
      const filling = [this.dudaName, this.dudaEmail, this.dudaTelephone, this.dudaSubject, this.dudaMessage].some(
        (v) => (v || '').trim().length > 0
      );
      if (!filling) {
        this.ayudaLuckySrc = '';
        return;
      }
      this.pickRandomLucky();
      this.luckyRotateTimer = setInterval(() => this.pickRandomLucky(), 2800);
      return;
    }
    this.ayudaLuckySrc = '';
  }

  private pickRandomLucky() {
    const pool = this.luckyPool;
    if (!pool.length) return;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      let guard = 0;
      while (next === this.ayudaLuckySrc && guard++ < 8) {
        next = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    this.ayudaLuckySrc = next;
  }

  private stopLuckyRotate() {
    if (this.luckyRotateTimer) {
      clearInterval(this.luckyRotateTimer);
      this.luckyRotateTimer = null;
    }
  }


}