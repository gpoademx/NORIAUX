/** Tasas de IVA que ofrece Configuración: las opciones activas de Catálogos → Tasas de IVA. */
import { catalogosEjemplo, type TipoCatalogo } from '../data/catalogos';

export const CLAVE_CATALOGOS = 'flujo:catalogos:v1';

/** Catálogos guardados, más los tipos nuevos que aún no estén en este navegador */
export function leerCatalogos(): TipoCatalogo[] {
  try {
    const s = localStorage.getItem(CLAVE_CATALOGOS);
    if (s) {
      const guardados = JSON.parse(s) as TipoCatalogo[];
      return [...guardados, ...structuredClone(catalogosEjemplo.filter((t) => t.clave === 'tasas-iva' && !guardados.some((g) => g.clave === t.clave)))];
    }
  } catch {}
  return structuredClone(catalogosEjemplo);
}
export const tasasIva = () => (leerCatalogos().find((t) => t.clave === 'tasas-iva')?.opciones ?? []).filter((o) => o.activo).sort((a, b) => a.orden - b.orden);
