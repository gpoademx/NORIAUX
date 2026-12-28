/**
 * Permisos (en NORIA: Seguimiento y accesos → "Administración de Permisos").
 * De NORIA: pestañas Usuarios, Invitados (3), Departamentos y Auditoría (200); 18 usuarios, 18 activos,
 * 3 personalizados; Ricardo Navarro (rnavarro@noria-demo.mx, Operaciones, Ejecutivo) hereda de su departamento;
 * cada módulo tiene Ver, Crear, Editar y Eliminar; "Ver" habilita los demás; las casillas que no aplican
 * al módulo quedan deshabilitadas (Tesorería solo usa "Ver"); estado Ninguno / Parcial (y completo).
 * La lista completa de módulos, los demás usuarios y los permisos de cada departamento son de ejemplo.
 */
export type Permiso = 'ver' | 'crear' | 'editar' | 'eliminar';
export const permisos: { clave: Permiso; nombre: string }[] = [
  { clave: 'ver', nombre: 'Ver' },
  { clave: 'crear', nombre: 'Crear' },
  { clave: 'editar', nombre: 'Editar' },
  { clave: 'eliminar', nombre: 'Eliminar' },
];

export interface Modulo {
  clave: string;
  nombre: string;
  /** Sección de FLUJO a la que pertenece */
  seccion: string;
  /** Permisos que tienen efecto en el módulo */
  aplica: Permiso[];
}
const TODOS: Permiso[] = ['ver', 'crear', 'editar', 'eliminar'];
const SOLO_VER: Permiso[] = ['ver'];
export const modulos: Modulo[] = [
  { clave: 'ordenes', nombre: 'Órdenes', seccion: 'Operación', aplica: TODOS },
  { clave: 'aprobacion', nombre: 'Aprobación de órdenes', seccion: 'Operación', aplica: ['ver', 'editar'] },
  { clave: 'tesoreria', nombre: 'Tesorería', seccion: 'Tesorería', aplica: SOLO_VER },
  { clave: 'pagos', nombre: 'Órdenes por pagar · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'editar'] },
  { clave: 'financiamientos', nombre: 'Financiamientos · Tesorería', seccion: 'Tesorería', aplica: TODOS },
  { clave: 'fondeos', nombre: 'Fondeos · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'eliminar'] },
  { clave: 'liquidacion', nombre: 'Liquidación a proveedores · Tesorería', seccion: 'Tesorería', aplica: SOLO_VER },
  { clave: 'ingresos', nombre: 'Control de ingresos · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'editar'] },
  { clave: 'facturacion', nombre: 'Facturación CFDI · Tesorería', seccion: 'Tesorería', aplica: TODOS },
  { clave: 'conciliacion', nombre: 'Conciliación bancaria · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'editar'] },
  { clave: 'portal', nombre: 'Portal de clientes · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'editar'] },
  { clave: 'efectivos', nombre: 'Efectivos · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'editar'] },
  { clave: 'divisas', nombre: 'Divisas · Tesorería', seccion: 'Tesorería', aplica: TODOS },
  { clave: 'saldos', nombre: 'Saldos iniciales · Tesorería', seccion: 'Tesorería', aplica: ['ver', 'crear', 'editar'] },
  { clave: 'clientes', nombre: 'Clientes · Directorio', seccion: 'Catálogos', aplica: TODOS },
  { clave: 'contrapartes', nombre: 'Empresas, proveedores, sindicatos y comisionistas · Directorio', seccion: 'Catálogos', aplica: TODOS },
  { clave: 'grupos', nombre: 'Grupos empresariales · Directorio', seccion: 'Catálogos', aplica: TODOS },
  { clave: 'estrategias', nombre: 'Estrategias', seccion: 'Catálogos', aplica: TODOS },
  { clave: 'reportes', nombre: 'Reportes', seccion: 'Seguimiento y accesos', aplica: SOLO_VER },
  { clave: 'duplicados', nombre: 'Duplicados · Reportes', seccion: 'Seguimiento y accesos', aplica: ['ver', 'editar'] },
  { clave: 'auditoria', nombre: 'Auditoría contable', seccion: 'Seguimiento y accesos', aplica: SOLO_VER },
  { clave: 'historial', nombre: 'Historial de cambios', seccion: 'Seguimiento y accesos', aplica: SOLO_VER },
  { clave: 'permisos', nombre: 'Permisos', seccion: 'Seguimiento y accesos', aplica: TODOS },
];

/** Permisos por módulo: clave del módulo → permisos activos */
export type Mapa = Record<string, Permiso[]>;

/** Departamentos de ejemplo; en FLUJO se pueden crear más (pestaña Departamentos). Como NORIA, Administración va primero. */
export const departamentos = ['Administración', 'Comercial', 'Operaciones', 'Tesorería', 'Dirección', 'Contabilidad'] as const;
export type Departamento = string;
/** Roles de los departamentos sin niveles; en los que tienen niveles, el rol es el nivel */
export const roles = ['Ejecutivo', 'Aprobador', 'Administrador'];
export type Rol = string;

const todoDe = (claves: string[]): Mapa => Object.fromEntries(claves.map((k) => [k, modulos.find((m) => m.clave === k)!.aplica]));
export const permisosDepartamento: Record<(typeof departamentos)[number], Mapa> = {
  // Como en NORIA: Administración tiene todo completo
  Administración: todoDe(modulos.map((m) => m.clave)),
  // Como en NORIA: Operaciones ve, crea y edita órdenes; sin acceso a Tesorería ni a Divisas
  Operaciones: { ordenes: ['ver', 'crear', 'editar'], clientes: ['ver', 'crear', 'editar'], contrapartes: ['ver'], estrategias: ['ver'], reportes: ['ver'] },
  Comercial: { clientes: ['ver', 'crear', 'editar'], ordenes: ['ver', 'crear'], reportes: ['ver'] },
  Tesorería: {
    ...todoDe(['tesoreria', 'pagos', 'financiamientos', 'fondeos', 'liquidacion', 'ingresos', 'conciliacion', 'efectivos', 'divisas', 'saldos']),
    ordenes: ['ver'],
    facturacion: ['ver', 'crear', 'editar'],
    clientes: ['ver'],
    contrapartes: ['ver'],
    reportes: ['ver'],
  },
  Dirección: { ...todoDe(['ordenes', 'aprobacion', 'tesoreria', 'reportes', 'auditoria', 'historial']), pagos: ['ver'], financiamientos: ['ver', 'editar'], clientes: ['ver'], contrapartes: ['ver'], estrategias: ['ver'] },
  Contabilidad: { ordenes: ['ver'], tesoreria: ['ver'], facturacion: ['ver', 'crear', 'editar', 'eliminar'], conciliacion: ['ver', 'crear', 'editar'], reportes: ['ver'], duplicados: ['ver'], auditoria: ['ver'] },
};

/**
 * Departamentos con niveles (como en NORIA: Comercial y Operaciones tienen Ejecutivo y Coordinador).
 * Cada nivel tiene sus propios permisos; el usuario recibe los de su nivel (su rol).
 */
export const nivelesDepartamento: Partial<Record<(typeof departamentos)[number], Record<string, Mapa>>> = {
  Comercial: {
    Ejecutivo: { clientes: ['ver', 'crear', 'editar'], ordenes: ['ver', 'crear'], reportes: ['ver'] },
    Coordinador: { clientes: ['ver', 'crear', 'editar', 'eliminar'], ordenes: ['ver', 'crear', 'editar'], grupos: ['ver', 'crear', 'editar'], portal: ['ver', 'crear', 'editar'], reportes: ['ver'] },
  },
  Operaciones: {
    Ejecutivo: permisosDepartamentoBase(),
    Coordinador: { ...permisosDepartamentoBase(), aprobacion: ['ver', 'editar'], financiamientos: ['ver'], efectivos: ['ver'], historial: ['ver'] },
  },
};
function permisosDepartamentoBase(): Mapa {
  return { ordenes: ['ver', 'crear', 'editar'], clientes: ['ver', 'crear', 'editar'], contrapartes: ['ver'], estrategias: ['ver'], reportes: ['ver'] };
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  departamento: Departamento;
  rol: Rol;
  activo: boolean;
  /** Fecha de ingreso (AAAA-MM-DD) */
  ingreso?: string;
  /** Si tiene permisos propios; si no, hereda los de su departamento */
  personalizados?: Mapa | undefined;
}

export const usuariosEjemplo: Usuario[] = [
  { id: 'u01', ingreso: '2021-06-08', nombre: 'Ricardo Navarro', email: 'rnavarro@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u02', ingreso: '2022-11-15', nombre: 'Valentina Ortega', email: 'vortega@noria-demo.mx', departamento: 'Administración', rol: 'Administrador', activo: true },
  { id: 'u03', ingreso: '2023-04-22', nombre: 'Emilio Paredes', email: 'eparedes@noria-demo.mx', departamento: 'Operaciones', rol: 'Coordinador', activo: true },
  { id: 'u04', ingreso: '2024-09-02', nombre: 'Leonel Rojas', email: 'lrojas@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u05', ingreso: '2025-02-09', nombre: 'Leonel Operación', email: 'loperacion@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true, personalizados: { ordenes: ['ver', 'crear', 'editar', 'eliminar'], clientes: ['ver', 'crear', 'editar'], efectivos: ['ver'] } },
  { id: 'u06', ingreso: '2020-07-16', nombre: 'Camila Herrera', email: 'cherrera@noria-demo.mx', departamento: 'Tesorería', rol: 'Aprobador', activo: true },
  { id: 'u07', ingreso: '2021-12-23', nombre: 'Andrés Fuentes', email: 'afuentes@noria-demo.mx', departamento: 'Tesorería', rol: 'Ejecutivo', activo: true },
  { id: 'u08', ingreso: '2022-05-03', nombre: 'Regina Campos', email: 'rcampos@noria-demo.mx', departamento: 'Tesorería', rol: 'Ejecutivo', activo: true, personalizados: { tesoreria: ['ver'], pagos: ['ver', 'crear', 'editar'], ingresos: ['ver', 'editar'], conciliacion: ['ver', 'crear', 'editar'], reportes: ['ver'] } },
  { id: 'u09', ingreso: '2023-10-10', nombre: 'Gustavo Leyva', email: 'gleyva@noria-demo.mx', departamento: 'Dirección', rol: 'Aprobador', activo: true },
  { id: 'u10', ingreso: '2024-03-17', nombre: 'Teresa Aguilar', email: 'taguilar@noria-demo.mx', departamento: 'Dirección', rol: 'Aprobador', activo: true },
  { id: 'u11', ingreso: '2025-08-24', nombre: 'Fernando Ibarra', email: 'fibarra@noria-demo.mx', departamento: 'Contabilidad', rol: 'Ejecutivo', activo: true },
  { id: 'u12', ingreso: '2020-01-04', nombre: 'Ana Sofía Lara', email: 'alara@noria-demo.mx', departamento: 'Contabilidad', rol: 'Ejecutivo', activo: true, personalizados: { ordenes: ['ver'], facturacion: ['ver', 'crear', 'editar', 'eliminar'], reportes: ['ver'] } },
  { id: 'u13', ingreso: '2021-06-11', nombre: 'Hugo Medrano', email: 'hmedrano@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u14', ingreso: '2022-11-18', nombre: 'Iván Robles', email: 'irobles@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u15', ingreso: '2023-04-25', nombre: 'Fabiola Pacheco', email: 'fpacheco@noria-demo.mx', departamento: 'Tesorería', rol: 'Ejecutivo', activo: true },
  { id: 'u16', ingreso: '2024-09-05', nombre: 'Saúl Domínguez', email: 'sdominguez@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u17', ingreso: '2025-02-12', nombre: 'Omar Castañeda', email: 'ocastaneda@noria-demo.mx', departamento: 'Administración', rol: 'Administrador', activo: true },
  { id: 'u18', ingreso: '2020-07-19', nombre: 'Bruno Salazar', email: 'bsalazar@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u19', ingreso: '2021-12-26', nombre: 'Joel Cárdenas', email: 'jcardenas@noria-demo.mx', departamento: 'Operaciones', rol: 'Ejecutivo', activo: true },
  { id: 'u20', ingreso: '2022-05-06', nombre: 'Renata Villalobos', email: 'rvillalobos@noria-demo.mx', departamento: 'Comercial', rol: 'Coordinador', activo: true },
  { id: 'u21', ingreso: '2023-10-13', nombre: 'Pablo Zúñiga', email: 'pzuniga@noria-demo.mx', departamento: 'Comercial', rol: 'Ejecutivo', activo: true },
];


/** Invitaciones: usuarios creados que aún no confirman su correo (en NORIA: pestaña Invitados) */
export interface Invitacion {
  id: string;
  nombre: string;
  email: string;
  departamento?: Departamento;
  rol?: Rol;
  /** Último envío de la invitación */
  enviada: string;
  envios: number;
}
export const invitadosEjemplo: Invitacion[] = [
  { id: 'i1', nombre: 'Emilio 2', email: 'invitado1@ejemplo.mx', enviada: '2026-12-19T10:12:00', envios: 1 },
  { id: 'i2', nombre: 'Emilio', email: 'invitado2@ejemplo.mx', enviada: '2026-12-18T17:40:00', envios: 1 },
  { id: 'i3', nombre: 'Leonel Rojas', email: 'soporte@noria-demo.mx', enviada: '2026-12-16T09:05:00', envios: 2 },
];
