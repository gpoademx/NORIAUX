/**
 * Tesorería · Portal de clientes (como en NORIA).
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
  /** Detalle (en NORIA: clic en la cuenta) */
  empresas?: EmpresaPortal[];
  depositos?: CuentaDeposito[];
  personas?: UsuarioPortal[];
}

/** Empresa del cliente que la cuenta puede ver. La aprueba una persona distinta de quien la agregó. */
export interface EmpresaPortal {
  cliente: string;
  agregadaPor: string;
  aprobadaPor?: string;
  /** Su estado de cuenta cuadra con NORIA */
  cuadra?: boolean;
}
/** Empresa y cuenta bancaria que el cliente ve al reportar un depósito */
export interface CuentaDeposito {
  empresa: string;
  banco: string;
  clabe: string;
  moneda: 'MXN' | 'USD';
}
export type EstadoUsuarioPortal = 'pendiente' | 'activo' | 'inactivo';
/** Persona del cliente que entra al portal (usuarios aparte de los de NORIA) */
export interface UsuarioPortal {
  id: string;
  nombre: string;
  email: string;
  estado: EstadoUsuarioPortal;
  solicitadoPor: string;
  aprobadoPor?: string;
  /** Restablecer contraseña: lo aprueba una persona distinta de quien lo solicitó */
  restablecer?: { solicitadoPor: string };
}
export const estadosUsuarioPortal: Record<EstadoUsuarioPortal, { nombre: string; chip: string }> = {
  pendiente: { nombre: 'Pendiente de aprobación', chip: 'bg-warn/10 text-warn-fg' },
  activo: { nombre: 'Activo', chip: 'bg-ok/10 text-ok-fg' },
  inactivo: { nombre: 'Inactivo', chip: 'bg-white/[0.04] text-muted' },
};

export const estadosPortal: Record<EstadoCuentaPortal, { nombre: string; plural: string; chip: string; punto: string }> = {
  activa: { nombre: 'Activa', plural: 'Activas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  inactiva: { nombre: 'Inactiva', plural: 'Inactivas', chip: 'bg-white/[0.04] text-muted', punto: 'text-muted' },
};

// ---------- Datos de ejemplo (los de NORIA) ----------
export const cuentasPortalEjemplo: CuentaPortal[] = [
  {
    nombre: 'PRUEBA',
    estado: 'activa',
    empresasAprobadas: 1,
    diferencias: false,
    usuarios: 0,
    muestraDesde: '2026-12-08',
    empresas: [{ cliente: 'A.C. PLUMA NORESTE', agregadaPor: 'Emilio Paredes', aprobadaPor: 'Camila Herrera', cuadra: true }],
    depositos: [{ empresa: 'ADMINISTRACION Y FINANZAS LUMEN, S.A. DE C.V.', banco: 'Banorte', clabe: '072580893427474110', moneda: 'MXN' }],
    personas: [{ id: 'up-1', nombre: 'Martín Cárdenas', email: 'mcardenas@plumanoreste.mx', estado: 'pendiente', solicitadoPor: 'Emilio Paredes' }],
  },
  { nombre: 'RAP', estado: 'activa', empresasAprobadas: 0, diferencias: null, usuarios: 0, muestraDesde: '2026-11-26' },
];
