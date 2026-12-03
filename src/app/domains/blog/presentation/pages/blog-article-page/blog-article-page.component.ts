import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import { absoluteAssetUrl, assetUrl } from '../../../../../shared/kernel/config/assets-url';
import { accentCatalogName } from '../../../../../shared/ui/catalog-name.pipe';
import { BuyModalService } from '../../../../catalog/presentation/components/buy-modal/buy-modal.service';
import { STORE_BASE } from '../../../../catalog/presentation/services/store-links';
import { BlogLinkCtaComponent } from '../../components/blog-link-cta/blog-link-cta.component';
import { BLOG_BY_SLUG, BLOG_DATE_PUBLISHED, BlogArticle, BlogProduct, PODCAST_URL, WEBINAR_URL } from './blog-articles.data';

/**
 * Guías /blog/<slug>/ (briefs SEO 20 oct 2026). Sin índice /blog/ y fuera de menú, home y footer.
 * Breadcrumb de todas: Inicio › Blog (/blog/) › artículo.
 */
@Component({
  selector: 'app-blog-article-page',
  standalone: true,
  imports: [RouterLink, BlogLinkCtaComponent],
  templateUrl: './blog-article-page.component.html',
  styleUrl: './blog-article-page.component.scss'
})
export class BlogArticlePageComponent {
  /** Notas internas (por confirmar, pendientes, brief): se conservan en los datos pero no se publican. Poner en true solo para revisión local. */
  readonly showInternalNotes = false;
  visibleFaq<T extends { pending?: boolean }>(faq: T[]): T[] { return this.showInternalNotes ? faq : faq.filter((f) => !f.pending); }
  /** Quita marcas internas ("por confirmar") del texto publicado; con showInternalNotes=true se ven tal cual. */
  pub(s: string): string {
    if (this.showInternalNotes || !s) return s;
    return s
      .replace(/especificaciones por confirmar/gi, 'consulta especificaciones con un asesor')
      .replace(/\s*\([^()]*por confirmar[^()]*\)/gi, '')
      .replace(/^\s*por confirmar.*$/i, '—');
  }
  /** Celda de tabla: si trae "por confirmar" se publica como guion. */
  pubCell(c: string): string {
    return !this.showInternalNotes && /por confirmar/i.test(c ?? '') ? '—' : c;
  }
  /** No repetir bajo el H1 un subtítulo que es el mismo texto (posts rescatados). */
  showIntro(a: BlogArticle): boolean {
    if (!a.intro?.trim()) return false;
    const norm = (s: string) =>
      s.normalize('NFC').trim().replace(/^[¿?\s]+|[.¿?\s]+$/g, '').toLocaleLowerCase('es-MX');
    return norm(a.intro) !== norm(a.h1);
  }
  readonly webinarUrl = WEBINAR_URL;

  readonly podcastUrl = PODCAST_URL;
  private seo = inject(SeoService);
  private buyModal = inject(BuyModalService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  article: BlogArticle | null = null;
  readonly img = assetUrl;

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || '';
      this.article = BLOG_BY_SLUG[slug] ?? null;
      if (!this.article) {
        this.seo.set({ title: 'Guía no encontrada | Café Etrusca', description: 'Esta guía no existe.', robots: 'noindex,follow' });
        return;
      }
      this.applySeo(this.article);
    });
  }

  /** Bloque 'products' (tarjetas de producto): nombre de catálogo con acentos solo para mostrar. */
  productName(p: BlogProduct): string { return accentCatalogName(p.name); }
  /** "Calcula tu precio" → calculadora con el SKU preseleccionado (mismo patrón que la página ChillOut). */
  calcHref(p: BlogProduct): string { return `/calculadora-de-precios/?producto=${encodeURIComponent(p.sku)}`; }
  /** "Comprar" → el mismo modal de compra del sitio, con el SKU (igual que las fichas /Producto/Detalle/). */
  buy(p: BlogProduct, ev: Event): void {
    this.buyModal.open(
      {
        title: this.productName(p),
        brand: 'ChillOut',
        sku: p.sku,
        lookup: { query: p.name.split(/\s+/).filter(Boolean).slice(0, 3).join(' '), code: p.sku },
        fallbackUrl: STORE_BASE,
        fallbackLabel: 'el inicio de la tienda'
      },
      ev
    );
  }

  /** Enlaces internos dentro del HTML de los párrafos: navegación con el router. */
  /** Tarjetas del CTA de recetas con la imagen resuelta (CDN o /assets). */
  cardsOf(cards?: Array<{ name: string; path: string; img: string }>) {
    return (cards || []).map((c) => ({ ...c, img: this.img(c.img) }));
  }

  onContentClick(ev: MouseEvent) {
    const a = (ev.target as HTMLElement | null)?.closest?.('a');
    const href = a?.getAttribute('href') || '';
    if (!a || !href.startsWith('/') || a.target === '_blank' || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
    ev.preventDefault();
    this.router.navigateByUrl(href);
  }

  private applySeo(a: BlogArticle) {
    const path = `/blog/${a.slug}/`;
    this.seo.set({
      title: a.title,
      description: a.description,
      // og:image / twitter:image absolutos (antes iba el path relativo images/..., que daba 404 al compartir).
      image: absoluteAssetUrl(a.hero.src),
      ogType: 'article',
      path,
      jsonLd: ({ origin, url }) => this.jsonLd(a, origin, url)
    });
  }

  private jsonLd(a: BlogArticle, origin: string, url: string): Record<string, unknown> {
    const org = {
      '@type': 'Organization',
      name: 'Café Etrusca',
      url: origin + '/',
      logo: { '@type': 'ImageObject', url: absoluteAssetUrl('images/logo-etrusca.webp') }
    };
    const abs = (p: string) => (/^https?:/.test(p) ? p : origin + p);
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'BlogPosting',
        '@id': url + '#article',
        headline: a.h1,
        description: a.description,
        inLanguage: 'es-MX',
        mainEntityOfPage: url,
        url,
        image: [absoluteAssetUrl(a.hero.src)],
        datePublished: a.datePublished || BLOG_DATE_PUBLISHED,
        dateModified: a.dateModified || (a.datePublished ? '2026-11-30T16:00:00-06:00' : BLOG_DATE_PUBLISHED),
        author: org,
        publisher: org
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: origin + '/blog/' },
          { '@type': 'ListItem', position: 3, name: a.h1, item: url }
        ]
      }
    ];
    const faqs = a.faq.filter((f) => !f.pending);
    if (faqs.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      });
    }
    if (a.itemList) {
      graph.push({
        '@type': 'ItemList',
        name: a.itemList.name,
        itemListElement: a.itemList.items.map((it, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: it.name,
          ...(it.path ? { url: abs(it.path) } : {})
        }))
      });
    }
    if (a.howTo) {
      graph.push({
        '@type': 'HowTo',
        name: a.howTo.name,
        image: absoluteAssetUrl(a.hero.src),
        step: a.howTo.steps.map((s, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: s.name,
          text: s.text || s.name,
          ...(s.id ? { url: url + '#' + s.id } : {})
        }))
      });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }
}
