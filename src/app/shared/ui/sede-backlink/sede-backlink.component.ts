import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BranchPageRef, branchPagePath, branchPageRef } from '../../kernel/data/branch-pages';

/**
 * Línea «Sede: Café Etrusca {Ciudad}» (o «Sedes: Zona Rosa · Viaducto · Iztapalapa») con enlace a la página
 * de la sucursal (/sucursales/<slug>/). Una sola línea de texto en las páginas de curso: no cambia su diseño,
 * precios, fechas, schema ni robots. Sin sedes con página propia no pinta nada.
 */
@Component({
  selector: 'app-sede-backlink',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (refs().length === 1) {
      <p class="sede-backlink">Sede: <a [routerLink]="path(refs()[0])">{{ refs()[0].name }}</a></p>
    } @else if (refs().length > 1) {
      <p class="sede-backlink">Sedes:
        @for (r of refs(); track r.slug; let last = $last) {
          <a [routerLink]="path(r)" [attr.aria-label]="r.name">{{ r.short }}</a>@if (!last) {<span aria-hidden="true"> · </span>}
        }
      </p>
    }
  `,
  styles: [
    `
      .sede-backlink {
        margin: 0.6rem 0 0.4rem;
        font-size: 0.95rem;
        font-weight: 600;
        line-height: 1.5;
        color: #192966;
      }
      .sede-backlink a {
        color: #192966;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      .sede-backlink a:hover,
      .sede-backlink a:focus-visible {
        color: #070c3b;
      }
    `
  ]
})
export class SedeBacklinkComponent {
  /** venueSlug(s) de la sede (zona-rosa-cdmx, leon, iztapalapa…); los que no tienen página se ignoran. */
  readonly slugs = input<ReadonlyArray<string | null | undefined>>([]);

  readonly refs = computed<BranchPageRef[]>(() => {
    const seen = new Set<string>();
    const out: BranchPageRef[] = [];
    for (const s of this.slugs() || []) {
      const r = branchPageRef(s);
      if (r && !seen.has(r.slug)) {
        seen.add(r.slug);
        out.push(r);
      }
    }
    return out;
  });

  path(r: BranchPageRef): string {
    return branchPagePath(r.slug);
  }
}
