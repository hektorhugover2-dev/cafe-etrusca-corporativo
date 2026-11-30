import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../../shared/kernel/services/seo.service';
import { absoluteAssetUrl, assetUrl } from '../../../../../shared/kernel/config/assets-url';
import { BLOG_ARTICLES, BlogArticle } from '../blog-article-page/blog-articles.data';

/**
 * Índice /blog/: listado de guías y artículos recuperados o publicados.
 * Fuera de menú, home y footer. El 301 de /Blog apunta aquí.
 */
@Component({
  selector: 'app-blog-index-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './blog-index-page.component.html',
  styleUrl: './blog-index-page.component.scss'
})
export class BlogIndexPageComponent {
  readonly articles: BlogArticle[] = BLOG_ARTICLES;
  readonly img = assetUrl;
  private seo = inject(SeoService);

  constructor() {
    this.seo.set({
      title: 'Blog | Café Etrusca',
      description: 'Artículos y guías de Café Etrusca sobre café, cafetería e insumos.',
      path: '/blog/',
      jsonLd: ({ origin, url }) => this.jsonLd(origin, url)
    });
  }

  private jsonLd(origin: string, url: string): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': url + '#page',
          name: 'Blog de Café Etrusca',
          description: 'Artículos y guías de Café Etrusca sobre café, cafetería e insumos.',
          inLanguage: 'es-MX',
          url
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: url }
          ]
        },
        {
          '@type': 'ItemList',
          name: 'Artículos del blog',
          numberOfItems: this.articles.length,
          itemListElement: this.articles.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: a.h1,
            url: origin + '/blog/' + a.slug + '/'
          }))
        }
      ]
    };
  }
}
