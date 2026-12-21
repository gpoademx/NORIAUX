/**
 * Directorio · Portal de clientes (en NORIA estaba dentro de Tesorería).
 * Cuentas con las que el cliente final entra a su sitio, y cómo ve su estado de cuenta:
 * qué empresas tiene aprobadas, si su estado de cuenta tiene diferencias, cuántos usuarios entran
 * y desde qué fecha se le muestran movimientos.
 */

export type EstadoCuentaPortal = 'activa' | 'inactiva';

export interface CuentaPortal {
  nombre: string;
  estado: EstadoCuentaPortal;
  empresasAprobadas: number;
  /** null = todavía no hay estado de cuenta que comparar */
  diferencias: boolean | null;
  usuarios: number;
  /** Desde qué fecha ve sus movimientos (ISO) */
  muestraDesde: string;
}

export const estadosPortal: Record<EstadoCuentaPortal, { nombre: string; plural: string; chip: string; punto: string }> = {
  activa: { nombre: 'Activa', plural: 'Activas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  inactiva: { nombre: 'Inactiva', plural: 'Inactivas', chip: 'bg-white/[0.04] text-muted', punto: 'text-muted' },
};

// ---------- Datos de ejemplo (los de NORIA) ----------
export const cuentasPortalEjemplo: CuentaPortal[] = [
  { nombre: 'PRUEBA', estado: 'activa', empresasAprobadas: 1, diferencias: false, usuarios: 0, muestraDesde: '2026-12-08' },
  { nombre: 'RAP', estado: 'activa', empresasAprobadas: 0, diferencias: null, usuarios: 0, muestraDesde: '2026-11-26' },
];
