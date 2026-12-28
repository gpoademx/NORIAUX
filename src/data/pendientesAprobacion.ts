/**
 * Pendientes de aprobación (en NORIA: menú "Pendientes").
 *
 * Pestaña "Por aprobar" (16 elementos por $1,308,532.39, como NORIA):
 * - Órdenes en revisión (12): las órdenes enviadas a aprobación; "Revisar" abre el resumen de la orden.
 * - Solicitudes de financiamiento: salen de Tesorería · Financiamientos (las que están "solicitado").
 * - Depósitos de efectivo (3): depósitos con su referencia, por aprobar.
 * "Prioridad" en NORIA cuenta 13 = órdenes en revisión + solicitudes de financiamiento.
 *
 * Pestaña "Solicitudes de autorización": por ahora "Eliminar orden". Pasa por dos firmas:
 * primero el coordinador y después el administrador; con las dos queda "Ejecutado".
 */
export interface OrdenEnRevision {
  orden: string;
  cliente: string;
  monto: number;
  moneda: 'MXN' | 'USD';
  /** Fecha en que se envió a aprobación (ISO) */
  enviado: string;
  ejecutivo: string;
}

export const ordenesEnRevision: OrdenEnRevision[] = [
  { orden: '23.23.23', cliente: 'TRIPLE R RECICLA', monto: 3222, moneda: 'MXN', enviado: '2026-11-17', ejecutivo: 'Emilio Paredes' },
  { orden: '02.11.22', cliente: 'VEINTIOCHO PLUS', monto: 4444, moneda: 'MXN', enviado: '2026-11-17', ejecutivo: 'Leonel Rojas' },
  { orden: '29.33.33', cliente: 'ALBOR HERRAMIENTAS Y ESTRUCTURAS S.A. DE C.V.', monto: 20000, moneda: 'MXN', enviado: '2026-11-11', ejecutivo: 'Emilio Paredes' },
  { orden: '10.22.22', cliente: 'sistemasprueba1111111', monto: 29224.14, moneda: 'MXN', enviado: '2026-11-10', ejecutivo: 'Valentina Ortega' },
  { orden: '12.11.11', cliente: 'AC PLUMA DEL CENTRO', monto: 60000, moneda: 'MXN', enviado: '2026-11-10', ejecutivo: 'Leonel Rojas' },
  { orden: '99.00.01', cliente: 'ACEROS TRÉBOL', monto: 90000, moneda: 'MXN', enviado: '2026-11-10', ejecutivo: 'Emilio Paredes' },
  { orden: '39.50.12', cliente: 'JULIAN PEÑA ARREDONDO', monto: 80000, moneda: 'MXN', enviado: '2026-11-09', ejecutivo: 'Leonel Rojas' },
  { orden: '10.02.23', cliente: 'DOBLE C DESARROLLOS', monto: 90000, moneda: 'MXN', enviado: '2026-11-09', ejecutivo: 'Emilio Paredes' },
  { orden: '00.00.06', cliente: 'ERRE TECH', monto: 700000, moneda: 'MXN', enviado: '2026-11-05', ejecutivo: 'Emilio Paredes' },
  { orden: '10.00.30', cliente: 'MARIA ELENA CASTRO DUARTE', monto: 35000, moneda: 'MXN', enviado: '2026-10-27', ejecutivo: 'Leonel Rojas' },
  { orden: '00.00.35', cliente: 'INMOBILIARIA CUATRO VIENTOS', monto: 60000, moneda: 'MXN', enviado: '2026-10-23', ejecutivo: 'Emilio Paredes' },
  { orden: '07.08.01', cliente: 'RESOLUTIVA', monto: 1000, moneda: 'MXN', enviado: '2026-10-22', ejecutivo: 'Emilio Paredes' },
];

export interface DepositoEfectivo {
  id: string;
  monto: number;
  moneda: 'MXN' | 'USD';
  referencia: string;
  /** Orden a la que pertenece (NORIA la deja vacía: "Proceso: OC #") */
  proceso?: string;
  cliente: string;
  /** ISO */
  fecha: string;
}

export const depositosEfectivo: DepositoEfectivo[] = [
  { id: 'DEP-1', monto: 9331.9, moneda: 'MXN', referencia: '989778558761101169', cliente: 'VEINTIOCHO PLUS', fecha: '2026-10-23' },
  { id: 'DEP-2', monto: 57931.03, moneda: 'MXN', referencia: '989778558761101169', cliente: 'QUINCE LEGAL', fecha: '2026-10-23' },
  { id: 'DEP-3', monto: 11482.76, moneda: 'MXN', referencia: '98977812667178269855552222', cliente: 'QUINCE LEGAL', fecha: '2026-11-17' },
];

export type EstadoAutorizacion = 'coordinador' | 'administrador' | 'ejecutado' | 'rechazado';

export interface Firma {
  por: string;
  /** ISO con hora */
  fecha: string;
}

export interface SolicitudAutorizacion {
  id: string;
  tipo: 'Eliminar orden';
  orden: string;
  solicitadoPor: string;
  /** ISO con hora */
  fecha: string;
  estado: EstadoAutorizacion;
  coordinador?: Firma;
  administrador?: Firma;
  rechazo?: Firma;
}

const ejecutada = (id: string, orden: string, fecha: string): SolicitudAutorizacion => ({
  id,
  tipo: 'Eliminar orden',
  orden,
  solicitadoPor: 'Leonel Rojas',
  fecha,
  estado: 'ejecutado',
  coordinador: { por: 'Leonel Rojas', fecha },
  administrador: { por: 'Leonel Rojas', fecha },
});
const pendiente = (id: string, orden: string, fecha: string): SolicitudAutorizacion => ({
  id,
  tipo: 'Eliminar orden',
  orden,
  solicitadoPor: 'Emilio Paredes',
  fecha,
  estado: 'coordinador',
});

export const autorizacionesEjemplo: SolicitudAutorizacion[] = [
  pendiente('AUT-12', '07.08.01', '2026-11-05T13:01:00'),
  pendiente('AUT-11', '10.00.30', '2026-11-05T13:01:00'),
  pendiente('AUT-10', '00.00.30', '2026-10-27T10:51:00'),
  pendiente('AUT-09', '00.00.35', '2026-10-27T10:51:00'),
  pendiente('AUT-08', '00.00.13', '2026-10-23T12:32:00'),
  pendiente('AUT-07', '10.00.22', '2026-10-23T12:32:00'),
  ejecutada('AUT-06', '77.95.06', '2026-12-18T12:16:00'),
  ejecutada('AUT-05', '78.03.98', '2026-12-18T12:16:00'),
  ejecutada('AUT-04', '25.45.33', '2026-12-18T12:07:00'),
  ejecutada('AUT-03', '21.27.11', '2026-12-18T12:06:00'),
  ejecutada('AUT-02', '01.04.10', '2026-12-18T12:03:00'),
  ejecutada('AUT-01', '82.26.13', '2026-12-18T12:00:00'),
];

export const estadosAutorizacion: Record<EstadoAutorizacion, { nombre: string; columna: string; chip: string }> = {
  coordinador: { nombre: 'Pendiente — Coordinador', columna: 'Esperan al coordinador', chip: 'bg-warn/10 text-warn-fg' },
  administrador: { nombre: 'Pendiente — Administrador', columna: 'Esperan al administrador', chip: 'bg-violet-bg text-violet-fg' },
  ejecutado: { nombre: 'Ejecutado', columna: 'Ejecutadas', chip: 'bg-ok/10 text-ok-fg' },
  rechazado: { nombre: 'Rechazado', columna: 'Rechazadas', chip: 'bg-danger/10 text-danger' },
};

export const CLAVE_AUTORIZACIONES = 'flujo:autorizaciones:v1';
/** Folios que ya se aprobaron en el paso 6: salen de "Por aprobar" */
export const CLAVE_ORDENES_APROBADAS = 'flujo:ordenes-aprobadas:v1';
export const CLAVE_DEPOSITOS_APROBADOS = 'flujo:depositos-aprobados:v1';
export const CLAVE_VISTA = 'flujo:pendientes:vista';

/** Días que se marcan como "lleva mucho esperando" */
export const DIAS_PRIORIDAD = 7;
