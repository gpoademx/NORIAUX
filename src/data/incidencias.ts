/**
 * Incidencias (en NORIA: menú "Incidencias"): fallas del sistema reportadas por todo el equipo.
 *
 * Igual que NORIA: folio INC-0001…; módulo y "¿Qué no puedes hacer?" (depende del módulo); tipo; prioridad;
 * descripción; órdenes con el problema; documento base (capturas o PDF). Estados Abierta, En revisión,
 * Resuelta y Cerrada ("Activas" = abiertas y en revisión). Responsable de Tecnología, evidencias del
 * problema y pruebas de resolución, personas enteradas y seguimiento con comentarios.
 *
 * Por confirmar con NORIA (no se veían en las capturas): la lista de módulos y acciones, los tipos además de
 * "Error", las prioridades además de "Media" y las acciones de los estados Resuelta y Cerrada.
 */
export type EstadoInc = 'abierta' | 'revision' | 'resuelta' | 'cerrada';

export const estadosInc: Record<EstadoInc, { nombre: string; plural: string; chip: string; punto: string }> = {
  abierta: { nombre: 'Abierta', plural: 'Abiertas', chip: 'border-warn/50 bg-warn/10 text-warn-fg', punto: 'text-warn' },
  revision: { nombre: 'En revisión', plural: 'En revisión', chip: 'border-sky/50 bg-sky/10 text-sky-fg', punto: 'text-sky' },
  resuelta: { nombre: 'Resuelta', plural: 'Resueltas', chip: 'border-ok/50 bg-ok/10 text-ok-fg', punto: 'text-ok' },
  cerrada: { nombre: 'Cerrada', plural: 'Cerradas', chip: 'border-line-strong bg-white/[0.04] text-muted', punto: 'text-line-strong' },
};
export const activa = (e: EstadoInc) => e === 'abierta' || e === 'revision';

export const tiposInc = ['Error', 'Mejora', 'Duda'] as const;
export const prioridadesInc = {
  Baja: 'border-line-strong text-muted',
  Media: 'border-brand/50 bg-brand-tint text-brand-soft',
  Alta: 'border-warn/50 bg-warn/10 text-warn-fg',
  Crítica: 'border-danger/50 bg-danger/10 text-danger',
} as const;
export type PrioridadInc = keyof typeof prioridadesInc;

/** Módulo → qué no se puede hacer */
export const modulosInc: Record<string, string[]> = {
  Inicio: ['Ver el resumen de mis órdenes', 'Ver el historial'],
  Órdenes: ['Crear una orden', 'Editar una orden', 'Agregar estrategias a una orden', 'Registrar dispersiones', 'Enviar una orden a revisión', 'Ver una orden'],
  Pendientes: ['Revisar una orden', 'Aprobar un financiamiento', 'Aprobar un depósito de efectivo', 'Autorizar una solicitud'],
  Tesorería: ['Registrar un pago', 'Aprobar un pago', 'Registrar efectivo', 'Solicitar divisas', 'Registrar un financiamiento', 'Conciliar movimientos', 'Cargar saldos', 'Facturar'],
  Directorio: ['Dar de alta un registro', 'Editar un registro', 'Agregar una cuenta bancaria', 'Unificar registros', 'Dar acceso al portal'],
  Estrategias: ['Crear una estrategia', 'Editar una estrategia'],
  Reportes: ['Ver un reporte', 'Filtrar un reporte', 'Exportar un reporte'],
  'Auditoría contable': ['Ver los hallazgos', 'Recargar la auditoría'],
  Permisos: ['Crear un usuario', 'Cambiar permisos', 'Invitar a alguien'],
  Catálogos: ['Agregar un elemento', 'Editar un elemento'],
  Configuración: ['Cambiar una configuración', 'Ejecutar mantenimiento'],
  'Portal de clientes': ['Entrar al portal', 'Ver el estado de cuenta'],
};
export const OTRA_ACCION = 'Otra cosa';

export interface ArchivoInc {
  nombre: string;
  tipo: string;
  tamano: number;
  /** ISO con hora */
  fecha: string;
  por: string;
  /** Vista previa (sólo imágenes chicas, mientras no hay servidor) */
  url?: string;
}

export interface EventoInc {
  fecha: string;
  por: string;
  texto: string;
  comentario?: boolean;
}

export interface Incidencia {
  folio: string;
  modulo: string;
  accion: string;
  tipo: (typeof tiposInc)[number];
  prioridad: PrioridadInc;
  descripcion: string;
  estado: EstadoInc;
  reporto: string;
  correo?: string;
  /** ISO con hora */
  fecha: string;
  responsable?: string;
  ordenes: string[];
  evidencias: ArchivoInc[];
  pruebas: ArchivoInc[];
  enteradas: string[];
  seguimiento: EventoInc[];
}

export const incidenciasEjemplo: Incidencia[] = [
  {
    folio: 'INC-0001',
    modulo: 'Órdenes',
    accion: 'Enviar una orden a revisión',
    tipo: 'Error',
    prioridad: 'Media',
    descripcion:
      '[PRUEBA ASISTENTE - SFF-201, se puede cerrar] Al enviar a revisión la orden 18.12.12 el botón muestra "Ver pendientes (4)" y no la deja pasar. Las dispersiones "Sindicato — Monto sindicato" ($24,982.45) y la comisión de TOMAS ESQUIVEL ($749.47) siguen sin cuenta destino y sin cuenta de origen, aunque la intermediaria NITROVOOL tiene $25,731.91 disponibles.',
    estado: 'abierta',
    reporto: 'Leonel Rojas',
    fecha: '2026-12-20T12:24:00',
    ordenes: ['18.12.12'],
    evidencias: [],
    pruebas: [],
    enteradas: [],
    seguimiento: [{ fecha: '2026-12-20T12:24:00', por: 'Leonel Rojas', texto: 'reportó la incidencia' }],
  },
];

/** Departamentos que pueden ser responsables (en NORIA: "persona de Tecnología") */
export const DEPARTAMENTOS_TECNOLOGIA = ['Tecnología', 'Sistemas', 'Administración'];
export const CLAVE_INCIDENCIAS = 'flujo:incidencias:v1';
