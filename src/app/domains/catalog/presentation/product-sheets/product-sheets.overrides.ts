/**
 * Overrides documentados sobre el snapshot de lista_precio (product-sheets.data.ts).
 *
 * Se aplican:
 *   1) al leer una ficha (findProductSheet, prerender de /Producto/Detalle/),
 *   2) al regenerar el snapshot (scripts/snapshot-product-sheets.mjs),
 * para que no se pierdan en el siguiente `node scripts/snapshot-product-sheets.mjs`.
 *
 * No poner aquí precios, promociones ni existencias.
 */
import type { ProductSheet } from './product-sheet.model';

type SheetOverride = Partial<Omit<ProductSheet, 'c'>> & { reason: string };

/**
 * ICP-001 (Don Gustavo): la etiqueta de la caja (revisión Café Etrusca, 26 nov 2026)
 * no incluye «aromatizante natural (esencia de canela)», que sí trae la intranet.
 * Ingredientes alineados a la etiqueta. CONTIENE SOYA Y CACAHUATE.
 */
/**
 * ChillOut Mix sabor matcha azul (IBP-184, IBP-224, IBP-263, IBP-264): Héctor confirmó (3 dic 2026) que las cuatro
 * presentaciones llevan la misma fórmula. La API sólo trae los ingredientes de IBP-184 (con el typo «añadidios»);
 * se publica la misma lista, con ortografía corregida, en las cuatro.
 */
const MATCHA_AZUL_INGREDIENTES =
  'Azúcares añadidos (azúcar de caña), maltodextrina, saborizante artificial, flor de guisante de mariposa (Clitoria ternatea) y extracto de té negro.';
const MATCHA_AZUL_REASON =
  'Misma fórmula en las cuatro presentaciones (confirmado por Héctor, 3 dic 2026); ingredientes de la ficha de IBP-184 con ortografía corregida.';

export const PRODUCT_SHEET_OVERRIDES: Record<string, SheetOverride> = {
  'IBP-184': { reason: MATCHA_AZUL_REASON, i: MATCHA_AZUL_INGREDIENTES },
  'IBP-224': { reason: MATCHA_AZUL_REASON, i: MATCHA_AZUL_INGREDIENTES },
  'IBP-263': { reason: MATCHA_AZUL_REASON, i: MATCHA_AZUL_INGREDIENTES },
  'IBP-264': { reason: MATCHA_AZUL_REASON, i: MATCHA_AZUL_INGREDIENTES },
  'ICP-001': {
    reason:
      'Etiqueta de la caja (26 nov 2026): ingredientes sin «aromatizante natural (esencia de canela)».',
    i: 'Azúcares añadidos (azúcar), pasta de cacao, cacahuate, cocoa, lecitina de soya, canela. Contiene soya y cacahuate.'
  }
};

/** Aplica el override documentado, si existe, y omite el campo `reason`. */
export function applyProductSheetOverride(sheet: ProductSheet): ProductSheet {
  const o = PRODUCT_SHEET_OVERRIDES[sheet.c];
  if (!o) return sheet;
  const { reason: _reason, ...fields } = o;
  return { ...sheet, ...fields };
}
