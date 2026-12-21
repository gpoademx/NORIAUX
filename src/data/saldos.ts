/**
 * Tesorería · Saldos iniciales (mismo proceso que NORIA).
 * El dinero que ya estaba antes de que el sistema registrara movimientos. Nada de esto genera movimientos:
 * el dinero ya está en esa cuenta.
 * - Cuentas: a cada cuenta de una empresa o sindicato se le carga su saldo inicial.
 * - Custodia: saldo a favor que un cliente ya tenía guardado en una empresa o sindicato (origen resguardo
 *   o bancarización), o lo que un sindicato ya le guardaba a un comisionista. Se concilia o se anula.
 */
import { contrapartesDirectorio } from './contrapartes';
import { clientesDirectorio } from './clientes';

export type Rol = 'Empresa' | 'Sindicato';

export interface CuentaSaldo {
  id: string;
  entidad: string;
  rol: Rol;
  banco: string;
  cuenta: string;
}

/** Saldo inicial cargado a una cuenta */
export interface CargaSaldo {
  cuenta: string;
  monto: number;
  nota?: string;
  /** ISO con hora */
  fecha: string;
  por: string;
}

export type EstadoCuentaSaldo = 'pendiente' | 'cargada';
export type EstadoCustodia = 'porConciliar' | 'conciliado' | 'anulado';
export type OrigenSaldo = 'resguardo' | 'bancarizacion';

export interface Custodia {
  id: string;
  para: 'cliente' | 'comisionista';
  nombre: string;
  /** Empresa o sindicato donde está el dinero */
  custodio: string;
  cuenta?: string;
  /** Solo para clientes */
  origen?: OrigenSaldo;
  monto: number;
  nota?: string;
  /** ISO */
  fecha: string;
  por: string;
  estado: EstadoCustodia;
  cierre?: { fecha: string; por: string };
}

export const estadosCuentaSaldo: Record<EstadoCuentaSaldo, { nombre: string; plural: string; chip: string; punto: string }> = {
  pendiente: { nombre: 'Pendiente', plural: 'Pendientes', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  cargada: { nombre: 'Cargada', plural: 'Cargadas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
};

export const estadosCustodia: Record<EstadoCustodia, { nombre: string; plural: string; chip: string; punto: string }> = {
  porConciliar: { nombre: 'Por conciliar', plural: 'Por conciliar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  conciliado: { nombre: 'Conciliado', plural: 'Conciliados', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  anulado: { nombre: 'Anulado', plural: 'Anulados', chip: 'bg-white/[0.04] text-muted', punto: 'text-muted' },
};

export const origenesSaldo: Record<OrigenSaldo, string> = {
  resguardo: 'Resguardo',
  bancarizacion: 'Bancarización',
};

// ---------- Catálogos para los formularios ----------
export const clientesSaldo = clientesDirectorio.filter((c) => c.activo).map((c) => c.nombre);
export const comisionistasSaldo = contrapartesDirectorio.filter((c) => c.tipo === 'comisionista' && c.activo).map((c) => c.nombre);
const activas = contrapartesDirectorio.filter((c) => c.activo && (c.tipo === 'empresa' || c.tipo === 'sindicato'));
/** Empresas y sindicatos que pueden custodiar dinero, con sus cuentas */
export const custodios = activas.map((c) => ({
  nombre: c.nombre,
  rol: (c.tipo === 'empresa' ? 'Empresa' : 'Sindicato') as Rol,
  cuentas: c.cuentas.map((x) => `${x.banco} · ${x.clabe}`),
}));

// ---------- Datos de ejemplo ----------
// NORIA tiene 184 cuentas, todas pendientes; aquí van las 10 que se ven en NORIA y las del Directorio.
const deNoria: CuentaSaldo[] = [
  { id: 'N-01', entidad: 'QA-DEV-20261022-93a6e120-8dbb-4550-ace7-714ebc956deb - Emisora pagadora', rol: 'Empresa', banco: 'QA-DEV-20261022-93a6e120-8dbb-4550-ace7-714ebc956deb - Emisora pagadora', cuenta: '072180390274459249' },
  { id: 'N-02', entidad: 'SINDICATO 0766', rol: 'Sindicato', banco: 'BANORTE', cuenta: '072580013298620766' },
  { id: 'N-03', entidad: 'SINDICATO 0850', rol: 'Sindicato', banco: 'BANORTE', cuenta: '072580013298620850' },
  { id: 'N-04', entidad: 'SINDICATO 0232', rol: 'Sindicato', banco: 'AFIRME', cuenta: '062580001241220232' },
  { id: 'N-05', entidad: 'Pagadora', rol: 'Empresa', banco: 'Afirme', cuenta: '434433245345345646' },
  { id: 'N-06', entidad: 'Intermediaria', rol: 'Empresa', banco: 'BBASE', cuenta: '324325435234523412' },
  { id: 'N-07', entidad: 'ALTA CULTURA PROFESIONAL DEL CENTRO DE LA CIUDAD DE MEXICO, S.A. DE C.V.', rol: 'Empresa', banco: 'KUSPIT MXN', cuenta: '653180003810038112' },
  { id: 'N-08', entidad: 'DADO TREINTA, S.A. DE C.V.', rol: 'Empresa', banco: 'BANKAOOL MXN', cuenta: '147152023000058769' },
  { id: 'N-09', entidad: 'DISTRIBUIDORA CONCREAZUL F2, S.A. DE C.V.', rol: 'Empresa', banco: 'KUSPIT MXN', cuenta: '653180003810038251' },
  { id: 'N-10', entidad: 'REFACCIONES ESPECIALIZADOS LAS CHOAPAS, S.A. DE C.V.', rol: 'Empresa', banco: '', cuenta: '' },
];
export const cuentasSaldo: CuentaSaldo[] = [
  ...deNoria,
  ...activas
    .filter((c) => !deNoria.some((n) => n.entidad === c.nombre))
    .flatMap((c) => c.cuentas.map((x, i) => ({ id: `${c.codigo}-${i}`, entidad: c.nombre, rol: (c.tipo === 'empresa' ? 'Empresa' : 'Sindicato') as Rol, banco: x.banco, cuenta: x.clabe }))),
];
export const cargasEjemplo: CargaSaldo[] = [];

/** Las 2 custodias de NORIA */
export const custodiasEjemplo: Custodia[] = [
  { id: 'CUS-0002', para: 'cliente', nombre: '360 CONFORT', custodio: 'ACEROS PERFILES MTY, S.A. DE C.V.', origen: 'resguardo', monto: 50000, nota: 'sin registro', fecha: '2026-12-17', por: 'Frank Aldape', estado: 'porConciliar' },
  { id: 'CUS-0001', para: 'cliente', nombre: '360 CONFORT', custodio: 'ALMACENES INDUSTRIALES VINAYAK, S.A. DE C.V.', origen: 'resguardo', monto: 8000, nota: 'uuuu', fecha: '2026-12-17', por: 'Cesar Toro', estado: 'porConciliar' },
];
