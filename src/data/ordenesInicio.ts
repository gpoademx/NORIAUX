/**
 * Órdenes del Inicio y del Historial de órdenes, sacadas de las mismas órdenes que Reportes
 * (así coinciden en todas las pantallas).
 * Regla: el ejecutivo sólo ve sus propias órdenes; aprobador y administrador ven las de todo el equipo.
 */
import { ordenesReporte, type OrdenReporte, type EstatusReporte } from './reportes';
import type { Estado, OrdenResumen } from './inicio';

/** Quien aparece por omisión (al compilar); en el navegador se usa quien inició sesión (ver lib/sesion) */
export const USUARIO_ACTUAL = 'Valentina Ortega';

export const estadoOrden: Record<EstatusReporte, Estado> = {
  pendiente: 'Pendiente',
  aprobada: 'Aprobada',
  cancelado: 'Cancelada',
  rechazada: 'Rechazada',
};

export const aResumen = (o: OrdenReporte): OrdenResumen => ({
  orden: o.orden,
  cliente: o.origen,
  ejecutivo: o.ejecutivo,
  fecha: o.fecha.split('-').reverse().join('/'),
  monto: o.total,
  estado: estadoOrden[o.estatus],
  estrategias: o.estrategias,
});

/** Lo que alguien puede ver según su rol */
export const visiblesPara = (rol: string, yo = USUARIO_ACTUAL, lista: OrdenReporte[] = ordenesReporte) => (rol === 'ejecutivo' ? lista.filter((o) => o.ejecutivo === yo) : lista);

/** Las del equipo y, para el ejecutivo, todas (en el navegador se dejan solo las de quien inició sesión, hasta 12) */
export const ultimasPropias = ordenesReporte.map(aResumen);
export const ultimasEquipo = ordenesReporte.slice(0, 12).map(aResumen);
