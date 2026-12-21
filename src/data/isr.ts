/**
 * Reportes · ISR SCP: ISR de SCP por socio y por mes.
 * En NORIA, diciembre 2026 no tiene retenciones ("Sin retenciones de ISR SCP en 2026-12").
 * Los meses de octubre y noviembre son de ejemplo, para ver cómo se llena la tabla.
 */
export interface RetencionSocio {
  /** aaaa-mm */
  mes: string;
  socio: string;
  rfc: string;
  /** Órdenes con el ISR ya fijado */
  fijadas: number;
  baseBruta: number;
  isrFijado: number;
  /** Órdenes del mes con ISR aún sin fijar */
  pendientes: number;
  isrPendiente: number;
}

export const retencionesEjemplo: RetencionSocio[] = [
  { mes: '2026-11', socio: 'Rogelio Treviño Garza', rfc: 'TEGR750312HN4', fijadas: 6, baseBruta: 184500, isrFijado: 18450, pendientes: 1, isrPendiente: 2100 },
  { mes: '2026-11', socio: 'Mariana Cantú Salinas', rfc: 'CASM820704MK1', fijadas: 4, baseBruta: 96320.5, isrFijado: 9632.05, pendientes: 0, isrPendiente: 0 },
  { mes: '2026-11', socio: 'Jorge Elizondo Peña', rfc: 'EIPJ690118TQ7', fijadas: 3, baseBruta: 58000, isrFijado: 5800, pendientes: 2, isrPendiente: 3450 },
  { mes: '2026-10', socio: 'Rogelio Treviño Garza', rfc: 'TEGR750312HN4', fijadas: 5, baseBruta: 142000, isrFijado: 14200, pendientes: 0, isrPendiente: 0 },
  { mes: '2026-10', socio: 'Mariana Cantú Salinas', rfc: 'CASM820704MK1', fijadas: 2, baseBruta: 41750, isrFijado: 4175, pendientes: 0, isrPendiente: 0 },
];
