/**
 * Tesorería · Fondeos (mismo proceso que NORIA).
 * Un fondeo mueve el saldo a favor de un cliente (o comisionista) de un sindicato a una empresa.
 * Se crea eligiendo un saldo a favor que esté en un sindicato (uno que ya está en una empresa no necesita fondeo).
 * Un fondeo activo se puede anular.
 */

export type EstadoFondeo = 'activo' | 'anulado';
export type ParaFondeo = 'cliente' | 'comisionista';

export interface Cuenta {
  nombre: string;
  banco: string;
  cuenta: string;
}

export interface Fondeo {
  id: string;
  para: ParaFondeo;
  /** Cliente o comisionista dueño del saldo */
  nombre: string;
  /** De dónde viene el saldo: "Efectivo bancarizado", "Resguardo"… */
  tipo: string;
  origen: Cuenta;
  destino: Cuenta;
  /** ISO */
  fecha: string;
  monto: number;
  moneda: 'MXN' | 'USD';
  estado: EstadoFondeo;
  anulado?: { fecha: string; por: string };
  /** De qué saldo a favor salió (SaldoAFavor.id); los de ejemplo no lo traen */
  saldo?: string;
}

/** Saldo a favor que está en un sindicato: lo que se puede fondear */
export interface SaldoAFavor {
  id: string;
  para: ParaFondeo;
  nombre: string;
  tipo: string;
  sindicato: Cuenta;
  monto: number;
  moneda: 'MXN' | 'USD';
}

export const estadosFondeo: Record<EstadoFondeo, { nombre: string; plural: string; chip: string; punto: string }> = {
  activo: { nombre: 'Activo', plural: 'Activos', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  anulado: { nombre: 'Anulado', plural: 'Anulados', chip: 'bg-tinte/[0.04] text-muted', punto: 'text-muted' },
};

export const paraFondeo: Record<ParaFondeo, { nombre: string; plural: string }> = {
  cliente: { nombre: 'Cliente', plural: 'Clientes' },
  comisionista: { nombre: 'Comisionista', plural: 'Comisionistas' },
};

// ---------- Datos de ejemplo ----------
// Los 2 activos son los de NORIA. Los 3 anulados (NORIA dice que hay 3, pero no se ven) son de ejemplo.
const sindicato4932: Cuenta = { nombre: 'SINDICATO 4932', banco: 'BANORTE', cuenta: '072580919608077731' };

export const fondeosEjemplo: Fondeo[] = [
  {
    id: 'FON-0005',
    para: 'cliente',
    nombre: 'QUINCE LEGAL',
    tipo: 'Efectivo bancarizado',
    origen: sindicato4932,
    destino: { nombre: 'ESPACIO INMOBILIARIO BRISA, S.A. DE C.V.', banco: 'BANCOMER', cuenta: '0193847261' },
    fecha: '2026-10-27',
    monto: 29224.14,
    moneda: 'MXN',
    estado: 'activo',
  },
  {
    id: 'FON-0004',
    para: 'cliente',
    nombre: 'sistemasprueba1111111',
    tipo: 'Resguardo',
    origen: sindicato4932,
    destino: { nombre: 'TECH INNOVATION ORIENTE, S.A. DE C.V.', banco: 'BANCOMER', cuenta: '047392815' },
    fecha: '2026-09-11',
    monto: 29224.14,
    moneda: 'MXN',
    estado: 'activo',
  },
  {
    id: 'FON-0003',
    para: 'cliente',
    nombre: 'VEINTIOCHO PLUS',
    tipo: 'Resguardo',
    origen: sindicato4932,
    destino: { nombre: 'TECH INNOVATION ORIENTE, S.A. DE C.V.', banco: 'BANCOMER', cuenta: '047392815' },
    fecha: '2026-09-02',
    monto: 9331.9,
    moneda: 'MXN',
    estado: 'anulado',
    anulado: { fecha: '2026-09-03T10:15:00', por: 'Valentina Ortega' },
  },
  {
    id: 'FON-0002',
    para: 'comisionista',
    nombre: 'TOMAS ESQUIVEL',
    tipo: 'Efectivo bancarizado',
    origen: { nombre: 'SINDICATO 0232', banco: 'AFIRME', cuenta: '062580600745880003' },
    destino: { nombre: 'ESPACIO INMOBILIARIO BRISA, S.A. DE C.V.', banco: 'BANCOMER', cuenta: '0193847261' },
    fecha: '2026-08-20',
    monto: 862.07,
    moneda: 'MXN',
    estado: 'anulado',
    anulado: { fecha: '2026-08-21T16:40:00', por: 'Emilio Paredes' },
  },
  {
    id: 'FON-0001',
    para: 'cliente',
    nombre: 'INMOBILIARIA CUATRO VIENTOS',
    tipo: 'Efectivo bancarizado',
    origen: sindicato4932,
    destino: { nombre: 'ESPACIO INMOBILIARIO BRISA, S.A. DE C.V.', banco: 'BANCOMER', cuenta: '0193847261' },
    fecha: '2026-08-12',
    monto: 15000,
    moneda: 'MXN',
    estado: 'anulado',
    anulado: { fecha: '2026-08-12T18:05:00', por: 'Valentina Ortega' },
  },
];

/** El saldo que se ve en NORIA; los demás salen del Directorio y de Saldos a favor (lib/saldosFondeo) */
export const saldosAFavorEjemplo: SaldoAFavor[] = [
  { id: 'ej:1', para: 'cliente', nombre: 'A.C PLUMA CENTRIKA', tipo: 'Resguardo', sindicato: { nombre: 'SINDICATO 4660', banco: 'BANORTE', cuenta: '072580275872411427' }, monto: 19.09, moneda: 'MXN' },
];
