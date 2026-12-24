/**
 * Tesorería · Financiamientos y cambios de grupo (mismo proceso que NORIA).
 *
 * - Financiamiento: se crea como solicitud. El administrador la aprueba y asigna el sindicato
 *   que financiará, o la rechaza. Quien la pidió puede cancelarla mientras está pendiente.
 * - Cambio de grupo: llega ya autorizado y con su sindicato.
 * Una vez autorizado se le registran pagos; cada pago queda "por aprobar" hasta que se aprueba.
 * Estados de NORIA: Solicitados, Autorizados, Por aprobar, Pago parcial, Liquidados y Archivo
 * (rechazados y cancelados). "Activos" son todos menos el archivo.
 */

export type TipoFinanciamiento = 'financiamiento' | 'cambio';
/** Lo que se guarda; el estado que se muestra se calcula con estadoFin() */
export type Situacion = 'solicitado' | 'autorizado' | 'rechazado' | 'cancelado';
export type EstadoFin = 'solicitado' | 'autorizado' | 'porAprobar' | 'parcial' | 'liquidado' | 'archivo';

export interface PagoFin {
  id: string;
  monto: number;
  comprobante: string;
  /** ISO con hora */
  fecha: string;
  por: string;
  aprobado?: { fecha: string; por: string };
}

export interface Financiamiento {
  orden: string;
  tipo: TipoFinanciamiento;
  cliente: string;
  moneda: 'MXN' | 'USD';
  monto: number;
  grupo: string;
  /** Se asigna al aprobar la solicitud (cambio de grupo ya lo trae) */
  sindicato?: string;
  /** Empresa destino; NORIA la deja vacía en varios cambios de grupo */
  destino?: { empresa: string; banco: string; clabe?: string } | undefined;
  /** ISO */
  creado: string;
  /** Quién lo pidió (en NORIA: "Solicitado por") */
  solicitadoPor?: string;
  situacion: Situacion;
  /** Por qué se rechazó o canceló, y quién */
  cierre?: { fecha: string; por: string; motivo?: string };
  pagos: PagoFin[];
}

const suma = (ps: PagoFin[]) => ps.reduce((a, p) => a + p.monto, 0);
export const aprobado = (f: Financiamiento) => suma(f.pagos.filter((p) => p.aprobado));
export const porAprobar = (f: Financiamiento) => suma(f.pagos.filter((p) => !p.aprobado));
export const restante = (f: Financiamiento) => Math.max(0, f.monto - aprobado(f) - porAprobar(f));

export function estadoFin(f: Financiamiento): EstadoFin {
  if (f.situacion === 'rechazado' || f.situacion === 'cancelado') return 'archivo';
  if (f.situacion === 'solicitado') return 'solicitado';
  if (f.pagos.some((p) => !p.aprobado)) return 'porAprobar';
  const ap = aprobado(f);
  if (ap >= f.monto - 0.005) return 'liquidado';
  return ap > 0 ? 'parcial' : 'autorizado';
}

export const estadosFin: Record<EstadoFin, { nombre: string; plural: string; chip: string; punto: string }> = {
  solicitado: { nombre: 'Solicitud pendiente', plural: 'Solicitados', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  autorizado: { nombre: 'Autorizado', plural: 'Autorizados', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  porAprobar: { nombre: 'Pago por aprobar', plural: 'Por aprobar', chip: 'bg-violet-line/20 text-violet-fg', punto: 'text-violet-fg' },
  parcial: { nombre: 'Pago parcial', plural: 'Pago parcial', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
  liquidado: { nombre: 'Liquidado', plural: 'Liquidados', chip: 'bg-tinte/[0.06] text-fg-2', punto: 'text-fg-2' },
  archivo: { nombre: 'Archivado', plural: 'Archivo', chip: 'bg-tinte/[0.04] text-muted', punto: 'text-muted' },
};

export const tiposFin: Record<TipoFinanciamiento, string> = {
  financiamiento: 'Financiamiento',
  cambio: 'Cambio de grupo',
};

// ---------- Datos de ejemplo ----------
// Las 7 primeras son las de NORIA. La fecha de creación solo venía en 00.00.01; las demás,
// los grupos de los cambios, la octava activa y el archivo son de ejemplo.
const cambio = (orden: string, cliente: string, monto: number, sindicato: string, creado: string, destino?: Financiamiento['destino']): Financiamiento => ({
  orden,
  tipo: 'cambio',
  cliente,
  moneda: 'MXN',
  monto,
  grupo: 'GRUPO MTY',
  sindicato,
  destino,
  creado,
  solicitadoPor: 'Emilio Paredes',
  situacion: 'autorizado',
  pagos: [],
});

export const financiamientosEjemplo: Financiamiento[] = [
  {
    orden: '00.00.01',
    tipo: 'financiamiento',
    cliente: 'DOBLE C DESARROLLOS',
    moneda: 'MXN',
    monto: 56896.56,
    grupo: 'GRUPO MTY',
    destino: { empresa: 'ALMACENES INDUSTRIALES VEGA, S.A. DE C.V.', banco: 'BANREGIO', clabe: '058580053016905304' },
    creado: '2026-12-16',
    solicitadoPor: 'Emilio Paredes',
    situacion: 'solicitado',
    pagos: [],
  },
  cambio('99.00.01', 'ACEROS TRÉBOL', 86120.69, 'SINDICATO 0672', '2026-12-12'),
  cambio('10.00.15', 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.', 48491.38, 'SINDICATO 0672', '2026-10-17'),
  cambio('00.00.08', 'ESTEBAN MORALES QUIROGA', 28406.9, 'SINDICATO 0672', '2026-12-15'),
  cambio('00.00.07', 'CIELO CARGO', 14353.45, 'SINDICATO 0672', '2026-10-22', { empresa: 'NEREO COMERCIALIZADORA INDUSTRIAL, S.A. DE C.V.', banco: 'BANORTE' }),
  cambio('00.00.06', 'ABASTECEDORA DE PRODUCTOS RIVA', 13577.59, 'SINDICATO 6511', '2026-12-14'),
  cambio('00.00.04', 'ADARA MEDICAL', 4818.32, 'SINDICATO 0672', '2026-12-11'),
  cambio('00.00.03', 'ALIMENTOS DEL VALLE NORTE', 9310.34, 'SINDICATO 0232', '2026-12-10'),
  {
    ...cambio('10.00.12', 'QUINCE LEGAL', 18965.52, 'SINDICATO 0232', '2026-10-15'),
    situacion: 'cancelado',
    cierre: { fecha: '2026-10-16T10:20:00', por: 'Emilio Paredes', motivo: 'El cliente ya no necesita el cambio de grupo.' },
  },
  {
    orden: '10.00.05',
    tipo: 'financiamiento',
    cliente: 'RESOLUTIVA',
    moneda: 'MXN',
    monto: 25000,
    grupo: 'GRUPO NORTE',
    destino: { empresa: 'CONSTRUCTORA LAS PALMAS', banco: 'BANAMEX', clabe: '002580539782950166' },
    creado: '2026-10-08',
    solicitadoPor: 'Leonel Rojas',
    situacion: 'rechazado',
    cierre: { fecha: '2026-10-09T12:45:00', por: 'Valentina Ortega', motivo: 'Sin sindicato con saldo para financiar.' },
    pagos: [],
  },
];
