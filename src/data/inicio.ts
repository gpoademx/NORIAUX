/** Datos de ejemplo para Inicio, hasta que existan sesión y base de datos. Fecha de referencia: 18/12/2026. */

/** admin = administrador de sistemas: ve lo del aprobador más las incidencias. */
export type Rol = 'ejecutivo' | 'aprobador' | 'admin';

export const usuario = { nombre: 'Valentina', iniciales: 'VO' };

/** Por estrategia: clase de color (literal para que Tailwind la incluya), nombre y nombre corto para etiquetas. */
export const colorEstrategia: Record<string, { texto: string; nombre: string; corto: string }> = {
  transferencia: { texto: 'text-s-transferencia', nombre: 'Transferencia', corto: 'Transf.' },
  efectivo: { texto: 'text-s-efectivo', nombre: 'Efectivo', corto: 'Efectivo' },
  sindicato: { texto: 'text-s-sindicato', nombre: 'Sindicato', corto: 'Sindicato' },
  caja: { texto: 'text-s-caja', nombre: 'Caja de ahorro', corto: 'Caja' },
  eleven: { texto: 'text-s-eleven', nombre: 'Eleven', corto: 'Eleven' },
  sofom: { texto: 'text-s-sofom', nombre: 'SOFOM', corto: 'SOFOM' },
  sincruce: { texto: 'text-s-sincruce', nombre: 'Sin cruce', corto: 'Sin cruce' },
};

/** Órdenes empezadas y guardadas sin terminar. `paso`: el siguiente paso por completar (1–6). */
export interface Borrador {
  orden: string;
  cliente: string;
  monto: number;
  paso: number;
  editado: string;
  estrategias: string[];
}

export const borradores: Borrador[] = [
  { orden: '23.12.40', cliente: 'COMERCIAL NORTEÑA', monto: 145000, paso: 3, editado: 'Hoy, 9:40', estrategias: ['transferencia', 'efectivo'] },
  { orden: '23.12.38', cliente: 'DOBLE C DESARROLLOS', monto: 32500, paso: 2, editado: 'Ayer, 17:05', estrategias: [] },
];

/**
 * Notificaciones: avisos de órdenes y de tickets de soporte en un solo lugar.
 * `tono`: danger = devuelta o urgente, warn = falta algo, ok = resuelto o aprobado, info = aviso.
 * `para`: qué vista la recibe. `leida`: estado inicial (lo que el usuario marca se guarda en el navegador).
 */
export interface Notificacion {
  id: string;
  tipo: 'orden' | 'ticket';
  tono: 'danger' | 'warn' | 'ok' | 'info';
  titulo: string;
  /** Orden: "CLIENTE · número"; ticket: "#folio · asunto" */
  referencia: string;
  texto: string;
  cuando: string;
  leida: boolean;
  para: Rol[];
  /** Solo órdenes: a dónde lleva y qué orden abre */
  href?: string;
  orden?: string;
  cliente?: string;
  /** Solo tickets: quién respondió */
  autor?: string;
}

export const notificaciones: Notificacion[] = [
  {
    id: 'n-devuelta-231229', tipo: 'orden', tono: 'danger', titulo: 'Orden devuelta para corrección',
    referencia: 'A.C. PLUMA NORESTE · 23.12.29', texto: 'El porcentaje de Efectivo no coincide con el acordado.',
    cuando: 'Hace 12 min', leida: false, para: ['ejecutivo'], href: '/estrategias-orden', orden: '23.12.29', cliente: 'A.C. PLUMA NORESTE',
  },
  {
    id: 'n-por-aprobar-231235', tipo: 'orden', tono: 'info', titulo: 'Nueva orden por aprobar',
    referencia: 'COMERCIAL NORTEÑA · 23.12.35', texto: 'Leonel Operación la envió a aprobación por $245,300.00.',
    cuando: 'Hace 25 min', leida: false, para: ['aprobador', 'admin'], href: '/aprobacion', orden: '23.12.35', cliente: 'COMERCIAL NORTEÑA',
  },
  {
    id: 't-1042-resuelto', tipo: 'ticket', tono: 'ok', titulo: 'Ticket resuelto',
    referencia: '#T-1042 · No puedo adjuntar comprobantes en PDF',
    texto: 'Ya se pueden adjuntar archivos PDF de hasta 10 MB. Si no ves el cambio, recarga la página.',
    cuando: 'Hace 40 min', leida: false, para: ['ejecutivo', 'aprobador', 'admin'], autor: 'Soporte · Luis M.',
  },
  {
    id: 'n-saldo-231231', tipo: 'orden', tono: 'warn', titulo: 'Saldo pendiente por dispersar',
    referencia: 'A.C. PLUMA NORESTE · 23.12.31', texto: 'Quedan $8,709.83 sin asignar a una cuenta.',
    cuando: 'Hace 2 h', leida: false, para: ['ejecutivo'], href: '/dispersiones', orden: '23.12.31', cliente: 'A.C. PLUMA NORESTE',
  },
  {
    id: 't-1039-respuesta', tipo: 'ticket', tono: 'info', titulo: 'Soporte respondió tu ticket',
    referencia: '#T-1039 · El reporte de comisiones no suma el IVA',
    texto: '¿Nos compartes el número de orden donde lo viste? Ya lo estamos revisando.',
    cuando: 'Hace 3 h', leida: false, para: ['ejecutivo', 'aprobador', 'admin'], autor: 'Soporte · Andrea R.',
  },
  {
    id: 'n-incidencia-000001', tipo: 'orden', tono: 'warn', titulo: 'Incidencia reportada',
    referencia: 'DOBLE C DESARROLLOS · 00.00.01', texto: 'El ingreso registrado no coincide con el estado de cuenta.',
    cuando: 'Hace 5 h', leida: false, para: ['admin'], href: '/aprobacion', orden: '00.00.01', cliente: 'DOBLE C DESARROLLOS',
  },
  {
    id: 'n-comprobante-111111', tipo: 'orden', tono: 'warn', titulo: 'Falta comprobante',
    referencia: 'CONFORT TOTAL · 11.11.11', texto: 'Un ingreso no tiene archivo adjunto.',
    cuando: 'Ayer', leida: true, para: ['ejecutivo'], href: '/orden', orden: '11.11.11', cliente: 'CONFORT TOTAL',
  },
  {
    id: 'n-aprobada-000006', tipo: 'orden', tono: 'ok', titulo: 'Orden aprobada',
    referencia: 'A.C. PLUMA NORESTE · 00.00.06', texto: 'Ya puedes dar seguimiento a las dispersiones.',
    cuando: 'Ayer', leida: true, para: ['ejecutivo'], href: '/resumen-orden?orden=00.00.06', orden: '00.00.06', cliente: 'A.C. PLUMA NORESTE',
  },
  {
    id: 't-1031-resuelto', tipo: 'ticket', tono: 'ok', titulo: 'Ticket resuelto',
    referencia: '#T-1031 · No aparece el banco ACTINVER',
    texto: 'Agregamos ACTINVER al catálogo de bancos.',
    cuando: 'Hace 2 días', leida: true, para: ['ejecutivo', 'aprobador', 'admin'], autor: 'Soporte · Luis M.',
  },
];

export type Estado = 'Pendiente' | 'En revisión' | 'Aprobada' | 'Rechazada' | 'Cancelada';

export const estiloEstado: Record<Estado, string> = {
  Pendiente: 'border-transparent bg-warn/10 text-warn-fg',
  'En revisión': 'border-transparent bg-brand/12 text-brand-soft',
  Aprobada: 'border-transparent bg-ok/10 text-ok-fg',
  Rechazada: 'border-transparent bg-danger/10 text-danger-fg',
  Cancelada: 'border-transparent bg-tinte/5 text-muted',
};

export interface OrdenResumen {
  orden: string;
  cliente: string;
  ejecutivo: string;
  fecha: string;
  monto: number;
  estado: Estado;
  estrategias: string[];
}

export const recientes: OrdenResumen[] = [
  { orden: '23.12.38', cliente: 'CLIENTE DE PRUEBA', ejecutivo: 'Leonel Operación', fecha: '20/12/2026', monto: 85000, estado: 'Aprobada', estrategias: ['transferencia'] },
  { orden: '00.00.06', cliente: 'A.C. PLUMA NORESTE', ejecutivo: 'Emilio Paredes', fecha: '17/12/2026', monto: 9000, estado: 'Aprobada', estrategias: ['transferencia'] },
  { orden: '23.12.31', cliente: 'A.C. PLUMA NORESTE', ejecutivo: 'Emilio Paredes', fecha: '17/12/2026', monto: 9000, estado: 'Pendiente', estrategias: ['transferencia', 'efectivo'] },
  { orden: '11.11.11', cliente: 'CONFORT TOTAL', ejecutivo: 'Leonel Operación', fecha: '17/12/2026', monto: 8000, estado: 'Pendiente', estrategias: ['sincruce'] },
  { orden: '00.00.01', cliente: 'DOBLE C DESARROLLOS', ejecutivo: 'Emilio Paredes', fecha: '16/12/2026', monto: 60000, estado: 'Pendiente', estrategias: ['sindicato', 'eleven'] },
  { orden: '23.12.20', cliente: 'CONFORT TOTAL', ejecutivo: 'Emilio Paredes', fecha: '15/12/2026', monto: 120000, estado: 'Cancelada', estrategias: ['efectivo'] },
  { orden: '23.12.18', cliente: 'COMERCIAL NORTEÑA', ejecutivo: 'Leonel Operación', fecha: '15/12/2026', monto: 87500, estado: 'Aprobada', estrategias: ['transferencia', 'sofom'] },
  { orden: '23.12.15', cliente: 'A.C. PLUMA NORESTE', ejecutivo: 'Valentina Ortega', fecha: '14/12/2026', monto: 15200, estado: 'Aprobada', estrategias: ['efectivo'] },
  { orden: '23.12.11', cliente: 'DOBLE C DESARROLLOS', ejecutivo: 'Emilio Paredes', fecha: '12/12/2026', monto: 43000, estado: 'Rechazada', estrategias: ['caja'] },
  { orden: '23.12.09', cliente: 'CONFORT TOTAL', ejecutivo: 'Leonel Operación', fecha: '11/12/2026', monto: 210000, estado: 'Aprobada', estrategias: ['transferencia', 'eleven'] },
  { orden: '23.12.06', cliente: 'COMERCIAL NORTEÑA', ejecutivo: 'Emilio Paredes', fecha: '10/12/2026', monto: 9800, estado: 'Aprobada', estrategias: ['sincruce'] },
  { orden: '23.12.02', cliente: 'A.C. PLUMA NORESTE', ejecutivo: 'Valentina Ortega', fecha: '08/12/2026', monto: 56400, estado: 'Aprobada', estrategias: ['sindicato'] },
  { orden: '23.11.29', cliente: 'CONFORT TOTAL', ejecutivo: 'Emilio Paredes', fecha: '05/12/2026', monto: 31000, estado: 'Aprobada', estrategias: ['efectivo', 'transferencia'] },
];

/** Cola de quien aprueba, de la más antigua a la más reciente. `horas`: tiempo esperando. */
export interface PorAprobar {
  orden: string;
  cliente: string;
  ejecutivo: string;
  monto: number;
  horas: number;
  estrategias: string[];
  incidencias: number;
}

export const porAprobar: PorAprobar[] = [
  { orden: '00.00.01', cliente: 'DOBLE C DESARROLLOS', ejecutivo: 'Emilio Paredes', monto: 60000, horas: 52, estrategias: ['sindicato', 'eleven'], incidencias: 1 },
  { orden: '23.12.31', cliente: 'A.C. PLUMA NORESTE', ejecutivo: 'Emilio Paredes', monto: 9000, horas: 26, estrategias: ['transferencia', 'efectivo'], incidencias: 0 },
  { orden: '11.11.11', cliente: 'CONFORT TOTAL', ejecutivo: 'Leonel Operación', monto: 8000, horas: 5, estrategias: ['sincruce'], incidencias: 0 },
  { orden: '23.12.35', cliente: 'COMERCIAL NORTEÑA', ejecutivo: 'Leonel Operación', monto: 245300, horas: 2, estrategias: ['transferencia', 'sofom', 'caja'], incidencias: 2 },
];

/** Cuántas órdenes abiertas hay en cada paso del flujo (para ver dónde se atoran). */
export const embudo: { paso: string; href: string; cantidad: number }[] = [
  { paso: 'Datos e ingresos', href: '/orden', cantidad: 3 },
  { paso: 'Estrategias', href: '/estrategias-orden', cantidad: 2 },
  { paso: 'Comisiones', href: '/comisiones', cantidad: 1 },
  { paso: 'Traslados', href: '/traslados', cantidad: 6 },
  { paso: 'Dispersiones', href: '/dispersiones', cantidad: 2 },
  { paso: 'Aprobación', href: '/aprobacion', cantidad: 4 },
];

/** Carga del equipo: órdenes abiertas por ejecutivo. */
export const equipo: { nombre: string; abiertas: number; devueltas: number }[] = [
  { nombre: 'Emilio Paredes', abiertas: 7, devueltas: 1 },
  { nombre: 'Leonel Operación', abiertas: 5, devueltas: 0 },
  { nombre: 'Valentina Ortega', abiertas: 2, devueltas: 0 },
  { nombre: 'Ana Ruiz', abiertas: 4, devueltas: 0 },
  { nombre: 'Luis Garza', abiertas: 3, devueltas: 1 },
  { nombre: 'Mónica Treviño', abiertas: 1, devueltas: 0 },
];

export const pasosNombre = ['Datos e ingresos', 'Estrategias', 'Comisiones', 'Traslados', 'Dispersiones', 'Aprobación'];
export const pasosHref = ['/orden', '/estrategias-orden', '/comisiones', '/traslados', '/dispersiones', '/aprobacion'];

export const mxn = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
