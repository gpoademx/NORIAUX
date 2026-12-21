/**
 * Auditoría contable: revisa el ledger (las transacciones contables) y busca tres inconsistencias:
 * - Voids inconsistentes: transacciones anuladas (void) con entries aún posted.
 * - Sources duplicados: el mismo source_id en más de una transacción activa.
 * - Transacciones huérfanas: transacciones posted que apuntan a una orden inexistente.
 * En NORIA (21/12/2026) no hay hallazgos: el ledger está saludable.
 * `hallazgosEjemplo` solo se usa con ?ejemplo=1, para ver cómo se ven los hallazgos.
 */
export type TipoHallazgo = 'void' | 'duplicado' | 'huerfana';

export interface Hallazgo {
  tipo: TipoHallazgo;
  /** Transacción(es) del ledger */
  transacciones: string[];
  sourceId: string;
  /** Orden (OC) a la que apunta */
  oc: string;
  monto: number;
  fecha: string;
  /** Voids: entries que siguen posted */
  entriesPosted?: number;
}

export const tiposHallazgo: Record<TipoHallazgo, { nombre: string; filtro: string; vacio: string; recomendacion: (n: number) => string }> = {
  void: {
    nombre: 'Voids inconsistentes',
    filtro: 'Voids',
    vacio: 'No hay transacciones void con entries aún posted.',
    recomendacion: (n) => `Revisa ${n} ${n === 1 ? 'transacción void' : 'transacciones void'}: sus entries siguen posted y afectan los saldos.`,
  },
  duplicado: {
    nombre: 'Sources duplicados',
    filtro: 'Duplicados',
    vacio: 'No hay source_id duplicados entre transacciones activas.',
    recomendacion: (n) => `Revisa ${n} source_id ${n === 1 ? 'duplicado' : 'duplicados'}: el mismo movimiento puede estar registrado dos veces.`,
  },
  huerfana: {
    nombre: 'Transacciones huérfanas',
    filtro: 'Huérfanas',
    vacio: 'No hay transacciones posted que apunten a una orden inexistente.',
    recomendacion: (n) => `Revisa ${n} ${n === 1 ? 'transacción huérfana' : 'transacciones huérfanas'}: apuntan a una orden que no existe.`,
  },
};

export const hallazgosNoria: Hallazgo[] = [];

export const hallazgosEjemplo: Hallazgo[] = [
  { tipo: 'void', transacciones: ['TX-2026-118204'], sourceId: 'dep_7f3a91c2', oc: '00.00.06', monto: 9000, fecha: '2026-12-17T11:42:00', entriesPosted: 2 },
  { tipo: 'duplicado', transacciones: ['TX-2026-117950', 'TX-2026-117951'], sourceId: 'spei_44b0e8d1', oc: '18.12.12', monto: 26981.05, fecha: '2026-12-18T09:15:00' },
  { tipo: 'huerfana', transacciones: ['TX-2026-116702'], sourceId: 'mov_c09d2271', oc: '99.99.01', monto: 4500, fecha: '2026-12-11T16:03:00' },
];
